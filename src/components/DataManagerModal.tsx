import React, { useRef, useState } from 'react';
import { X, Download, Upload, RotateCcw, Trash2, ShieldCheck } from 'lucide-react';
import type { Dictionary } from '../lib/i18n';

interface DataManagerModalProps {
  open: boolean;
  dict: Dictionary;
  ticketCount: number;
  onClose: () => void;
  onExportJson: () => void;
  onImportJson: (text: string) => void;
  onRestoreDemo: () => void;
  onClearAll: () => void;
}

export const DataManagerModal: React.FC<DataManagerModalProps> = ({
  open,
  dict,
  ticketCount,
  onClose,
  onExportJson,
  onImportJson,
  onRestoreDemo,
  onClearAll,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onImportJson(text);
    e.target.value = '';
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.dataModal.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmClear(false);
          onClose();
        }
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border p-5 shadow-2xl space-y-4"
        style={{
          backgroundColor: 'var(--desk-surface)',
          borderColor: 'var(--desk-border-strong)',
          color: 'var(--desk-ink)',
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif-editorial text-base font-bold">{dict.dataModal.title}</h2>
          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              onClose();
            }}
            aria-label={dict.actions.close}
            className="rounded-full p-1.5 cursor-pointer hover:opacity-75"
            style={{ backgroundColor: 'var(--desk-border)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="rounded-xl border px-3.5 py-3 text-xs leading-relaxed flex gap-2.5 items-start"
          style={{
            backgroundColor: 'var(--desk-accent-soft)',
            borderColor: 'var(--desk-border)',
            color: 'var(--desk-ink)',
          }}
        >
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--desk-accent)' }} />
          <div>
            <p className="font-semibold">{dict.dataModal.localNotice}</p>
            <p className="mt-1 opacity-80">{dict.dataModal.desc}</p>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onExportJson}
            className="w-full flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition hover:opacity-85 cursor-pointer"
            style={{ backgroundColor: 'var(--desk-bg)', borderColor: 'var(--desk-border-strong)' }}
          >
            <div>
              <div className="text-xs font-semibold">{dict.actions.exportJson}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--desk-ink-muted)' }}>
                {dict.dataModal.exportDesc} ({ticketCount})
              </div>
            </div>
            <Download className="h-4 w-4 shrink-0" style={{ color: 'var(--desk-accent)' }} />
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition hover:opacity-85 cursor-pointer"
            style={{ backgroundColor: 'var(--desk-bg)', borderColor: 'var(--desk-border-strong)' }}
          >
            <div>
              <div className="text-xs font-semibold">{dict.actions.importJson}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--desk-ink-muted)' }}>
                {dict.dataModal.importDesc}
              </div>
            </div>
            <Upload className="h-4 w-4 shrink-0" style={{ color: 'var(--desk-accent)' }} />
          </button>

          <button
            type="button"
            onClick={() => {
              onRestoreDemo();
              setConfirmClear(false);
              onClose();
            }}
            className="w-full flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition hover:opacity-85 cursor-pointer"
            style={{ backgroundColor: 'var(--desk-bg)', borderColor: 'var(--desk-border-strong)' }}
          >
            <div>
              <div className="text-xs font-semibold">{dict.actions.restoreDemo}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--desk-ink-muted)' }}>
                {dict.dataModal.restoreDesc}
              </div>
            </div>
            <RotateCcw className="h-4 w-4 shrink-0" style={{ color: 'var(--desk-ink-muted)' }} />
          </button>

          <button
            type="button"
            onClick={() => {
              if (!confirmClear) {
                setConfirmClear(true);
                return;
              }
              onClearAll();
              setConfirmClear(false);
              onClose();
            }}
            className="w-full flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition hover:bg-red-500/10 cursor-pointer"
            style={{
              borderColor: confirmClear ? '#DC2626' : 'var(--desk-border)',
              color: '#DC2626',
            }}
          >
            <div>
              <div className="text-xs font-semibold">
                {confirmClear ? dict.dataModal.confirmClear : dict.actions.clearAll}
              </div>
              <div className="text-[11px] mt-0.5 opacity-80">{dict.dataModal.clearDesc}</div>
            </div>
            <Trash2 className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
