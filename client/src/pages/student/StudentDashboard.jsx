import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckSquare,
  BookOpen,
  CalendarClock,
  Sparkles,
  Award,
  UserCheck,
  Mail,
  Phone,
  ArrowRight,
  AlertTriangle,
  Upload,
  Activity,
  Target
} from 'lucide-react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { CircularProgress, DonutChart, HorizontalBarList } from '../../components/Charts';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatDateTime } from '../../utils/constants';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/projects');
        const p = res.projects?.[0] || null;
        setProject(p);
        if (p) {
          const [tRes, cRes, rRes] = await Promise.all([
            api.get(`/tasks/project/${p.id}`),
            api.get(`/chapters/project/${p.id}`),
            api.get(`/progress/project/${p.id}`)
          ]);
          setTasks(tRes.tasks || []);
          setChapters(cRes.chapters || []);
          setReports(rRes.reports || []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <Layout title="Student Dashboard" subtitle="Loading your FYP workspace...">
        <div className="space-y-5">
          <div className="card h-36 animate-pulse bg-blue-100/50" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="card h-28 animate-pulse bg-slate-100/80" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout title="Student Dashboard" subtitle={`Welcome, ${user?.name}`}>
        <EmptyState
          icon={FileText}
          title="No FYP project assigned yet"
          description="Contact your FYP Administrator to link your account to a project record."
        />
      </Layout>
    );
  }

  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const todoTasks = tasks.filter((t) => t.status === 'To Do').length;
  const upcomingTasks = tasks.filter((t) => t.status !== 'Completed').slice(0, 5);
  const correctionsNeeded = chapters.filter((c) => c.status === 'Corrections Requested');

  // Build real combined activity timeline
  const activity = [
    ...(project.proposal?.history || []).map((h) => ({
      title: `Proposal ${h.status}`,
      detail: h.note,
      by: h.by,
      at: h.at,
      color: h.status === 'Approved' ? 'bg-emerald-500' : 'bg-blue-500'
    })),
    ...reports.map((r) => ({
      title: `Week ${r.weekNumber} Progress Submitted`,
      detail: r.title,
      by: r.submittedBy,
      at: r.submittedAt,
      color: 'bg-indigo-500'
    })),
    ...chapters.flatMap((c) =>
      (c.comments || []).map((cm) => ({
        title: `Ch ${c.order} (${c.title}): ${cm.action || 'Feedback'}`,
        detail: cm.text,
        by: cm.authorName,
        at: cm.createdAt,
        color: cm.action === 'Corrections Requested' ? 'bg-orange-500' : 'bg-emerald-500'
      }))
    )
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 5);

  const chapterBars = chapters.map((ch) => ({
    label: `Ch ${ch.order}: ${ch.title}`,
    value: ch.status === 'Approved' ? 100 : ch.status === 'Pending Review' ? 65 : ch.status === 'Corrections Requested' ? 45 : (ch.versions?.length || 0) > 0 ? 30 : 0,
    max: 100,
    color:
      ch.status === 'Approved'
        ? '#0f766e'
        : ch.status === 'Pending Review'
        ? '#1d4ed8'
        : ch.status === 'Corrections Requested'
        ? '#b45309'
        : '#94a3b8'
  }));

  return (
    <Layout
      title={`Welcome back, ${user?.name?.split(' ')[0]}`}
      subtitle={`${project.domain} • Session ${project.session}`}
      actions={
        <Link to="/student/ai-assistant" className="btn-primary">
          <Sparkles className="h-4 w-4" /> AI Assistant
        </Link>
      }
    >
      {/* Hero Banner with Circular Progress Ring & Quick Actions */}
      <div className="animate-fade-up relative overflow-hidden mb-6 rounded-2xl bg-[#0F2137] border border-slate-800/40 p-6 sm:p-7 text-white shadow-card">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#1D4ED8]/25 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-200 mb-3">
              <Target className="h-3.5 w-3.5 text-[#60A5FA]" /> Active Project • {project.status}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug">
              {project.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
              Your centralized workspace for proposals, project milestones, weekly updates, and chapter-wise thesis reviews.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to="/student/progress"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2137] shadow-sm hover:bg-slate-100 transition"
              >
                <CalendarClock className="h-3.5 w-3.5" /> Submit Weekly Update
              </Link>
              <Link
                to="/student/chapters"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition"
              >
                <Upload className="h-3.5 w-3.5" /> Upload Thesis Chapter
              </Link>
              <Link
                to="/student/proposal"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition"
              >
                <FileText className="h-3.5 w-3.5" /> View Proposal
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-5 shrink-0 bg-white/5 border border-white/10 rounded-2xl p-4 self-start md:self-center">
            <CircularProgress
              value={project.stats?.progressPercent ?? 0}
              size={104}
              stroke={9}
              color="#60A5FA"
              trackColor="rgba(255,255,255,0.14)"
              label="Complete"
            />
            <div className="space-y-1.5 text-xs">
              <p className="text-slate-300">Proposal: <strong className="text-white">{project.proposal?.status}</strong></p>
              <p className="text-slate-300">Tasks Done: <strong className="text-white">{completedTasks}/{tasks.length}</strong></p>
              <p className="text-slate-300">Chapters: <strong className="text-white">{project.stats?.approvedChapters}/5 Approved</strong></p>
              <p className="text-slate-300">Weekly Logs: <strong className="text-white">{reports.length}</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* Alert banner if corrections requested */}
      {correctionsNeeded.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-3.5 shadow-sm">
          <div className="flex items-center gap-3 text-sm text-orange-900">
            <AlertTriangle className="h-5 w-5 text-orange-600 shrink-0" />
            <span>
              <strong>Action Needed: {correctionsNeeded.length} thesis chapter(s)</strong> require revisions:{' '}
              {correctionsNeeded.map((c) => c.title).join(', ')}.
            </span>
          </div>
          <Link to="/student/chapters" className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700 transition">
            Upload Revision <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Overall Progress"
          value={`${project.stats?.progressPercent ?? 0}%`}
          hint={`Weighted lifecycle score`}
          icon={Award}
          tone="blue"
        />
        <StatCard
          label="Proposal Status"
          value={project.proposal?.status || 'Draft'}
          hint={project.proposal?.submittedAt ? `Submitted ${formatDate(project.proposal.submittedAt)}` : 'Not submitted yet'}
          icon={FileText}
          tone={project.proposal?.status === 'Approved' ? 'emerald' : 'amber'}
        />
        <StatCard
          label="Tasks Completed"
          value={`${completedTasks}/${tasks.length}`}
          hint={`${inProgressTasks} active • ${todoTasks} remaining`}
          icon={CheckSquare}
          tone="brand"
        />
        <StatCard
          label="Chapters Approved"
          value={`${project.stats?.approvedChapters ?? 0}/5`}
          hint={`${project.stats?.submittedChapters ?? 0} uploaded so far`}
          icon={BookOpen}
          tone="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Task Status Breakdown</h2>
              <p className="text-xs text-slate-500">Live distribution of assigned project milestones.</p>
            </div>
            <Link to="/student/tasks" className="text-xs font-semibold text-blue-600 hover:underline">Manage</Link>
          </div>
          <DonutChart
            centerValue={tasks.length}
            centerLabel="Tasks"
            segments={[
              { label: 'Completed', value: completedTasks, color: '#0f766e' },
              { label: 'In Progress', value: inProgressTasks, color: '#1d4ed8' },
              { label: 'To Do', value: todoTasks, color: '#cbd5e1' }
            ]}
          />
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Thesis Chapter Readiness</h2>
              <p className="text-xs text-slate-500">Progress across all 5 required chapters.</p>
            </div>
            <Link to="/student/chapters" className="text-xs font-semibold text-blue-600 hover:underline">Open Chapters</Link>
          </div>
          <HorizontalBarList items={chapterBars} />
        </div>
      </div>

      {/* Bottom Grid: Upcoming Tasks + Activity Feed + Supervisor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Active &amp; Upcoming Tasks</h2>
            <Link to="/student/tasks" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">All tasks completed!</p>
          ) : (
            <div className="space-y-2.5">
              {upcomingTasks.map((t) => (
                <div key={t.id} className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 hover:border-blue-300 transition">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 line-clamp-1">{t.title}</p>
                    <StatusBadge status={t.priority} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{t.weekLabel ? `${t.weekLabel} • ` : ''}Due {formatDate(t.dueDate)}</span>
                    <StatusBadge status={t.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 card p-5">
          <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-600" /> Recent Activity
          </h2>
          {activity.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No recent updates yet.</p>
          ) : (
            <div className="space-y-4">
              {activity.map((item, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className={`h-2.5 w-2.5 rounded-full mt-1.5 ${item.color}`} />
                    {idx < activity.length - 1 && <span className="w-px flex-1 bg-slate-200 mt-1" />}
                  </div>
                  <div className="min-w-0 pb-2">
                    <p className="text-xs font-bold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{item.detail}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{item.by} • {formatDateTime(item.at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-3 space-y-5">
          <div className="card p-5 border-t-4 border-t-blue-600">
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-blue-600" /> Assigned Supervisor
            </h2>
            {project.supervisor ? (
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-bold shadow">
                    {project.supervisor.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{project.supervisor.name}</p>
                    <p className="text-xs text-slate-500 truncate">{project.supervisor.designation || 'Supervisor'}</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <p className="flex items-center gap-2 truncate"><Mail className="h-3.5 w-3.5 text-blue-500 shrink-0" /> {project.supervisor.email}</p>
                  {project.supervisor.phone && (
                    <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-blue-500 shrink-0" /> {project.supervisor.phone}</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Not assigned yet.</p>
            )}

            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400 mb-2">Project Group</p>
              <div className="space-y-2">
                {(project.students || []).map((s) => (
                  <div key={s.id} className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                      {s.name.charAt(0)}
                    </span>
                    <span className="text-xs font-medium text-slate-700 truncate">{s.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <Link
            to="/student/ai-assistant"
            className="block rounded-2xl bg-[#0F2137] border border-slate-800/40 p-5 text-white shadow-card hover:bg-[#152c49] transition"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
              <Sparkles className="h-4 w-4 text-[#60A5FA]" /> Smart Assistant
            </div>
            <p className="mt-2 text-sm font-bold">Refine your proposal wording in seconds</p>
            <p className="mt-1 text-xs text-slate-300">Generate academic phrasing suggestions or an initial task plan.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#93C5FD]">
              Launch AI Module <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
