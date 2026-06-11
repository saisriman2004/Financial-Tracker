import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { Plus, Trash2, TrendingUp, TrendingDown, Briefcase, X } from 'lucide-react';
import toast from 'react-hot-toast';

const fieldClass =
  'w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/60 dark:bg-white/5 text-slate-800 dark:text-slate-100 font-semibold text-[14px] placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all uppercase-input';

const PortfolioPage = () => {
  const [holdings, setHoldings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [symbol, setSymbol] = useState('');
  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState('STOCK');
  const [quantity, setQuantity] = useState('');
  const [averageBuyPrice, setAverageBuyPrice] = useState('');

  const fetchPortfolio = async () => {
    try {
      const res = await api.get('/portfolio/holdings');
      setHoldings(res.data);
    } catch {
      toast.error('Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPortfolio(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !assetName || !quantity || !averageBuyPrice) return toast.error('All fields are required');
    setIsSubmitting(true);
    try {
      await api.post('/portfolio/holdings', {
        symbol, assetName, assetType,
        quantity: parseFloat(quantity),
        averageBuyPrice: parseFloat(averageBuyPrice),
      });
      toast.success('Asset added');
      fetchPortfolio();
      setIsModalOpen(false);
      setSymbol(''); setAssetName(''); setQuantity(''); setAverageBuyPrice('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error adding asset');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Remove this holding from your portfolio?')) {
      try {
        await api.delete(`/portfolio/holdings/${id}`);
        toast.success('Holding removed');
        fetchPortfolio();
      } catch {
        toast.error('Failed to remove holding');
      }
    }
  };

  const totalValue = holdings.reduce((s, h) => s + h.marketValue, 0);
  const totalCost = holdings.reduce((s, h) => s + h.costBasis, 0);
  const totalUnrealized = totalValue - totalCost;
  const totalPct = totalCost > 0 ? (totalUnrealized / totalCost) * 100 : 0;

  const summaryStats = [
    {
      label: 'Total Market Value',
      value: formatCurrency(totalValue),
      sub: null,
      accent: 'text-slate-900 dark:text-white',
    },
    {
      label: 'Total Cost Basis',
      value: formatCurrency(totalCost),
      sub: null,
      accent: 'text-slate-700 dark:text-slate-200',
    },
    {
      label: 'Unrealized P&L',
      value: `${totalUnrealized >= 0 ? '+' : ''}${formatCurrency(totalUnrealized)}`,
      sub: `${totalPct >= 0 ? '+' : ''}${totalPct.toFixed(2)}%`,
      accent: totalUnrealized >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-500',
    },
  ];

  return (
    <div className="scroll-snap-section p-8 space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Investment Portfolio</h1>
          <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1.5">
            Track your stocks, ETFs, and crypto in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl gradient-btn text-base font-bold text-white shadow-md shadow-indigo-500/10 flex-shrink-0"
        >
          <Plus size={20} />
          Add Asset
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {summaryStats.map((stat, i) => (
          <div key={i} className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 p-6 hover:scale-[1.015] transition-all duration-300">
            <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">{stat.label}</p>
            <p className={`text-2xl font-black ${stat.accent}`}>{stat.value}</p>
            {stat.sub && (
              <p className={`text-[13px] font-extrabold mt-1 ${stat.accent}`}>{stat.sub}</p>
            )}
          </div>
        ))}
      </div>

      {/* Holdings table */}
      <div className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-[14px] font-bold text-slate-400">Loading portfolio…</p>
          </div>
        ) : holdings.length === 0 ? (
          <div className="py-20 text-center px-6">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-5">
              <Briefcase size={28} className="text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">Portfolio is empty</h3>
            <p className="text-[13px] text-slate-400 mb-6">Add your first asset to start tracking your investments.</p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-btn text-sm font-bold text-white"
            >
              <Plus size={16} />
              Add your first asset
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-150/30 dark:border-white/5 text-[12px] font-extrabold text-slate-400 dark:text-slate-500 tracking-wider uppercase bg-gray-50/20 dark:bg-white/2">
                  <th className="py-5 px-7 text-left">Asset</th>
                  <th className="py-5 px-7 text-right">Qty</th>
                  <th className="py-5 px-7 text-right">Price / Avg Buy</th>
                  <th className="py-5 px-7 text-right">Market Value</th>
                  <th className="py-5 px-7 text-right">Gain / Loss</th>
                  <th className="py-5 px-7 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150/30 dark:divide-white/5 text-[14px] font-semibold">
                {holdings.map((h) => {
                  const pos = h.unrealizedGainLoss >= 0;
                  return (
                    <tr key={h.id} className="hover:bg-gray-50/30 dark:hover:bg-white/2 transition-colors">
                      <td className="py-5 px-7">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center text-[11px] font-extrabold text-indigo-500 flex-shrink-0">
                            {h.symbol.slice(0, 4)}
                          </div>
                          <div>
                            <p className="text-[15px] font-extrabold text-slate-900 dark:text-white">{h.symbol}</p>
                            <p className="text-[12px] font-semibold text-slate-400">{h.assetName} · {h.assetType}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-7 text-right text-slate-700 dark:text-slate-300">{h.quantity}</td>
                      <td className="py-5 px-7 text-right">
                        <p className="font-bold text-slate-900 dark:text-white">{formatCurrency(h.currentPrice)}</p>
                        <p className="text-[12px] text-slate-400">Avg {formatCurrency(h.averageBuyPrice)}</p>
                      </td>
                      <td className="py-5 px-7 text-right font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(h.marketValue)}
                      </td>
                      <td className="py-5 px-7 text-right">
                        <div className={`flex items-center justify-end gap-1 font-extrabold ${pos ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-500'}`}>
                          {pos ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                          {formatCurrency(h.unrealizedGainLoss)}
                        </div>
                        <p className={`text-[12px] font-bold ${pos ? 'text-indigo-400' : 'text-rose-400'}`}>
                          {pos ? '+' : ''}{h.unrealizedGainLossPercentage.toFixed(2)}%
                        </p>
                      </td>
                      <td className="py-5 px-7 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(h.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/8 transition-all"
                          aria-label="Remove holding"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add asset modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <button type="button" aria-label="Close" className="absolute inset-0 cursor-default" onClick={() => setIsModalOpen(false)} />
          <div className="relative z-[101] w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-950 border border-gray-200/50 dark:border-white/8 p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-7">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Add Asset</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-white/8 transition-all" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                { label: 'Symbol', val: symbol, set: (v: string) => setSymbol(v.toUpperCase()), placeholder: 'AAPL', type: 'text' },
                { label: 'Asset Name', val: assetName, set: setAssetName, placeholder: 'Apple Inc.', type: 'text' },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">{f.label}</label>
                  <input type={f.type} value={f.val} onChange={(e) => f.set(e.target.value)} placeholder={f.placeholder} className={fieldClass} required />
                </div>
              ))}
              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">Asset Type</label>
                <select value={assetType} onChange={(e) => setAssetType(e.target.value)} className={fieldClass}>
                  <option value="STOCK">Stock</option>
                  <option value="ETF">ETF</option>
                  <option value="CRYPTO">Crypto</option>
                  <option value="CUSTOM">Custom</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">Quantity</label>
                <input type="number" step="0.000001" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0" className={fieldClass} required />
              </div>
              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">Average Buy Price</label>
                <input type="number" step="0.01" value={averageBuyPrice} onChange={(e) => setAverageBuyPrice(e.target.value)} placeholder="0.00" className={fieldClass} required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-white/10 text-[14px] font-bold text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="flex-1 py-3 rounded-xl gradient-btn text-[14px] font-bold text-white disabled:opacity-60">
                  {isSubmitting ? 'Adding…' : 'Add Asset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortfolioPage;
