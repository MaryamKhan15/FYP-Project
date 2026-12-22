import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, Send, Download, Sparkles, History, MessageSquare } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import FileUploadField from '../../components/FileUploadField';
import { api, downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/constants';

export default function StudentProposal() {
  const toast = useToast();
  const [project, setProject] = useState(null);
  const [supervisors, setSupervisors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({
    title: '',
    domain: '',
    abstract: '',
    problemStatement: '',
    objectivesText: '',
    methodology: '',
    technologies: '',
    supervisorId: ''
  });

  const load = async () => {
    try {
      const [pRes, sRes] = await Promise.all([api.get('/projects'), api.get('/auth/supervisors')]);
      const p = pRes.projects?.[0] || null;
      setProject(p);
      setSupervisors(sRes.supervisors || []);
      if (p) {
        setForm({
          title: p.proposal?.title || p.title || '',
          domain: p.domain || '',
          abstract: p.proposal?.abstract || '',
          problemStatement: p.proposal?.problemStatement || '',
          objectivesText: (p.proposal?.objectives || []).join('\n'),
          methodology: p.proposal?.methodology || '',
          technologies: p.proposal?.technologies || '',
          supervisorId: p.supervisorId || ''
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (submitAction) => {
    if (!project) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('domain', form.domain);
      fd.append('abstract', form.abstract);
      fd.append('problemStatement', form.problemStatement);
      fd.append(
        'objectives',
        JSON.stringify(
          form.objectivesText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      fd.append('methodology', form.methodology);
      fd.append('technologies', form.technologies);
      fd.append('supervisorId', form.supervisorId);
      fd.append('submitAction', submitAction);
      if (file) fd.append('attachment', file);

      const res = await api.upload(`/projects/${project.id}/proposal`, fd, 'PUT');
      setProject(res.project);
      setFile(null);
      toast.success(
        submitAction === 'submit'
          ? 'Proposal submitted for supervisor review!'
          : 'Proposal draft saved.'
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout title="My Proposal">
        <div className="card h-64 animate-pulse bg-slate-100/70" />
      </Layout>
    );
  }

  return (
    <Layout
      title="FYP Proposal"
      subtitle="Draft, refine with AI assistance, and submit your proposal for supervisor review."
      actions={
        <Link to="/student/ai-assistant" className="btn-secondary">
          <Sparkles className="h-4 w-4 text-brand-600" /> Improve Wording with AI
        </Link>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Proposal Details</h2>
              <p className="text-xs text-slate-500">Complete all required sections before submitting.</p>
            </div>
            <StatusBadge status={project?.proposal?.status || 'Draft'} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Project Title *</label>
              <input
                type="text"
                className="input"
                placeholder="Enter your Final Year Project title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div>
              <label className="label">Domain / Category</label>
              <input
                type="text"
                className="input"
                placeholder="e.g., Web Engineering & EdTech"
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
              />
            </div>

            <div>
              <label className="label">Supervisor</label>
              <select
                className="input"
                value={form.supervisorId}
                onChange={(e) => setForm({ ...form, supervisorId: e.target.value })}
              >
                <option value="">Select Supervisor</option>
                {supervisors.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Abstract / Introduction *</label>
            <textarea
              rows={4}
              className="input"
              placeholder="Summarize your project idea, target users, and expected outcome..."
              value={form.abstract}
              onChange={(e) => setForm({ ...form, abstract: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Problem Statement</label>
            <textarea
              rows={3}
              className="input"
              placeholder="Describe the real-world problem your project addresses..."
              value={form.problemStatement}
              onChange={(e) => setForm({ ...form, problemStatement: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Objectives (one per line)</label>
            <textarea
              rows={4}
              className="input"
              placeholder="Develop a web-based platform...&#10;Provide role-based dashboards..."
              value={form.objectivesText}
              onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Methodology</label>
            <textarea
              rows={3}
              className="input"
              placeholder="Outline your development process and system architecture..."
              value={form.methodology}
              onChange={(e) => setForm({ ...form, methodology: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Technologies &amp; Tools</label>
            <input
              type="text"
              className="input"
              placeholder="React.js, Tailwind CSS, Node.js, Express.js, Firebase..."
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
            />
          </div>

          <FileUploadField
            file={file}
            onChange={setFile}
            label="Proposal Document (PDF / DOCX / TXT)"
          />

          {project?.proposal?.attachment && !file && (
            <button
              type="button"
              onClick={() =>
                downloadProtectedFile(
                  project.proposal.attachment.storedName,
                  project.proposal.attachment.originalName
                )
              }
              className="inline-flex items-center gap-2 text-xs font-semibold text-brand-600 hover:underline"
            >
              <Download className="h-3.5 w-3.5" /> Download current attachment:{' '}
              {project.proposal.attachment.originalName}
            </button>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="btn-secondary"
            >
              <Save className="h-4 w-4" /> Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('submit')}
              className="btn-primary"
            >
              <Send className="h-4 w-4" />
              {saving ? 'Submitting...' : project?.proposal?.status === 'Revision Requested' ? 'Resubmit Proposal' : 'Submit for Review'}
            </button>
          </div>
        </div>

        {/* Review status & history */}
        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
              <MessageSquare className="h-4 w-4 text-brand-600" /> Supervisor Feedback
            </h3>
            {project?.proposal?.supervisorComment ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-slate-800">{project.proposal.reviewerName || 'Supervisor'}</span>
                  <StatusBadge status={project.proposal.status} />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{project.proposal.supervisorComment}</p>
                <p className="mt-2 text-[11px] text-slate-400">{formatDateTime(project.proposal.reviewedAt)}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No supervisor feedback recorded yet.</p>
            )}
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
              <History className="h-4 w-4 text-brand-600" /> Review History
            </h3>
            {(project?.proposal?.history || []).length === 0 ? (
              <p className="text-xs text-slate-500">Submission history will appear here once you submit your proposal.</p>
            ) : (
              <div className="space-y-3">
                {[...project.proposal.history].reverse().map((h, i) => (
                  <div key={i} className="relative pl-4 border-l-2 border-brand-200">
                    <StatusBadge status={h.status} />
                    <p className="mt-1 text-xs text-slate-700">{h.note}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {h.by} • {formatDateTime(h.at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
