import React from 'react';
import { FileText, Undo2 } from 'lucide-react';
import type { ImportBatch } from '../../types/finance';
import { formatTimestamp } from '../../utils/formatDate';

interface Props {
  batches: ImportBatch[];
  onUndo: (batch: ImportBatch) => void;
}

const ImportHistory: React.FC<Props> = ({ batches, onUndo }) => {
  if (batches.length === 0) {
    return <p className="text-[13px] text-white/30">No statements imported yet.</p>;
  }
  return (
    <ul className="divide-y divide-white/6">
      {batches.map((batch) => (
        <li key={batch.id} className="flex items-center justify-between gap-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/45">
              <FileText size={15} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-white/80">{batch.fileName}</p>
              <p className="text-[11px] text-white/30">
                {batch.fileType} · {batch.remainingTransactions} transactions · {formatTimestamp(batch.createdAt)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onUndo(batch)}
            className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-[12px] font-bold text-white/45 transition-colors hover:border-red-400/30 hover:text-red-300/90"
          >
            <Undo2 size={13} /> Undo
          </button>
        </li>
      ))}
    </ul>
  );
};

export default ImportHistory;
