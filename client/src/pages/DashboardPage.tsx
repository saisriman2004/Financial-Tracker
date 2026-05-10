import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import StatCard from '../components/common/StatCard';
import { formatCurrency } from '../utils/formatCurrency';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet,
  Activity
} from 'lucide-react';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({
    income: 0,
    expenses: 0,
    balance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await api.get('/transactions/summary');
        setSummary(response.data);
      } catch (error: any) {
        toast.error('Failed to load dashboard summary');
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-full">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your finances today.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Balance"
          value={formatCurrency(summary.balance)}
          icon={<Wallet className="text-blue-600" size={24} />}
          colorClass="bg-blue-100"
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(summary.income)}
          icon={<ArrowUpRight className="text-emerald-600" size={24} />}
          colorClass="bg-emerald-100"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(summary.expenses)}
          icon={<ArrowDownRight className="text-rose-600" size={24} />}
          colorClass="bg-rose-100"
        />
        <StatCard
          title="Savings Rate"
          value={
            summary.income > 0
              ? `${Math.round(((summary.income - summary.expenses) / summary.income) * 100)}%`
              : '0%'
          }
          icon={<Activity className="text-indigo-600" size={24} />}
          colorClass="bg-indigo-100"
        />
      </div>

      {/* More dashboard content will go here in future phases */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-96 flex items-center justify-center">
          <p className="text-gray-400">Charts coming in Phase 2 & 4</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-96 flex items-center justify-center">
          <p className="text-gray-400">Recent Transactions placeholder</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
