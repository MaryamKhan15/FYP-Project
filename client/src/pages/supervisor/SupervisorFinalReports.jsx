import React, { useEffect, useState } from 'react';
import { Award, Download, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { api, downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/constants';

export default function SupervisorFinalReports() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/projects')
      .then((res) => {
        const list = res.projects || [];
        setProjects(list);
        const init = {};
        list.forEach((p) => { init[p.id] = p.finalReport?.supervisorComment || ''; });
        setComments(init);
      })
      .finally(() => setLoading(false));
  }, []);

  const reviewFinal = async (projectId, status) => {
    try {
      const res = await api.post(`/projects/${projectId}/final-report/review`, {
        status,
        comment: comments[projectId] || ''
      });
      setProjects((prev) => prev.map((p) => (p.id === projectId ? res.project : p)));
      toast.success(`Final report marked as "${status}".`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Layout
      title="Final Thesis / Project Reports"
      subtitle="Inspect completed thesis reports and record final supervisor approval status."
    >
      {loading ? (
        <div className="card h-64 animate-pulse bg-slate-100/70" />
      ) : projects.length === 0 ? (
        <EmptyState icon={Award} title="No final reports available" description="Assigned projects will appear here." />
      ) : (
        <div className="space-y-5">
          {projects.map((p) => (
            <div key={p.id} className="card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{p.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Students: {(p.students || []).map((s) => s.name).join(', ')} • Chapters Approved: {p.stats?.approvedChapters}/5
                  </p>
                </div>
                <StatusBadge status={p.finalReport?.status || 'Not Submitted'} />
              </div>

              {p.finalReport?.attachment ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{p.finalReport.attachment.originalName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Submitted {formatDateTime(p.finalReport.submittedAt)} {p.finalReport.notes ? `• "${p.finalReport.notes}"` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadProtectedFile(p.finalReport.attachment.storedName, p.finalReport.attachment.originalName)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" /> Download Report
                  </button>
                </div>
              ) : (
                <p className="text-sm text-slate-500">Student has not submitted the final thesis report yet.</p>
              )}

              <div className="space-y-3 pt-2">
                <label className="label">Final Review Remarks</label>
                <textarea
                  rows={2}
                  className="input"
                  placeholder="Enter final evaluation remarks or required formatting corrections..."
                  value={comments[p.id] || ''}
                  onChange={(e) => setComments((prev) => ({ ...prev, [p.id]: e.target.value }))}
                />
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={() => reviewFinal(p.id, 'Rejected')} className="btn-danger">
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewFinal(p.id, 'Corrections Requested')}
                    className="btn-secondary border-orange-300 text-orange-700 hover:bg-orange-50"
                  >
                    <RotateCcw className="h-4 w-4" /> Corrections Requested
                  </button>
                  <button type="button" onClick={() => reviewFinal(p.id, 'Approved')} className="btn-success">
                    <CheckCircle2 className="h-4 w-4" /> Approve Final Report
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
