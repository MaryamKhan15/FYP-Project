import React, { useEffect, useState } from 'react';
import { ClipboardCheck, CheckCircle2, XCircle, RotateCcw, Download } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { api, downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/constants';

export default function SupervisorProposals() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState({});
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    api.get('/projects')
      .then((res) => {
        const list = res.projects || [];
        setProjects(list);
        const init = {};
        list.forEach((p) => {
          init[p.id] = p.proposal?.supervisorComment || '';
        });
        setComments(init);
      })
      .finally(() => setLoading(false));
  }, []);

  const submitReview = async (projectId, decision) => {
    setBusyId(projectId);
    try {
      const res = await api.post(`/projects/${projectId}/proposal/review`, {
        decision,
        comment: comments[projectId] || ''
      });
      setProjects((prev) => prev.map((p) => (p.id === projectId ? res.project : p)));
      toast.success(`Proposal marked as "${decision}".`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Layout
      title="Proposal Reviews"
      subtitle="Evaluate submitted FYP proposals and approve, request revisions, or reject with comments."
    >
      {loading ? (
        <div className="card h-64 animate-pulse bg-slate-100/70" />
      ) : projects.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No proposals assigned" description="Assigned student proposals will appear here." />
      ) : (
        <div className="space-y-6">
          {projects.map((p) => (
            <div key={p.id} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{p.proposal?.title || p.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {(p.students || []).map((s) => s.name).join(', ')} • Domain: {p.domain} • Submitted {formatDateTime(p.proposal?.submittedAt)}
                  </p>
                </div>
                <StatusBadge status={p.proposal?.status || 'Draft'} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 text-sm">
                <div className="md:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Abstract</p>
                  <p className="text-slate-700 leading-relaxed">{p.proposal?.abstract || 'No abstract submitted.'}</p>
                </div>
                {p.proposal?.problemStatement && (
                  <div className="md:col-span-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Problem Statement</p>
                    <p className="text-slate-700 leading-relaxed">{p.proposal.problemStatement}</p>
                  </div>
                )}
                {(p.proposal?.objectives || []).length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Objectives</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {p.proposal.objectives.map((o, idx) => <li key={idx}>{o}</li>)}
                    </ul>
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Methodology &amp; Stack</p>
                  <p className="text-slate-700 mb-2">{p.proposal?.methodology || '—'}</p>
                  {p.proposal?.technologies && (
                    <p className="text-xs text-slate-500"><strong>Technologies:</strong> {p.proposal.technologies}</p>
                  )}
                </div>
              </div>

              {p.proposal?.attachment && (
                <button
                  type="button"
                  onClick={() => downloadProtectedFile(p.proposal.attachment.storedName, p.proposal.attachment.originalName)}
                  className="btn-secondary py-1.5 px-3 text-xs mb-4"
                >
                  <Download className="h-3.5 w-3.5" /> Download Proposal File ({p.proposal.attachment.originalName})
                </button>
              )}

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <label className="label">Supervisor Review Comments</label>
                <textarea
                  rows={3}
                  className="input"
                  placeholder="Write feedback, required revisions, or approval remarks..."
                  value={comments[p.id] || ''}
                  onChange={(e) => setComments((prev) => ({ ...prev, [p.id]: e.target.value }))}
                />
                <div className="flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => submitReview(p.id, 'Rejected')}
                    className="btn-danger"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => submitReview(p.id, 'Revision Requested')}
                    className="btn-secondary border-orange-300 text-orange-700 hover:bg-orange-50"
                  >
                    <RotateCcw className="h-4 w-4" /> Request Revisions
                  </button>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => submitReview(p.id, 'Approved')}
                    className="btn-success"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve Proposal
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
