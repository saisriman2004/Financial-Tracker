import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { Plus, Trash2, Eye, X, Target } from 'lucide-react';
import toast from 'react-hot-toast';

const fieldClass =
  'w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/60 dark:bg-white/5 text-slate-800 dark:text-slate-100 font-semibold text-[14px] placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all';

const WatchlistPage = () => {
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [symbol, setSymbol] = useState('');
  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState('STOCK');
  const [targetBuyPrice, setTargetBuyPrice] = useState('');
  const [notes, setNotes] = useState('');

  const fetchWatchlist = async () => {
    try {
      const res = await api.get('/watchlist');
      setWatchlist(res.data);
    } catch {
      toast.error('Failed to load watchlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWatchlist(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !assetName) return toast.error('Symbol and name are required');
    setIsSubmitting(true);
    try {
      await api.post('/watchlist', {
        symbol, assetName, assetType,
        targetBuyPrice: targetBuyPrice ? parseFloat(targetBuyPrice) : null,
        notes,
      });
      toast.success('Added to watchlist');
      fetchWatchlist();
      setIsModalOpen(false);
      setSymbol(''); setAssetName(''); setTargetBuyPrice(''); setNotes('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error adding to watchlist');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Remove this asset from your watchlist?')) {
      try {
        await api.delete(`/watchlist/${id}`);
        toast.success('Removed from watchlist');
        fetchWatchlist();
      } catch {
        toast.error('Failed to remove from watchlist');
      }
    }
  };

  return (
    <div className="scroll-snap-section p-8 space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Watchlist</h1>
          <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1.5">
            Assets you're monitoring before buying.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl gradient-btn text-base font-bold text-white shadow-md shadow-indigo-500/10 flex-shrink-0"
        >
          <Plus size={20} />
          Watch Asset
        </button>
      </div>

      {/* Watchlist table */}
      <div className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-[14px] font-bold text-slate-400">Loading watchlist…</p>
          </div>
        ) : watchlist.length === 0 ? (
          <div className="py-20 text-center px-6">
            <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-5">
              <Eye size={28} className="text-violet-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">Watchlist is empty</h3>
            <p className="text-[13px] text-slate-400 mb-6">Add assets you want to track before buying.</p>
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
                  <th className="py-5 px-7 text-right">Current Price</th>
                  <th className="py-5 px-7 text-right">Target Price</th>
                  <th className="py-5 px-7 text-left">Notes</th>
                  <th className="py-5 px-7 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150/30 dark:divide-white/5 text-[14px] font-semibold">
                {watchlist.map((item) => {
                  const belowTarget = item.targetBuyPrice && item.currentPrice <= item.targetBuyPrice;
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        belowTarget
                          ? 'bg-indigo-500/3 dark:bg-indigo-500/5 hover:bg-indigo-500/6'
                          : 'hover:bg-gray-50/30 dark:hover:bg-white/2'
                      }`}
                    >
                      <td className="py-5 px-7">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/15 flex items-center justify-center text-[11px] font-extrabold text-violet-500 flex-shrink-0">
                            {item.symbol.slice(0, 4)}
                          </div>
                          <div>
                            <p className="text-[15px] font-extrabold text-slate-900 dark:text-white">{item.symbol}</p>
                            <p className="text-[12px] font-semibold text-slate-400">{item.assetName} · {item.assetType}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-7 text-right font-bold text-slate-900 dark:text-white">
                        {formatCurrency(item.currentPrice)}
                      </td>
                      <td className="py-5 px-7 text-right">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {item.targetBuyPrice ? formatCurrency(item.targetBuyPrice) : '—'}
                        </p>
                        {item.targetBuyPrice && (
                          <p className={`text-[12px] font-extrabold mt-0.5 flex items-center justify-end gap-1 ${
                            belowTarget ? 'text-indigo-500 dark:text-indigo-400' : 'text-slate-400'
                          }`}>
                            {belowTarget ? (
                              <>
                                <Target size={11} />
                                Target reached!
                              </>
                            ) : (
                              `${item.differenceFromTarget?.toFixed(1)}% away`
                            )}
                          </p>
                        )}
                      </td>
                      <td className="py-5 px-7">
                        <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 truncate max-w-xs">
                          {item.notes || '—'}
                        </p>
                      </td>
                      <td className="py-5 px-7 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/8 transition-all"
                          aria-label="Remove from watchlist"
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

      {/* Add to watchlist modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <button type="button" aria-label="Close" className="absolute inset-0 cursor-default" onClick={() => setIsModalOpen(false)} />
          <div className="relative z-[101] w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-950 border border-gray-200/50 dark:border-white/8 p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-7">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Add to Watchlist</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-white/8 transition-all" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">Symbol</label>
                <input type="text" value={symbol} onChange={(e) => setSymbol(e.target.value.toUpperCase())} placeholder="AAPL" className={fieldClass} required />
              </div>
              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">Asset Name</label>
                <input type="text" value={assetName} onChange={(e) => setAssetName(e.target.value)} placeholder="Apple Inc." className={fieldClass} required />
              </div>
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
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                  Target Buy Price <span className="text-slate-400 normal-case font-semibold">(optional)</span>
                </label>
                <input type="number" step="0.01" value={targetBuyPrice} onChange={(e) => setTargetBuyPrice(e.target.value)} placeholder="0.00" className={fieldClass} />
              </div>
              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                  Notes <span className="text-slate-400 normal-case font-semibold">(optional)</span>
                </label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Why you're watching this…" rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/60 dark:bg-white/5 text-slate-800 dark:text-slate-100 font-semibold text-[14px] placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-white/10 text-[14px] font-bold text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-all">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 py-3 rounded-xl gradient-btn text-[14px] font-bold text-white disabled:opacity-60">
                  {isSubmitting ? 'Adding…' : 'Add to Watchlist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;
