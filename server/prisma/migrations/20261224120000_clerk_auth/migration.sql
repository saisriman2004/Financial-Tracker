-- Clerk sign-in: link users to their Clerk account; Clerk users have no local password.
ALTER TABLE "User" ADD COLUMN "clerkId" TEXT;
ALTER TABLE "User" ALTER COLUMN "passwordHash" DROP NOT NULL;
CREATE UNIQUE INDEX "User_clerkId_key" ON "User"("clerkId");
