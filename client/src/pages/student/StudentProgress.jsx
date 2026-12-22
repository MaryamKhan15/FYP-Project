import React, { useEffect, useState } from 'react';
import { CalendarClock, Plus, Download, MessageSquare, Send } from 'lucide-react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import FileUploadField from '../../components/FileUploadField';
import { api, downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/constants';

export default function StudentProgress() {
  const toast = useToast();
  const [project, setProject] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [file, setFile] = useState(null);
  const [replyText, setReplyText] = useState({});
  const [form, setForm] = useState({
    weekNumber: '',
    title: '',
    summary: '',
    accomplishments: '',
    nextSteps: '',
    blockers: ''
  });

  useEffect(() => {
    async function load() {
      try {
        const pRes = await api.get('/projects');
        const p = pRes.projects?.[0] || null;
        setProject(p);
        if (p) {
          const rRes = await api.get(`/progress/project/${p.id}`);
          setReports(rRes.reports || []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!project) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('attachment', file);

      const res = await api.upload(`/progress/project/${project.id}`, fd, 'POST');
      setReports((prev) => [res.report, ...prev].sort((a, b) => b.weekNumber - a.weekNumber));
      setModalOpen(false);
      setFile(null);
      setForm({ weekNumber: '', title: '', summary: '', accomplishments: '', nextSteps: '', blockers: '' });
      toast.success('Weekly progress update submitted!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (reportId) => {
    const text = (replyText[reportId] || '').trim();
    if (!text) return;
    try {
      const res = await api.post(`/progress/${reportId}/comments`, { text });
      setReports((prev) => prev.map((r) => (r.id === reportId ? res.report : r)));
      setReplyText((prev) => ({ ...prev, [reportId]: '' }));
      toast.success('Reply added.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Layout
      title="Weekly Progress Updates"
      subtitle="Submit weekly logs with attachments and review supervisor feedback."
      actions={
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Submit Weekly Update
        </button>
      }
    >
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => <div key={i} className="card h-40 animate-pulse bg-slate-100/70" />)}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No weekly updates yet"
          description="Keep your supervisor informed by submitting your first weekly progress report."
          action={<button type="button" onClick={() => setModalOpen(true)} className="btn-primary">Submit Update</button>}
        />
      ) : (
        <div className="space-y-5">
          {reports.map((rep) => (
            <div key={rep.id} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 mb-1.5">
                    Week {rep.weekNumber}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{rep.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Submitted by {rep.submittedBy} • {formatDateTime(rep.submittedAt)}
                  </p>
                </div>
                {rep.attachment && (
                  <button
                    type="button"
                    onClick={() => downloadProtectedFile(rep.attachment.storedName, rep.attachment.originalName)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" /> {rep.attachment.originalName}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 text-sm">
                <div className="md:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Summary</p>
                  <p className="text-slate-700 leading-relaxed">{rep.summary}</p>
                </div>
                {rep.accomplishments && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 mb-1">Accomplishments</p>
                    <p className="text-slate-700">{rep.accomplishments}</p>
                  </div>
                )}
                {rep.nextSteps && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 mb-1">Next Steps</p>
                    <p className="text-slate-700">{rep.nextSteps}</p>
                  </div>
                )}
                {rep.blockers && (
                  <div className="md:col-span-2 rounded-xl bg-amber-50 border border-amber-200/70 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 mb-0.5">Challenges / Blockers</p>
                    <p className="text-xs text-amber-900">{rep.blockers}</p>
                  </div>
                )}
              </div>

              {/* Comments thread */}
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mb-3">
                  <MessageSquare className="h-3.5 w-3.5" /> Feedback Thread ({rep.comments?.length || 0})
                </p>
                <div className="space-y-2.5 mb-3">
                  {(rep.comments || []).map((c) => (
                    <div
                      key={c.id}
                      className={`rounded-xl p-3 text-xs ${
                        c.authorRole === 'supervisor'
                          ? 'bg-emerald-50 border border-emerald-200/80'
                          : 'bg-slate-50 border border-slate-200/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-slate-900">
                          {c.authorName} <span className="capitalize font-medium text-slate-500">({c.authorRole})</span>
                        </span>
                        <span className="text-slate-400">{formatDateTime(c.createdAt)}</span>
                      </div>
                      <p className="text-slate-700">{c.text}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="input py-2 text-xs"
                    placeholder="Add a follow-up note..."
                    value={replyText[rep.id] || ''}
                    onChange={(e) => setReplyText((prev) => ({ ...prev, [rep.id]: e.target.value }))}
                  />
                  <button type="button" onClick={() => handleReply(rep.id)} className="btn-secondary py-2 px-3">
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Submit Weekly Progress Update">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Week #</label>
              <input
                type="number"
                min={1}
                className="input"
                placeholder="Auto"
                value={form.weekNumber}
                onChange={(e) => setForm({ ...form, weekNumber: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Update Title *</label>
              <input
                required
                className="input"
                placeholder="e.g., Completed Authentication Integration"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">Progress Summary *</label>
            <textarea required rows={3} className="input" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </div>
          <div>
            <label className="label">Key Accomplishments</label>
            <textarea rows={2} className="input" value={form.accomplishments} onChange={(e) => setForm({ ...form, accomplishments: e.target.value })} />
          </div>
          <div>
            <label className="label">Planned Next Steps</label>
            <textarea rows={2} className="input" value={form.nextSteps} onChange={(e) => setForm({ ...form, nextSteps: e.target.value })} />
          </div>
          <div>
            <label className="label">Blockers / Questions for Supervisor</label>
            <textarea rows={2} className="input" value={form.blockers} onChange={(e) => setForm({ ...form, blockers: e.target.value })} />
          </div>
          <FileUploadField file={file} onChange={setFile} label="Supporting Document (Optional)" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
