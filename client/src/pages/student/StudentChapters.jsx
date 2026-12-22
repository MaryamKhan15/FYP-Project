import React, { useEffect, useState } from 'react';
import { BookOpen, Upload, Download, MessageSquare, History, Send } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import FileUploadField from '../../components/FileUploadField';
import Modal from '../../components/Modal';
import { api, downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatBytes, formatDateTime } from '../../utils/constants';

export default function StudentChapters() {
  const toast = useToast();
  const [chapters, setChapters] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const pRes = await api.get('/projects');
        const p = pRes.projects?.[0];
        if (p) {
          const cRes = await api.get(`/chapters/project/${p.id}`);
          const list = cRes.chapters || [];
          setChapters(list);
          if (list.length) setSelectedId(list[0].id);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const selected = chapters.find((c) => c.id === selectedId) || null;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selected || !file) {
      toast.error('Please pick a file to upload.');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('notes', notes);
      const res = await api.upload(`/chapters/${selected.id}/versions`, fd, 'POST');
      setChapters((prev) =>
        prev.map((c) => (c.id === selected.id ? { ...c, ...res.chapter } : c))
      );
      setUploadModalOpen(false);
      setFile(null);
      setNotes('');
      toast.success(`Uploaded Version ${res.version.versionNumber} of ${selected.title}!`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!selected || !commentText.trim()) return;
    try {
      const res = await api.post(`/chapters/${selected.id}/comments`, { text: commentText.trim() });
      setChapters((prev) => prev.map((c) => (c.id === selected.id ? { ...c, ...res.chapter } : c)));
      setCommentText('');
      toast.success('Comment posted.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Layout
      title="Thesis Chapters"
      subtitle="Upload chapters separately, track version history, and respond to chapter-wise supervisor corrections."
    >
      {loading ? (
        <div className="card h-96 animate-pulse bg-slate-100/70" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chapter List */}
          <div className="lg:col-span-4 space-y-2.5">
            {chapters.map((ch) => {
              const active = ch.id === selectedId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedId(ch.id)}
                  className={`w-full text-left card p-4 transition ${
                    active
                      ? 'border-brand-500 ring-2 ring-brand-500/20 bg-brand-50/30'
                      : 'hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Chapter {ch.order}</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">{ch.title}</p>
                    </div>
                    <StatusBadge status={ch.status} />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {ch.versions?.length || 0} version(s) • {ch.comments?.length || 0} feedback item(s)
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Chapter Details */}
          <div className="lg:col-span-8">
            {selected && (
              <div className="space-y-6">
                <div className="card p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="h-5 w-5 text-brand-600" />
                        <h2 className="text-lg font-bold text-slate-900">
                          Chapter {selected.order}: {selected.title}
                        </h2>
                        <StatusBadge status={selected.status} />
                      </div>
                      {selected.description && (
                        <p className="mt-1.5 text-sm text-slate-500">{selected.description}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setUploadModalOpen(true)}
                      className="btn-primary"
                    >
                      <Upload className="h-4 w-4" />
                      {(selected.versions?.length || 0) > 0 ? 'Upload Revised Version' : 'Upload Chapter'}
                    </button>
                  </div>

                  {/* Version History */}
                  <div className="mt-5">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5 mb-3">
                      <History className="h-3.5 w-3.5" /> Version History ({selected.versions?.length || 0})
                    </h3>
                    {(selected.versions || []).length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
                        No versions uploaded for this chapter yet. Click &ldquo;Upload Chapter&rdquo; to submit v1.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {[...selected.versions].reverse().map((v) => (
                          <div key={v.versionNumber} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="rounded-md bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">
                                  v{v.versionNumber}
                                </span>
                                <p className="text-sm font-semibold text-slate-900 truncate">{v.originalName}</p>
                                <span className="text-xs text-slate-400">({formatBytes(v.size)})</span>
                              </div>
                              <p className="mt-1 text-xs text-slate-600">{v.notes}</p>
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                Uploaded by {v.uploadedBy} • {formatDateTime(v.uploadedAt)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => downloadProtectedFile(v.storedName, v.originalName)}
                              className="btn-secondary py-1.5 px-3 text-xs"
                            >
                              <Download className="h-3.5 w-3.5" /> Download
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Feedback & Corrections Thread */}
                <div className="card p-6">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
                    <MessageSquare className="h-4 w-4 text-brand-600" />
                    Chapter-Wise Supervisor Comments &amp; Corrections ({selected.comments?.length || 0})
                  </h3>

                  {(selected.comments || []).length === 0 ? (
                    <p className="text-sm text-slate-500 mb-4">No comments or correction requests for this chapter yet.</p>
                  ) : (
                    <div className="space-y-3 mb-4">
                      {selected.comments.map((c) => (
                        <div
                          key={c.id}
                          className={`rounded-xl border p-4 text-sm ${
                            c.authorRole === 'supervisor'
                              ? 'border-emerald-200 bg-emerald-50/60'
                              : 'border-slate-200 bg-slate-50/70'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">{c.authorName}</span>
                              {c.versionNumber && (
                                <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                  v{c.versionNumber}
                                </span>
                              )}
                              {c.action && c.action !== 'Note' && c.action !== 'Comment' && (
                                <StatusBadge status={c.action} />
                              )}
                            </div>
                            <span className="text-xs text-slate-400">{formatDateTime(c.createdAt)}</span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleComment} className="flex gap-2">
                    <input
                      type="text"
                      className="input"
                      placeholder="Reply to supervisor or add a revision note..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                    <button type="submit" className="btn-primary shrink-0">
                      <Send className="h-4 w-4" /> Send
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <Modal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title={`Upload ${selected ? `Chapter ${selected.order}: ${selected.title}` : 'Chapter'}`}
        subtitle="Each upload creates a new version while preserving earlier drafts and feedback."
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <FileUploadField file={file} onChange={setFile} label="Chapter Document *" />
          <div>
            <label className="label">Revision / Version Notes</label>
            <textarea
              rows={3}
              className="input"
              placeholder="Summarize what changed or which supervisor corrections were addressed..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setUploadModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={uploading} className="btn-primary">
              <Upload className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload Version'}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
