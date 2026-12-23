import React, { useRef, useState } from 'react';
import { FileSpreadsheet, FileText, Loader2, UploadCloud } from 'lucide-react';

const ACCEPT = '.csv,.xlsx,.pdf';
const MAX_BYTES = 10 * 1024 * 1024;

interface Props {
  onFile: (file: File) => void;
  busy: boolean;
  aiEnabled: boolean;
}

const UploadDropzone: React.FC<Props> = ({ onFile, busy, aiEnabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept = (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
    if (!ACCEPT.split(',').includes(ext)) return setError('Please choose a CSV, Excel (.xlsx) or PDF statement.');
    if (file.size > MAX_BYTES) return setError('That file is larger than 10 MB.');
    setError(null);
    onFile(file);
  };

  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); accept(e.dataTransfer.files[0]); }}
        className={`w-full rounded-2xl border-2 border-dashed px-8 py-14 text-center transition-all ${
          dragging ? 'border-white/40 bg-white/[0.06]' : 'border-white/12 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]'
        } ${busy ? 'cursor-wait opacity-80' : 'cursor-pointer'}`}
      >
        {busy ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={30} className="animate-spin text-white/50" />
            <p className="text-[15px] font-bold text-white/80">Reading your statement…</p>
            <p className="text-[12px] text-white/35">
              {aiEnabled ? 'Extracting transactions and categorizing them with AI. Large PDFs can take a minute.' : 'Extracting and categorizing transactions.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white/55">
              <UploadCloud size={26} />
            </div>
            <p className="text-[15px] font-bold text-white/85">Drop a bank or card statement here, or click to browse</p>
            <div className="flex items-center gap-4 text-[12px] font-semibold text-white/35">
              <span className="flex items-center gap-1.5"><FileText size={14} /> CSV</span>
              <span className="flex items-center gap-1.5"><FileSpreadsheet size={14} /> Excel (.xlsx)</span>
              <span className="flex items-center gap-1.5"><FileText size={14} /> PDF</span>
              <span>· up to 10 MB</span>
            </div>
          </div>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        aria-label="Statement file"
        className="hidden"
        onChange={(e) => { accept(e.target.files?.[0]); e.target.value = ''; }}
      />
      {error && <p role="alert" className="mt-3 text-[13px] font-semibold text-red-400/80">{error}</p>}
    </div>
  );
};

export default UploadDropzone;
