import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { Plus, Trash2, Eye, X, Target } from 'lucide-react';
import toast from 'react-hot-toast';

const fieldCls = 'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/4 text-white font-medium text-[14px] placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/25 focus:border-white/25 transition-all [&>option]:bg-[#0e0e0e]';
const labelCls = 'block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest';

const WatchlistPage = () => {
  const [watchlist,  setWatchlist]  = useState<any[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [isOpen,     setIsOpen]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [symbol, setSymbol] = useState(''); const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState('STOCK'); const [targetPrice, setTargetPrice] = useState('');
  const [notes, setNotes] = useState('');

  const fetchList = async () => {
    try { const r = await api.get('/watchlist'); setWatchlist(r.data); }
    catch { toast.error('Failed to load watchlist'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchList(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !assetName) return toast.error('Symbol and name are required');
    setSubmitting(true);
    try {
      await api.post('/watchlist', { symbol, assetName, assetType, targetBuyPrice: targetPrice ? parseFloat(targetPrice) : null, notes });
      toast.success('Added to watchlist'); fetchList(); setIsOpen(false);
      setSymbol(''); setAssetName(''); setTargetPrice(''); setNotes('');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Error adding asset'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remove from watchlist?')) return;
    try { await api.delete(`/watchlist/${id}`); toast.success('Removed'); fetchList(); }
    catch { toast.error('Failed to remove'); }
  };

  return (
    <div className="p-8 space-y-8 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Watchlist</h1>
          <p className="text-[14px] font-medium text-white/35 mt-1.5">Assets you're monitoring before buying.</p>
        </div>
        <button type="button" onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-[13px] font-bold flex-shrink-0">
          <Plus size={16} /> Watch Asset
        </button>
      </div>

      <div className="rounded-2xl border border-white/7 bg-white/[0.02] overflow-hidden">
        {loading ? (
          <div className="py-16 text-center"><div className="w-10 h-10 border-2 border-white/15 border-t-white/60 rounded-full animate-spin mx-auto mb-4" /></div>
        ) : watchlist.length === 0 ? (
          <div className="py-20 text-center px-6">
            <div className="w-14 h-14 rounded-2xl border border-white/10 bg-white/4 flex items-center justify-center mx-auto mb-5"><Eye size={24} className="text-white/30" /></div>
            <p className="text-[15px] font-bold text-white/50 mb-1">Watchlist is empty</p>
            <p className="text-[13px] text-white/25 mb-6">Add assets you want to track before buying.</p>
            <button type="button" onClick={() => setIsOpen(true)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-[13px] font-bold"><Plus size={14} />Add asset</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead><tr className="border-b border-white/6">
                {['Asset','Current Price','Target Price','Notes','Actions'].map(h => (
                  <th key={h} className={`py-4 px-6 text-[11px] font-black text-white/25 uppercase tracking-widest ${h === 'Current Price' || h === 'Target Price' || h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-white/4 text-[13px]">
                {watchlist.map(item => {
                  const hit = item.targetBuyPrice && item.currentPrice <= item.targetBuyPrice;
                  return (
                    <tr key={item.id} className={`transition-colors ${hit ? 'bg-white/[0.025]' : 'hover:bg-white/[0.015]'}`}>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-[10px] font-black text-white/45">{item.symbol.slice(0,4)}</div>
                          <div><p className="text-[14px] font-bold text-white/80">{item.symbol}</p><p className="text-[11px] text-white/30">{item.assetName} · {item.assetType}</p></div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <p className="font-bold text-white/70">{item.currentPrice ? formatCurrency(item.currentPrice) : 'Not connected'}</p>
                        <p className="text-[11px] text-white/25">{item.priceSource === 'live' ? 'Live quote' : 'Quote provider optional'}</p>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <p className="font-bold text-white/70">{item.targetBuyPrice ? formatCurrency(item.targetBuyPrice) : '—'}</p>
                        {item.targetBuyPrice && (
                          <p className={`text-[11px] font-bold mt-0.5 flex items-center justify-end gap-1 ${hit ? 'text-white/60' : 'text-white/25'}`}>
                            {hit ? <><Target size={10} /> Reached!</> : `${item.differenceFromTarget?.toFixed(1)}% away`}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-6"><p className="text-[12px] text-white/35 truncate max-w-[180px]">{item.notes || '—'}</p></td>
                      <td className="py-4 px-6 text-right">
                        <button type="button" onClick={() => handleDelete(item.id)} className="text-white/25 hover:text-red-400/60 transition-colors p-2 rounded-xl hover:bg-white/4" aria-label="Remove"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <button type="button" aria-label="Close" className="absolute inset-0 cursor-default" onClick={() => setIsOpen(false)} />
          <div className="relative z-[101] w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0e0e0e] border border-white/10 p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-7">
              <h3 className="text-xl font-extrabold text-white">Add to Watchlist</h3>
              <button type="button" onClick={() => setIsOpen(false)} className="p-2 rounded-xl text-white/30 hover:text-white/70 hover:bg-white/6 transition-all" aria-label="Close"><X size={17} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div><label className={labelCls}>Symbol</label><input type="text" value={symbol} onChange={e => setSymbol(e.target.value.toUpperCase())} placeholder="AAPL" className={fieldCls} required /></div>
              <div><label className={labelCls}>Asset name</label><input type="text" value={assetName} onChange={e => setAssetName(e.target.value)} placeholder="Company or asset name" className={fieldCls} required /></div>
              <div><label className={labelCls}>Type</label><select value={assetType} onChange={e => setAssetType(e.target.value)} className={fieldCls}><option value="STOCK">Stock</option><option value="ETF">ETF</option><option value="CRYPTO">Crypto</option><option value="CUSTOM">Custom</option></select></div>
              <div><label className={labelCls}>Target price <span className="normal-case font-normal text-white/20">(optional)</span></label><input type="number" step="0.01" value={targetPrice} onChange={e => setTargetPrice(e.target.value)} placeholder="0.00" className={fieldCls} /></div>
              <div><label className={labelCls}>Notes <span className="normal-case font-normal text-white/20">(optional)</span></label><textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Why you're watching this…" rows={3} className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/4 text-white font-medium text-[14px] placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/25 focus:border-white/25 transition-all resize-none" /></div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 py-3 rounded-xl border border-white/10 text-[13px] font-bold text-white/50 hover:text-white/80 hover:bg-white/5 transition-all">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-3 rounded-xl btn-primary text-[13px] font-bold">{submitting ? 'Adding…' : 'Add to Watchlist'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;
