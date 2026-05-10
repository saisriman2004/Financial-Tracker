import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, BarChart3, PiggyBank, Briefcase } from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const features = [
    {
      name: 'Track Expenses',
      description: 'Easily log and categorize your daily transactions to know exactly where your money goes.',
      icon: <BarChart3 className="h-6 w-6 text-white" />,
    },
    {
      name: 'Manage Budgets',
      description: 'Set monthly limits for different categories and get notified before you overspend.',
      icon: <ShieldCheck className="h-6 w-6 text-white" />,
    },
    {
      name: 'Build Savings',
      description: 'Create customized savings goals and track your progress automatically over time.',
      icon: <PiggyBank className="h-6 w-6 text-white" />,
    },
    {
      name: 'Monitor Portfolio',
      description: 'Track your stocks, crypto, and other assets in one centralized dashboard.',
      icon: <Briefcase className="h-6 w-6 text-white" />,
    },
  ];

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative isolate px-6 pt-14 lg:px-8 bg-slate-900 min-h-screen flex flex-col justify-center">
        <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56 text-center">
          <div className="hidden sm:mb-8 sm:flex sm:justify-center">
            <div className="relative rounded-full px-3 py-1 text-sm leading-6 text-emerald-300 ring-1 ring-emerald-500/50 hover:ring-emerald-400">
              Announcing our next-gen portfolio tracking.{' '}
              <a href="#" className="font-semibold text-emerald-400">
                <span className="absolute inset-0" aria-hidden="true" />
                Read more <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Take Control of Your Financial Future
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-300">
            FinTrack Pro is your all-in-one platform to manage budgets, track daily expenses, monitor savings goals, and analyze your investment portfolio.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link
              to="/signup"
              className="rounded-md bg-emerald-500 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 transition-all"
            >
              Get started for free
            </Link>
            <Link to="/login" className="text-sm font-semibold leading-6 text-white hover:text-emerald-300 transition-colors">
              Log in <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Feature Section */}
      <div className="py-24 sm:py-32 bg-gray-50">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-emerald-600">Deploy faster</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need to manage money
            </p>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Ditch the complex spreadsheets. FinTrack Pro gives you professional-grade tools in an elegant, simple interface.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-4xl">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-2 lg:gap-y-16">
              {features.map((feature) => (
                <div key={feature.name} className="relative pl-16">
                  <dt className="text-base font-semibold leading-7 text-gray-900">
                    <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600">
                      {feature.icon}
                    </div>
                    {feature.name}
                  </dt>
                  <dd className="mt-2 text-base leading-7 text-gray-600">{feature.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
