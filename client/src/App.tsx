import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

import Layout from './components/layout/Layout';

// Placeholders for Pages
const LandingPage = () => <div className="p-10 text-center text-2xl">Landing Page</div>;
const LoginPage = () => <div className="p-10 text-center text-2xl">Login Page</div>;
const SignupPage = () => <div className="p-10 text-center text-2xl">Signup Page</div>;
const DashboardPage = () => <div className="p-10 text-center text-2xl">Dashboard Page</div>;
const TransactionsPage = () => <div className="p-10 text-center text-2xl">Transactions Page</div>;
const SettingsPage = () => <div className="p-10 text-center text-2xl">Settings Page</div>;

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        
        {/* Protected Routes inside Layout */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/budgets" element={<div>Budgets</div>} />
          <Route path="/goals" element={<div>Goals</div>} />
          <Route path="/portfolio" element={<div>Portfolio</div>} />
          <Route path="/watchlist" element={<div>Watchlist</div>} />
          <Route path="/reports" element={<div>Reports</div>} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
