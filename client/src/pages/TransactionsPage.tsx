import React, { useState, useEffect } from 'react';
import api from '../services/api';
import TransactionTable from '../components/transactions/TransactionTable';
import TransactionForm, { TransactionFormValues } from '../components/transactions/TransactionForm';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const TransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/transactions');
      setTransactions(response.data);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleOpenModal = (transaction?: any) => {
    setEditingTransaction(transaction || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
  };

  const handleSubmit = async (data: TransactionFormValues) => {
    setIsSubmitting(true);
    try {
      if (editingTransaction) {
        const response = await api.put(`/transactions/${editingTransaction.id}`, data);
        const similar = response.data?.similarUpdated ?? 0;
        toast.success(similar > 0 ? `Transaction updated · ${similar} similar re-categorized` : 'Transaction updated');
      } else {
        await api.post('/transactions', data);
        toast.success('Transaction added');
      }
      fetchTransactions();
      handleCloseModal();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await api.delete(`/transactions/${id}`);
        toast.success('Transaction deleted');
        fetchTransactions();
      } catch (error) {
        toast.error('Failed to delete transaction');
      }
    }
  };

  return (
    <div className="p-8 space-y-8 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Transactions</h1>
          <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1.5 font-sans">Manage your income and expenses.</p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center px-5 py-3 rounded-xl gradient-btn text-base font-bold text-white shadow-md shadow-indigo-500/10"
        >
          <Plus size={22} className="mr-2" />
          Add Transaction
        </button>
      </div>

      {loading ? (
        <div className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 py-20 text-center">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[14px] font-bold text-slate-400">Loading transactions…</p>
        </div>
      ) : (
        <TransactionTable
          transactions={transactions}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
        />
      )}

      <TransactionForm
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        initialData={editingTransaction}
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default TransactionsPage;
