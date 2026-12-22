import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Send, Download, MessageSquare } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { api, downloadProtectedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatDateTime } from '../../utils/constants';

export default function SupervisorProjectDetail() {
  const { projectId } = useParams();
  const toast = useToast();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [tab, setTab] = useState('tasks');
  const [loading, setLoading] = useState(true);
  const [taskModal, setTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    weekLabel: '',
    deliverable: '',
    description: '',
    dueDate: '',
    priority: 'Medium',
    assignee: 'All Members'
  });
  const [feedbackDraft, setFeedbackDraft] = useState({});

  const load = async () => {
    try {
      const [pRes, tRes, rRes, cRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks/project/${projectId}`),
        api.get(`/progress/project/${projectId}`),
        api.get(`/chapters/project/${projectId}`)
      ]);
      setProject(pRes.project);
      setTasks(tRes.tasks || []);
      setReports(rRes.reports || []);
      setChapters(cRes.chapters || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [projectId]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/tasks/project/${projectId}`, newTask);
      setTasks((prev) => [...prev, res.task]);
      setTaskModal(false);
      setNewTask({ title: '', weekLabel: '', deliverable: '', description: '', dueDate: '', priority: 'Medium', assignee: 'All Members' });
      toast.success('Task assigned to project.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      toast.success('Task removed.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReportComment = async (reportId) => {
    const text = (feedbackDraft[reportId] || '').trim();
    if (!text) return;
    try {
      const res = await api.post(`/progress/${reportId}/comments`, { text });
      setReports((prev) => prev.map((r) => (r.id === reportId ? res.report : r)));
      setFeedbackDraft((prev) => ({ ...prev, [reportId]: '' }));
      toast.success('Feedback sent to student.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Layout
      title={project?.title || 'Project Details'}
      subtitle={project ? `Students: ${(project.students || []).map((s) => s.name).join(', ')} • Progress: ${project.stats?.progressPercent ?? 0}%` : 'Loading...'}
      actions={
        <>
          <Link to="/supervisor" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <button type="button" onClick={() => setTaskModal(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Assign Task
          </button>
        </>
      }
    >
      {loading ? (
        <div className="card h-64 animate-pulse bg-slate-100/70" />
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { id: 'tasks', label: `Tasks & Milestones (${tasks.length})` },
              { id: 'progress', label: `Weekly Progress (${reports.length})` },
              { id: 'chapters', label: `Chapters (${chapters.filter((c) => c.status === 'Approved').length}/5 Approved)` }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  tab === t.id ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'tasks' && (
            <div className="space-y-3">
              {tasks.length === 0 ? (
                <div className="card p-8 text-center text-sm text-slate-500">No tasks assigned yet.</div>
              ) : (
                tasks.map((task) => (
                  <div key={task.id} className="card p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        {task.weekLabel && (
                          <span className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">{task.weekLabel}</span>
                        )}
                        <h3 className="text-sm font-bold text-slate-900">{task.title}</h3>
                        <StatusBadge status={task.priority} />
                        <StatusBadge status={task.status} />
                      </div>
                      {task.description && <p className="text-xs text-slate-600">{task.description}</p>}
                      <p className="text-xs text-slate-500 mt-1">
                        Due {formatDate(task.dueDate)} • {task.assignee} {task.deliverable ? `• Deliverable: ${task.deliverable}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(task.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete task"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'progress' && (
            <div className="space-y-4">
              {reports.length === 0 ? (
                <div className="card p-8 text-center text-sm text-slate-500">No weekly progress reports submitted yet.</div>
              ) : (
                reports.map((rep) => (
                  <div key={rep.id} className="card p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-brand-600">Week {rep.weekNumber}</span>
                        <h3 className="text-sm font-bold text-slate-900">{rep.title}</h3>
                        <p className="text-xs text-slate-500">{rep.submittedBy} • {formatDateTime(rep.submittedAt)}</p>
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
                    <p className="text-sm text-slate-700">{rep.summary}</p>
                    {rep.blockers && (
                      <p className="text-xs rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-amber-900">
                        <strong>Blockers:</strong> {rep.blockers}
                      </p>
                    )}

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      {(rep.comments || []).map((c) => (
                        <div key={c.id} className="rounded-lg bg-slate-50 p-2.5 text-xs">
                          <strong className="text-slate-800">{c.authorName}:</strong> <span className="text-slate-700">{c.text}</span>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="input py-2 text-xs"
                          placeholder="Provide supervisor feedback on this weekly update..."
                          value={feedbackDraft[rep.id] || ''}
                          onChange={(e) => setFeedbackDraft((prev) => ({ ...prev, [rep.id]: e.target.value }))}
                        />
                        <button type="button" onClick={() => handleReportComment(rep.id)} className="btn-primary py-2 px-3">
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'chapters' && (
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-brand-600" /> Chapter Status Summary
                </h3>
                <Link to="/supervisor/chapters" className="btn-primary py-1.5 text-xs">Open Chapter Reviewer</Link>
              </div>
              <div className="divide-y divide-slate-100">
                {chapters.map((ch) => (
                  <div key={ch.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Chapter {ch.order}: {ch.title}</p>
                      <p className="text-xs text-slate-500">{ch.versions?.length || 0} version(s) uploaded • {ch.comments?.length || 0} comments</p>
                    </div>
                    <StatusBadge status={ch.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <Modal open={taskModal} onClose={() => setTaskModal(false)} title="Assign Task / Milestone">
        <form onSubmit={handleAddTask} className="space-y-4">
          <div>
            <label className="label">Task Title *</label>
            <input required className="input" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Week Label</label>
              <input className="input" placeholder="e.g., Week 7" value={newTask.weekLabel} onChange={(e) => setNewTask({ ...newTask, weekLabel: e.target.value })} />
            </div>
            <div>
              <label className="label">Deadline</label>
              <input type="date" className="input" value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Deliverable</label>
            <input className="input" value={newTask.deliverable} onChange={(e) => setNewTask({ ...newTask, deliverable: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={3} className="input" value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Priority</label>
              <select className="input" value={newTask.priority} onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="label">Assignee</label>
              <input className="input" value={newTask.assignee} onChange={(e) => setNewTask({ ...newTask, assignee: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setTaskModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Assign Task</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
