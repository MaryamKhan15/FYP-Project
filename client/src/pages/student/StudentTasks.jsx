import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Plus, Sparkles, Calendar, User } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/constants';

export default function StudentTasks() {
  const toast = useToast();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    weekLabel: '',
    deliverable: '',
    description: '',
    dueDate: '',
    priority: 'Medium',
    assignee: 'All Members'
  });

  const load = async () => {
    try {
      const pRes = await api.get('/projects');
      const p = pRes.projects?.[0] || null;
      setProject(p);
      if (p) {
        const tRes = await api.get(`/tasks/project/${p.id}`);
        setTasks(tRes.tasks || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (taskId, status) => {
    try {
      const res = await api.patch(`/tasks/${taskId}`, { status });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.task : t)));
      toast.success(`Task marked as "${status}".`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!project) return;
    try {
      const res = await api.post(`/tasks/project/${project.id}`, newTask);
      setTasks((prev) => [...prev, res.task]);
      setModalOpen(false);
      setNewTask({ title: '', weekLabel: '', deliverable: '', description: '', dueDate: '', priority: 'Medium', assignee: 'All Members' });
      toast.success('Task added to your project.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = filter === 'All' ? tasks : tasks.filter((t) => t.status === filter);
  const doneCount = tasks.filter((t) => t.status === 'Completed').length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <Layout
      title="Tasks & Milestones"
      subtitle="Track deliverables, deadlines, and progress across your project."
      actions={
        <>
          <Link to="/student/ai-assistant" className="btn-secondary">
            <Sparkles className="h-4 w-4 text-brand-600" /> AI Plan Generator
          </Link>
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Task
          </button>
        </>
      }
    >
      {/* Progress summary */}
      <div className="card p-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div>
            <p className="text-sm font-bold text-slate-900">Milestone Completion</p>
            <p className="text-xs text-slate-500">{doneCount} of {tasks.length} tasks completed</p>
          </div>
          <div className="flex items-center gap-2">
            {['All', 'To Do', 'In Progress', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filter === st ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full bg-brand-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="card h-24 animate-pulse bg-slate-100/70" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description="Add tasks manually or generate a 10-week roadmap with the AI Assistant."
          action={
            <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> Add First Task
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((task) => (
            <div key={task.id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  {task.weekLabel && (
                    <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                      {task.weekLabel}
                    </span>
                  )}
                  <h3 className="text-sm font-bold text-slate-900">{task.title}</h3>
                  <StatusBadge status={task.priority} />
                  {task.source === 'AI Suggested' && (
                    <span className="rounded-full bg-purple-50 border border-purple-200 px-2 py-0.5 text-[10px] font-semibold text-purple-700">
                      AI Planned
                    </span>
                  )}
                </div>
                {task.description && <p className="text-xs text-slate-600 mb-2">{task.description}</p>}
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  {task.deliverable && <span>Deliverable: <strong className="text-slate-700">{task.deliverable}</strong></span>}
                  <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Due {formatDate(task.dueDate)}</span>
                  <span className="inline-flex items-center gap-1"><User className="h-3.5 w-3.5" /> {task.assignee}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  className="input py-2 text-xs font-semibold w-36"
                  value={task.status}
                  onChange={(e) => updateStatus(task.id, e.target.value)}
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Project Task / Milestone">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Task Title *</label>
            <input required className="input" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Week Label</label>
              <input className="input" placeholder="e.g., Week 6" value={newTask.weekLabel} onChange={(e) => setNewTask({ ...newTask, weekLabel: e.target.value })} />
            </div>
            <div>
              <label className="label">Due Date</label>
              <input type="date" className="input" value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Expected Deliverable</label>
            <input className="input" placeholder="e.g., Database schema diagram" value={newTask.deliverable} onChange={(e) => setNewTask({ ...newTask, deliverable: e.target.value })} />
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
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Task</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
