import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, ArrowLeftRight, CheckCircle2, Sparkles, Upload, X } from 'lucide-react';
import UploadDropzone from '../components/import/UploadDropzone';
import ImportReviewTable, { NEW_CATEGORY } from '../components/import/ImportReviewTable';
import ImportHistory from '../components/import/ImportHistory';
import { errorMessage, financeApi } from '../services/financeApi';
import { useCategories } from '../hooks/useCategories';
import { formatCurrency } from '../utils/formatCurrency';
import type { ImportBatch, ImportPreview, PreviewRow } from '../types/finance';
import { countsTowardTotals } from '../utils/totals';

type Filter = 'all' | 'review' | 'duplicates' | 'edited';

const needsReview = (row: PreviewRow) =>
  row.category === row.suggestedCategory &&
  ((row.categorySource === 'AI' && row.confidence < 0.6) || (row.categorySource === 'KEYWORD' && row.category === 'Other'));

const ImportPage = () => {
  const navigate = useNavigate();
  const categories = useCategories();
  const [aiEnabled, setAiEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [rows, setRows] = useState<PreviewRow[]>([]);
  const [included, setIncluded] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<Filter>('all');
  const [extraCategories, setExtraCategories] = useState<string[]>([]);
  const [history, setHistory] = useState<ImportBatch[]>([]);

  const loadHistory = useCallback(async () => {
    try { setHistory(await financeApi.listImports()); } catch { /* non-critical */ }
  }, []);

  useEffect(() => {
    financeApi.aiStatus().then((s) => setAiEnabled(s.enabled)).catch(() => setAiEnabled(false));
    financeApi.listImports().then(setHistory).catch(() => { /* non-critical */ });
  }, []);

  const handleFile = async (file: File) => {
    setBusy(true);
    try {
      const result = await financeApi.previewImport(file);
      setPreview(result);
      setRows(result.rows);
      setIncluded(new Set(result.rows.filter((r) => !r.duplicate).map((r) => r.id)));
      setFilter(result.rows.some(needsReview) ? 'review' : 'all');
      const dupes = result.rows.filter((r) => r.duplicate).length;
      toast.success(`Found ${result.rows.length} transactions${dupes ? ` (${dupes} already imported)` : ''}`);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not read this statement'));
    } finally {
      setBusy(false);
    }
  };

  const allCategories = useMemo(
    () => Array.from(new Set([...categories.all, ...extraCategories])),
    [categories.all, extraCategories],
  );

  /** Change a row's category, and carry it to same-merchant rows the user hasn't touched. */
  const handleCategoryChange = (target: PreviewRow, value: string) => {
    let category = value;
    if (value === NEW_CATEGORY) {
      const name = window.prompt('Name your new category (e.g. "Coffee", "Kids", "Pets")')?.trim();
      if (!name) return;
      category = name.slice(0, 60);
      setExtraCategories((prev) => (prev.includes(category) ? prev : [...prev, category]));
    }
    let similar = 0;
    const next = rows.map((row) => {
      if (row.id === target.id) return { ...row, category };
      if (row.merchantKey === target.merchantKey && row.type === target.type && row.category === row.suggestedCategory && row.category !== category) {
        similar += 1;
        return { ...row, category };
      }
      return row;
    });
    setRows(next);
    if (similar > 0) toast.success(`Also applied to ${similar} other ${target.merchant} transaction${similar > 1 ? 's' : ''}`);
  };

  const flipType = (target: PreviewRow) =>
    setRows((prev) => prev.map((row) => (row.id === target.id ? { ...row, type: row.type === 'INCOME' ? 'EXPENSE' : 'INCOME' } : row)));

  const flipAll = () =>
    setRows((prev) => prev.map((row) => ({ ...row, type: row.type === 'INCOME' ? 'EXPENSE' : 'INCOME' })));

  const toggle = (id: string) =>
    setIncluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAll = (ids: string[], include: boolean) =>
    setIncluded((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (include ? next.add(id) : next.delete(id)));
      return next;
    });

  const counts = useMemo(() => ({
    all: rows.length,
    review: rows.filter(needsReview).length,
    duplicates: rows.filter((r) => r.duplicate).length,
    edited: rows.filter((r) => r.category !== r.suggestedCategory).length,
  }), [rows]);

  const visibleRows = useMemo(() => {
    if (filter === 'review') return rows.filter(needsReview);
    if (filter === 'duplicates') return rows.filter((r) => r.duplicate);
    if (filter === 'edited') return rows.filter((r) => r.category !== r.suggestedCategory);
    return rows;
  }, [rows, filter]);

  const selected = rows.filter((r) => included.has(r.id));
  const selectedSpend = selected.filter((r) => r.type === 'EXPENSE' && countsTowardTotals(r)).reduce((s, r) => s + r.amount, 0);
  const selectedIncome = selected.filter((r) => r.type === 'INCOME' && countsTowardTotals(r)).reduce((s, r) => s + r.amount, 0);

  const reset = () => { setPreview(null); setRows([]); setIncluded(new Set()); setExtraCategories([]); };

  const commit = async () => {
    if (!preview || selected.length === 0) return;
    setSaving(true);
    try {
      const result = await financeApi.commitImport({ fileName: preview.fileName, fileType: preview.fileType, rows: selected });
      toast.success(
        `Imported ${result.imported} transactions${result.rulesLearned ? ` · learned ${result.rulesLearned} new preference${result.rulesLearned > 1 ? 's' : ''}` : ''}`,
      );
      reset();
      categories.refresh();
      loadHistory();
      navigate('/insights');
    } catch (error) {
      toast.error(errorMessage(error, 'Import failed'));
    } finally {
      setSaving(false);
    }
  };

  const undo = async (batch: ImportBatch) => {
    if (!window.confirm(`Remove "${batch.fileName}" and its ${batch.remainingTransactions} transactions?`)) return;
    try {
      const result = await financeApi.undoImport(batch.id);
      toast.success(`Removed ${result.deletedTransactions} transactions`);
      loadHistory();
    } catch (error) {
      toast.error(errorMessage(error, 'Could not undo this import'));
    }
  };

  const filterTabs: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'review', label: 'Needs review' },
    { key: 'edited', label: 'Edited' },
    { key: 'duplicates', label: 'Duplicates' },
  ];

  return (
    <div className="p-8 space-y-8 select-none">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Import Statements</h1>
          <p className="mt-1.5 max-w-2xl text-[14px] font-medium text-white/35">
            Upload a bank or credit card statement. Transactions are categorized using your past choices first, then AI, and every correction you make teaches it for next time.
          </p>
        </div>
        <span className={`inline-flex w-fit items-center gap-2 rounded-xl border px-3.5 py-2 text-[12px] font-bold ${
          aiEnabled ? 'border-sky-400/20 bg-sky-400/5 text-sky-300/90' : 'border-white/10 bg-white/4 text-white/40'
        }`}>
          <Sparkles size={14} /> {aiEnabled ? 'AI categorization on' : 'AI off: using rules & keywords'}
        </span>
      </div>

      {!preview && (
        <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-7">
          <UploadDropzone onFile={handleFile} busy={busy} aiEnabled={aiEnabled} />
          <p className="mt-4 text-[12px] leading-relaxed text-white/30">
            Files are processed in memory and not stored. Only the transactions you approve are saved.
            {aiEnabled && ' Transaction descriptions are sent to OpenAI to categorize them.'}
          </p>
        </div>
      )}

      {preview && (
        <div className="rounded-2xl border border-white/7 bg-white/[0.025]">
          <div className="flex flex-col gap-4 border-b border-white/7 p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[17px] font-extrabold text-white">{preview.fileName}</h2>
                <span className="rounded-md bg-white/8 px-1.5 py-0.5 text-[10px] font-bold text-white/50">{preview.fileType}</span>
              </div>
              <p className="mt-1 text-[12px] text-white/35">
                {selected.length} of {rows.length} selected · {formatCurrency(selectedSpend)} spending · {formatCurrency(selectedIncome)} income
                {preview.skippedRows > 0 && ` · ${preview.skippedRows} non-transaction lines skipped`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={flipAll} className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2 text-[12px] font-bold text-white/55 hover:bg-white/5 hover:text-white/80">
                <ArrowLeftRight size={13} /> Flip income/expense
              </button>
              <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2 text-[12px] font-bold text-white/55 hover:bg-white/5 hover:text-white/80">
                <X size={13} /> Cancel
              </button>
              <button
                type="button"
                onClick={commit}
                disabled={saving || selected.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl btn-primary px-4 py-2 text-[12px] font-bold disabled:opacity-40"
              >
                {saving ? 'Importing…' : <><Upload size={13} /> Import {selected.length} transactions</>}
              </button>
            </div>
          </div>

          {preview.warnings.length > 0 && (
            <div className="space-y-1.5 border-b border-white/7 bg-amber-400/[0.03] px-6 py-3">
              {preview.warnings.map((w) => (
                <p key={w} className="flex items-start gap-2 text-[12px] font-medium text-amber-200/70">
                  <AlertTriangle size={13} className="mt-0.5 flex-shrink-0" /> {w}
                </p>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 px-6 pt-4">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors ${
                  filter === tab.key ? 'bg-white/10 text-white' : 'text-white/40 hover:bg-white/5 hover:text-white/70'
                }`}
              >
                {tab.label} <span className="ml-1 text-white/35">{counts[tab.key]}</span>
              </button>
            ))}
            {counts.review === 0 && (
              <span className="ml-auto inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-300/80">
                <CheckCircle2 size={13} /> Everything categorized confidently
              </span>
            )}
          </div>

          <div className="p-2">
            <ImportReviewTable
              rows={visibleRows}
              included={included}
              categories={allCategories}
              onToggle={toggle}
              onToggleAll={toggleAll}
              onCategoryChange={handleCategoryChange}
              onFlipType={flipType}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/7 bg-white/[0.02] p-6">
          <h2 className="mb-4 text-[15px] font-extrabold text-white">Recent imports</h2>
          <ImportHistory batches={history} onUndo={undo} />
        </div>
        <div className="rounded-2xl border border-white/7 bg-white/[0.02] p-6">
          <h2 className="mb-1 text-[15px] font-extrabold text-white">What it has learned about you</h2>
          <p className="mb-4 text-[12px] text-white/30">Merchants you've categorized yourself. These always win over AI.</p>
          {categories.rules.length === 0 ? (
            <p className="text-[13px] text-white/30">Nothing yet. Change a category during review and it'll remember.</p>
          ) : (
            <ul className="max-h-64 space-y-1.5 overflow-y-auto no-scrollbar">
              {categories.rules.map((rule) => (
                <li key={rule.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-white/[0.03]">
                  <span className="truncate text-[13px] font-semibold capitalize text-white/70">{rule.merchantKey}</span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-white/8 px-2 py-0.5 text-[11px] font-bold text-white/70">{rule.category}</span>
                    <button
                      type="button"
                      aria-label={`Forget rule for ${rule.merchantKey}`}
                      onClick={async () => { await financeApi.deleteRule(rule.id); categories.refresh(); }}
                      className="rounded p-1 text-white/25 hover:text-red-300/80"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImportPage;
