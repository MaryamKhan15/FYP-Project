import React, { useEffect, useState } from 'react';
import { Plus, Trash2, FolderKanban } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminProjects() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    domain: 'Web Engineering',
    session: '2025-2026',
    supervisorId: '',
    studentIds: []
  });

  const load = async () => {
    try {
      const [pRes, uRes] = await Promise.all([api.get('/projects'), api.get('/admin/users')]);
      setProjects(pRes.projects || []);
      setUsers(uRes.users || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const supervisors = users.filter((u) => u.role === 'supervisor');
  const students = users.filter((u) => u.role === 'student');

  const handleAssignSupervisor = async (projectId, supervisorId) => {
    try {
      await api.patch(`/admin/projects/${projectId}`, { supervisorId });
      await load();
      toast.success('Supervisor assignment updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/projects', form);
      setModalOpen(false);
      setForm({ title: '', domain: 'Web Engineering', session: '2025-2026', supervisorId: '', studentIds: [] });
      await load();
      toast.success('Project record created.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete project "${p.title}" and all its records?`)) return;
    try {
      await api.delete(`/admin/projects/${p.id}`);
      setProjects((prev) => prev.filter((x) => x.id !== p.id));
      toast.success('Project deleted.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleStudentInForm = (id) => {
    setForm((prev) => ({
      ...prev,
      studentIds: prev.studentIds.includes(id)
        ? prev.studentIds.filter((s) => s !== id)
        : [...prev.studentIds, id]
    }));
  };

  return (
    <Layout
      title="FYP Projects & Assignments"
      subtitle="Maintain project records and assign supervisors to student FYP groups."
      actions={
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> New Project Record
        </button>
      }
    >
      {loading ? (
        <div className="card h-64 animate-pulse bg-slate-100/70" />
      ) : projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects found" description="Create your first FYP project record." />
      ) : (
        <div className="space-y-4">
          {projects.map((p) => (
            <div key={p.id} className="card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="text-base font-bold text-slate-900">{p.title}</h3>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-xs text-slate-500">
                  {p.domain} • Session {p.session} • Students: <strong className="text-slate-700">{(p.students || []).map((s) => s.name).join(', ') || 'None'}</strong>
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span>Proposal: <StatusBadge status={p.proposal?.status} /></span>
                  <span>Progress: <strong>{p.stats?.progressPercent ?? 0}%</strong></span>
                  <span>Chapters Approved: <strong>{p.stats?.approvedChapters}/5</strong></span>
                  <span>Final Report: <StatusBadge status={p.finalReport?.status || 'Not Submitted'} /></span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-400 block mb-1">Assigned Supervisor</label>
                  <select
                    className="input py-1.5 text-xs w-52"
                    value={p.supervisorId || ''}
                    onChange={(e) => handleAssignSupervisor(p.id, e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {supervisors.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  className="mt-4 rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete project"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create FYP Project Record">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Project Title *</label>
            <input required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Domain</label>
              <input className="input" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} />
            </div>
            <div>
              <label className="label">Session</label>
              <input className="input" value={form.session} onChange={(e) => setForm({ ...form, session: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Assign Supervisor</label>
            <select className="input" value={form.supervisorId} onChange={(e) => setForm({ ...form, supervisorId: e.target.value })}>
              <option value="">Select later</option>
              {supervisors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Assign Students</label>
            <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 p-2.5 space-y-1.5">
              {students.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.studentIds.includes(s.id)}
                    onChange={() => toggleStudentInForm(s.id)}
                    className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span>{s.name} <span className="text-xs text-slate-400">({s.regNo || s.email})</span></span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Project</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
