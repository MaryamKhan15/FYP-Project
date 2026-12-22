import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, Upload, Download, AlertCircle } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import FileUploadField from '../../components/FileUploadField';
import { api, downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/constants';

export default function StudentFinalReport() {
  const toast = useToast();
  const [project, setProject] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const pRes = await api.get('/projects');
        const p = pRes.projects?.[0] || null;
        setProject(p);
        if (p) {
          setNotes(p.finalReport?.notes || '');
          const cRes = await api.get(`/chapters/project/${p.id}`);
          setChapters(cRes.chapters || []);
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
      fd.append('notes', notes);
      if (file) fd.append('attachment', file);
      const res = await api.upload(`/projects/${project.id}/final-report`, fd, 'POST');
      setProject(res.project);
      setFile(null);
      toast.success('Final thesis / project report submitted for supervisor review!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const approvedCount = chapters.filter((c) => c.status === 'Approved').length;

  return (
    <Layout
      title="Final Thesis / Project Report"
      subtitle="Submit your completed thesis document for final supervisor review and sign-off."
    >
      {loading ? (
        <div className="card h-64 animate-pulse bg-slate-100/70" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <Award className="h-5 w-5 text-brand-600" />
                <h2 className="text-base font-bold text-slate-900">Final Submission</h2>
              </div>
              <StatusBadge status={project?.finalReport?.status || 'Not Submitted'} />
            </div>

            {approvedCount < 5 && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  You have <strong>{approvedCount}/5</strong> thesis chapters approved. You can still upload a complete draft here, though supervisors generally expect all 5 chapters to be approved first.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <FileUploadField
                file={file}
                onChange={setFile}
                label="Complete Thesis / Final Report File (PDF / DOCX)"
              />

              {project?.finalReport?.attachment && !file && (
                <button
                  type="button"
                  onClick={() =>
                    downloadProtectedFile(
                      project.finalReport.attachment.storedName,
                      project.finalReport.attachment.originalName
                    )
                  }
                  className="inline-flex items-center gap-2 text-xs font-semibold text-brand-600 hover:underline"
                >
                  <Download className="h-3.5 w-3.5" /> Current uploaded report: {project.finalReport.attachment.originalName}
                </button>
              )}

              <div>
                <label className="label">Submission Notes</label>
                <textarea
                  rows={4}
                  className="input"
                  placeholder="Include any notes for your supervisor regarding formatting, appendices, or source code links..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={submitting} className="btn-primary">
                  <Upload className="h-4 w-4" />
                  {submitting ? 'Submitting...' : 'Submit Final Report'}
                </button>
              </div>
            </form>

            {project?.finalReport?.supervisorComment && (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-800 mb-1">
                  Supervisor Final Decision &amp; Remarks
                </p>
                <p className="text-sm text-slate-700">{project.finalReport.supervisorComment}</p>
                <p className="mt-2 text-[11px] text-slate-500">
                  {project.finalReport.reviewerName} • {formatDateTime(project.finalReport.reviewedAt)}
                </p>
              </div>
            )}
          </div>

          <div className="card p-5 h-fit">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Submission Readiness Checklist</h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-700">
                  {project?.proposal?.status === 'Approved' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Clock className="h-4 w-4 text-amber-500" />
                  )}
                  Proposal Approved
                </span>
                <StatusBadge status={project?.proposal?.status} />
              </div>

              {chapters.map((ch) => (
                <div key={ch.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2 text-slate-700 truncate">
                    {ch.status === 'Approved' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <span className="truncate">Ch {ch.order}: {ch.title}</span>
                  </span>
                  <StatusBadge status={ch.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
