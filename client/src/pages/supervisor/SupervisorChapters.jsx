import React, { useEffect, useState } from 'react';
import { BookOpen, Download, CheckCircle2, RotateCcw, MessageSquare } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { api, downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/constants';

export default function SupervisorChapters() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [chapters, setChapters] = useState([]);
  const [selectedChapterId, setSelectedChapterId] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/projects')
      .then((res) => {
        const list = res.projects || [];
        setProjects(list);
        if (list.length) setSelectedProjectId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedProjectId) return;
    api.get(`/chapters/project/${selectedProjectId}`).then((res) => {
      const list = res.chapters || [];
      setChapters(list);
      if (list.length) setSelectedChapterId(list[0].id);
    });
  }, [selectedProjectId]);

  const selectedChapter = chapters.find((c) => c.id === selectedChapterId) || null;

  const submitReview = async (status) => {
    if (!selectedChapter) return;
    if (!comment.trim() && status === 'Corrections Requested') {
      toast.error('Please enter correction feedback before requesting revisions.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post(`/chapters/${selectedChapter.id}/review`, {
        status,
        comment: comment.trim()
      });
      setChapters((prev) =>
        prev.map((c) => (c.id === selectedChapter.id ? { ...c, ...res.chapter } : c))
      );
      setComment('');
      toast.success(`Chapter marked as "${status || 'Commented'}".`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout
      title="Thesis Chapter Review"
      subtitle="Review student chapters one by one, download revised versions, and record corrections or approvals."
      actions={
        projects.length > 0 && (
          <select
            className="input w-72 py-2"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        )
      }
    >
      {loading ? (
        <div className="card h-64 animate-pulse bg-slate-100/70" />
      ) : projects.length === 0 ? (
        <EmptyState icon={BookOpen} title="No assigned projects" description="Projects assigned to you will appear here for chapter-wise review." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {chapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChapterId(ch.id)}
                className={`w-full text-left card p-4 transition ${
                  ch.id === selectedChapterId
                    ? 'border-brand-500 ring-2 ring-brand-500/20 bg-brand-50/30'
                    : 'hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-400">Chapter {ch.order}</p>
                    <p className="text-sm font-bold text-slate-900">{ch.title}</p>
                  </div>
                  <StatusBadge status={ch.status} />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  {ch.versions?.length || 0} version(s) • {ch.comments?.length || 0} comment(s)
                </p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 space-y-6">
            {selectedChapter && (
              <>
                <div className="card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Chapter {selectedChapter.order}: {selectedChapter.title}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">{selectedChapter.description}</p>
                    </div>
                    <StatusBadge status={selectedChapter.status} />
                  </div>

                  <div className="mt-4 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Submitted Versions</h3>
                    {(selectedChapter.versions || []).length === 0 ? (
                      <p className="text-sm text-slate-500 py-4 text-center rounded-xl border border-dashed border-slate-200">
                        Student has not uploaded this chapter yet.
                      </p>
                    ) : (
                      [...selectedChapter.versions].reverse().map((v) => (
                        <div key={v.versionNumber} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">v{v.versionNumber}</span>
                              <span className="text-sm font-semibold text-slate-900">{v.originalName}</span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">{v.notes}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">{v.uploadedBy} • {formatDateTime(v.uploadedAt)}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => downloadProtectedFile(v.storedName, v.originalName)}
                            className="btn-secondary py-1.5 px-3 text-xs"
                          >
                            <Download className="h-3.5 w-3.5" /> Download
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Supervisor Review Form */}
                  <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
                    <label className="label">Add Chapter Comment / Correction Request</label>
                    <textarea
                      rows={3}
                      className="input"
                      placeholder="Write chapter-specific comments, formatting notes, or required revisions..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        disabled={saving || !comment.trim()}
                        onClick={() => submitReview(null)}
                        className="btn-secondary"
                      >
                        <MessageSquare className="h-4 w-4" /> Post Comment Only
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => submitReview('Corrections Requested')}
                        className="btn-secondary border-orange-300 text-orange-700 hover:bg-orange-50"
                      >
                        <RotateCcw className="h-4 w-4" /> Request Corrections
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => submitReview('Approved')}
                        className="btn-success"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Approve Chapter
                      </button>
                    </div>
                  </div>
                </div>

                {/* History */}
                <div className="card p-6">
                  <h3 className="text-sm font-bold text-slate-900 mb-3">Review Thread ({selectedChapter.comments?.length || 0})</h3>
                  {(selectedChapter.comments || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No comments recorded yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedChapter.comments.map((c) => (
                        <div key={c.id} className={`rounded-xl border p-3.5 text-sm ${c.authorRole === 'supervisor' ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-slate-50'}`}>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2">
                              <strong className="text-slate-900">{c.authorName}</strong>
                              {c.versionNumber && <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px]">v{c.versionNumber}</span>}
                              {c.action && c.action !== 'Comment' && c.action !== 'Note' && <StatusBadge status={c.action} />}
                            </div>
                            <span className="text-xs text-slate-400">{formatDateTime(c.createdAt)}</span>
                          </div>
                          <p className="text-slate-700">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
