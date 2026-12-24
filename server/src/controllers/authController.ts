import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../prisma/client';
import { generateToken } from '../utils/generateToken';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendServerError } from '../utils/httpError';
import { isClerkEnabled } from '../utils/env';
import { DEMO_EMAIL } from '../services/demo/demoAccount';

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { name, password } = req.body;
    const email = String(req.body.email || '').trim().toLowerCase();

    if (isClerkEnabled()) {
      res.status(403);
      throw new Error('Create your account with the sign-up form.');
    }

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please add all fields');
    }

    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      res.status(400);
      throw new Error('Password must be between 8 and 128 characters');
    }

    const userExists = await prisma.user.findUnique({
      where: { email },
    });

    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
    });

    if (user) {
      res.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user.id),
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error: any) {
    // Expected failures set a 4xx status before throwing; anything else is unexpected.
    if (res.statusCode >= 400 && res.statusCode < 500) {
      res.json({ message: error.message });
    } else {
      sendServerError(res, error);
    }
  }
};

export const loginUser = async (req: Request, res: Response) => {
  try {
    const { password } = req.body;
    const email = String(req.body.email || '').trim().toLowerCase();

    if (isClerkEnabled() && email !== DEMO_EMAIL) {
      res.status(403);
      throw new Error('Please sign in with the sign-in form.');
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    const passwordOk =
      typeof password === 'string' && user?.passwordHash
        ? await bcrypt.compare(password, user.passwordHash)
        : false;

    if (user && passwordOk) {
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user.id),
      });
    } else {
      res.status(401);
      throw new Error('Invalid credentials');
    }
  } catch (error: any) {
    // Expected failures set a 4xx status before throwing; anything else is unexpected.
    if (res.statusCode >= 400 && res.statusCode < 500) {
      res.json({ message: error.message });
    } else {
      sendServerError(res, error);
    }
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  res.status(200).json(req.user);
};
