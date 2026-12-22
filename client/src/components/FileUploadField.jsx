import React, { useRef } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { formatBytes } from '../utils/constants';

export default function FileUploadField({ file, onChange, accept = '.pdf,.doc,.docx,.txt,.md', label = 'Attach Document', hint = 'PDF, DOC, DOCX, or TXT up to 25 MB' }) {
  const inputRef = useRef(null);

  return (
    <div>
      {label && <label className="label">{label}</label>}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) onChange(picked);
        }}
      />
      {file ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50/50 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="h-5 w-5 text-brand-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
              <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onChange(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
            className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-rose-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-4 text-sm text-slate-600 transition hover:border-brand-400 hover:bg-brand-50/30 hover:text-brand-700"
        >
          <Upload className="h-4 w-4" />
          <span>Click to choose a file</span>
          <span className="text-xs text-slate-400 hidden sm:inline">({hint})</span>
        </button>
      )}
    </div>
  );
}
