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
        await api.put(`/transactions/${editingTransaction.id}`, data);
        toast.success('Transaction updated');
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-500 mt-1">Manage your income and expenses.</p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Transaction
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-gray-100 bg-white p-10 text-center text-gray-500 shadow-sm">
          Loading transactions...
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
