import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { Plus, Trash2, TrendingUp, TrendingDown, Briefcase, X } from 'lucide-react';
import toast from 'react-hot-toast';

const fieldCls = 'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/4 text-white font-medium text-[14px] placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/25 focus:border-white/25 transition-all [&>option]:bg-[#0e0e0e]';
const labelCls = 'block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest';

const PortfolioPage = () => {
  const [holdings, setHoldings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [symbol, setSymbol] = useState('');
  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState('STOCK');
  const [quantity, setQuantity] = useState('');
  const [avgBuy, setAvgBuy] = useState('');

  const fetch = async () => {
    try {
      const r = await api.get('/portfolio/holdings');
      setHoldings(r.data);
    } catch {
      toast.error('Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!symbol || !assetName || !quantity || !avgBuy) {
      return toast.error('All fields are required');
    }

    setSubmitting(true);

    try {
      await api.post('/portfolio/holdings', {
        symbol,
        assetName,
        assetType,
        quantity: parseFloat(quantity),
        averageBuyPrice: parseFloat(avgBuy),
      });

      toast.success('Asset added');
      fetch();
      setIsOpen(false);
      setSymbol('');
      setAssetName('');
      setQuantity('');
      setAvgBuy('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error adding asset');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remove this holding?')) return;

    try {
      await api.delete(`/portfolio/holdings/${id}`);
      toast.success('Holding removed');
      fetch();
    } catch {
      toast.error('Failed to remove holding');
    }
  };

  const totalValue = holdings.reduce((s, h) => s + (h.marketValue ?? 0), 0);
  const totalCost = holdings.reduce((s, h) => s + (h.costBasis ?? 0), 0);
  const totalUnreal = totalValue - totalCost;
  const totalPct = totalCost > 0 ? (totalUnreal / totalCost) * 100 : 0;

  return (
    <div className="p-8 space-y-8 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Investment Portfolio</h1>
          <p className="text-[14px] font-medium text-white/35 mt-1.5">
            Track your stocks, ETFs, and crypto.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-[13px] font-bold flex-shrink-0"
        >
          <Plus size={16} /> Add Asset
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { l: 'Total Market Value', v: formatCurrency(totalValue), s: null },
          { l: 'Total Cost Basis', v: formatCurrency(totalCost), s: null },
          {
            l: 'Unrealized P&L',
            v: `${totalUnreal >= 0 ? '+' : ''}${formatCurrency(totalUnreal)}`,
            s: `${totalPct >= 0 ? '+' : ''}${totalPct.toFixed(2)}%`,
            pos: totalUnreal >= 0,
          },
        ].map((s, i) => (
          <div
            key={i}
            className="rounded-2xl border border-white/7 bg-white/[0.025] p-6 card-hover"
          >
            <p className="text-[11px] font-bold text-white/25 uppercase tracking-widest mb-2">
              {s.l}
            </p>

            <p
              className={`text-2xl font-black ${
                s.pos !== undefined
                  ? s.pos
                    ? 'text-positive'
                    : 'text-negative'
                  : 'text-white/80'
              }`}
            >
              {s.v}
            </p>

            {s.s && (
              <p
                className={`text-[12px] font-extrabold mt-1 ${
                  s.pos ? 'text-positive' : 'text-negative'
                }`}
                style={{ opacity: 0.7 }}
              >
                {s.s}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/7 bg-white/[0.02] overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-10 h-10 border-2 border-white/15 border-t-white/60 rounded-full animate-spin mx-auto mb-4" />
          </div>
        ) : holdings.length === 0 ? (
          <div className="py-20 text-center px-6">
            <div className="w-14 h-14 rounded-2xl border border-white/10 bg-white/4 flex items-center justify-center mx-auto mb-5">
              <Briefcase size={24} className="text-white/30" />
            </div>

            <p className="text-[15px] font-bold text-white/50 mb-1">
              Portfolio is empty
            </p>

            <p className="text-[13px] text-white/25 mb-6">
              Add your first asset to start tracking.
            </p>

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-[13px] font-bold"
            >
              <Plus size={14} />
              Add asset
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="border-b border-white/6">
                  {['Asset', 'Qty', 'Price / Avg', 'Market Value', 'P&L', 'Actions'].map(
                    (h) => (
                      <th
                        key={h}
                        className={`py-4 px-6 text-[11px] font-black text-white/25 uppercase tracking-widest ${
                          h === 'Qty' ||
                          h === 'Price / Avg' ||
                          h === 'Market Value' ||
                          h === 'P&L' ||
                          h === 'Actions'
                            ? 'text-right'
                            : 'text-left'
                        }`}
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-white/4 text-[13px]">
                {holdings.map((h) => {
                  const pos = h.unrealizedGainLoss >= 0;

                  return (
                    <tr key={h.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-[10px] font-black text-white/45 flex-shrink-0">
                            {h.symbol.slice(0, 4)}
                          </div>

                          <div>
                            <p className="text-[14px] font-bold text-white/80">
                              {h.symbol}
                            </p>
                            <p className="text-[11px] text-white/30">
                              {h.assetName} · {h.assetType}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 text-right text-white/50">
                        {h.quantity}
                      </td>

                      <td className="py-4 px-6 text-right">
                        <p className="font-bold text-white/70">
                          {formatCurrency(h.currentPrice)}
                        </p>

                        <p className="text-[11px] text-white/30">
                          {h.priceSource === 'live'
                            ? 'Live quote'
                            : h.priceSource === 'cached'
                              ? 'Cached live quote'
                              : 'Stored price'}{' '}
                          · Avg {formatCurrency(h.averageBuyPrice)}
                        </p>
                      </td>

                      <td className="py-4 px-6 text-right font-extrabold text-white/80">
                        {formatCurrency(h.marketValue)}
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div
                          className={`flex items-center justify-end gap-1 font-extrabold ${
                            pos ? 'text-positive' : 'text-negative'
                          }`}
                        >
                          {pos ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                          {formatCurrency(h.unrealizedGainLoss)}
                        </div>

                        <p
                          className={`text-[11px] font-bold ${
                            pos ? 'text-positive' : 'text-negative'
                          }`}
                          style={{ opacity: 0.7 }}
                        >
                          {pos ? '+' : ''}
                          {h.unrealizedGainLossPercentage.toFixed(2)}%
                        </p>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(h.id)}
                          className="text-white/25 hover:text-red-400/60 transition-colors p-2 rounded-xl hover:bg-white/4"
                          aria-label="Remove"
                        >
                          <Trash2 size={14} />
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

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div className="relative z-[101] w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0e0e0e] border border-white/10 p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-7">
              <h3 className="text-xl font-extrabold text-white">Add Asset</h3>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl text-white/30 hover:text-white/70 hover:bg-white/6 transition-all"
                aria-label="Close"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className={labelCls}>Symbol</label>
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  placeholder="AAPL"
                  className={fieldCls}
                  required
                />
              </div>

              <div>
                <label className={labelCls}>Asset name</label>
                <input
                  type="text"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  placeholder="Company or asset name"
                  className={fieldCls}
                  required
                />
              </div>

              <div>
                <label className={labelCls}>Type</label>
                <select
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                  className={fieldCls}
                >
                  <option value="STOCK">Stock</option>
                  <option value="ETF">ETF</option>
                  <option value="CRYPTO">Crypto</option>
                  <option value="CUSTOM">Custom</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Quantity</label>
                <input
                  type="number"
                  step="0.000001"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="0"
                  className={fieldCls}
                  required
                />
              </div>

              <div>
                <label className={labelCls}>Avg buy price</label>
                <input
                  type="number"
                  step="0.01"
                  value={avgBuy}
                  onChange={(e) => setAvgBuy(e.target.value)}
                  placeholder="0.00"
                  className={fieldCls}
                  required
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-[13px] font-bold text-white/50 hover:text-white/80 hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl btn-primary text-[13px] font-bold"
                >
                  {submitting ? 'Adding…' : 'Add Asset'}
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