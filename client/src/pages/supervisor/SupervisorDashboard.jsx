import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ClipboardCheck,
  BookOpen,
  Award,
  ArrowRight,
  FolderKanban,
  CheckCircle2,
  Clock,
  FileCheck2
} from 'lucide-react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { CircularProgress, VerticalBarChart, DonutChart } from '../../components/Charts';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/constants';

export default function SupervisorDashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/projects')
      .then((res) => setProjects(res.projects || []))
      .finally(() => setLoading(false));
  }, []);

  const pendingProposals = projects.filter((p) => p.proposal?.status === 'Pending Review').length;
  const approvedProposals = projects.filter((p) => p.proposal?.status === 'Approved').length;
  const revisionProposals = projects.filter((p) => p.proposal?.status === 'Revision Requested').length;
  const pendingChapters = projects.reduce((sum, p) => sum + (p.stats?.pendingChapters || 0), 0);
  const approvedChapters = projects.reduce((sum, p) => sum + (p.stats?.approvedChapters || 0), 0);
  const pendingFinalReports = projects.filter((p) => p.finalReport?.status === 'Pending Review').length;
  const totalPending = pendingProposals + pendingChapters + pendingFinalReports;

  const progressBars = projects.map((p) => ({
    label: p.title.split(' ').slice(0, 2).join(' '),
    fullLabel: p.title,
    value: p.stats?.progressPercent ?? 0,
    display: `${p.stats?.progressPercent ?? 0}%`,
    gradient: 'linear-gradient(180deg, #0f766e 0%, #134e4a 100%)'
  }));

  return (
    <Layout
      title={`Welcome, ${user?.name}`}
      subtitle="Academic supervision command center — proposals, chapters, milestones, and final approvals."
      actions={
        <Link to="/supervisor/proposals" className="btn-primary">
          <ClipboardCheck className="h-4 w-4" /> Review Queue ({totalPending})
        </Link>
      }
    >
      {/* Hero Banner */}
      <div className="animate-fade-up relative overflow-hidden mb-6 rounded-2xl bg-[#102926] border border-teal-950/40 p-6 sm:p-7 text-white shadow-card">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#0F766E]/30 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-200 mb-3">
              <FileCheck2 className="h-3.5 w-3.5 text-[#5EEAD4]" /> Review Overview
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Guide Projects &amp; Review Thesis Revisions
            </h2>
            <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
              Monitor assigned FYP groups, evaluate proposals, inspect chapter-wise uploads, and provide structured feedback.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to="/supervisor/proposals" className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#102926] shadow-sm hover:bg-slate-100 transition">
                <ClipboardCheck className="h-3.5 w-3.5" /> Review Proposals ({pendingProposals})
              </Link>
              <Link to="/supervisor/chapters" className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition">
                <BookOpen className="h-3.5 w-3.5" /> Thesis Chapters ({pendingChapters})
              </Link>
              <Link to="/supervisor/final-reports" className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition">
                <Award className="h-3.5 w-3.5" /> Final Reports ({pendingFinalReports})
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-5 shrink-0 bg-white/5 border border-white/10 rounded-2xl p-4 self-start md:self-center">
            <CircularProgress
              value={projects.length ? Math.round((approvedProposals / projects.length) * 100) : 0}
              size={104}
              stroke={9}
              color="#5EEAD4"
              trackColor="rgba(255,255,255,0.14)"
              label="Approved"
            />
            <div className="space-y-1.5 text-xs">
              <p className="text-slate-300">Active Groups: <strong className="text-white">{projects.length}</strong></p>
              <p className="text-slate-300">Proposals Pending: <strong className="text-white">{pendingProposals}</strong></p>
              <p className="text-slate-300">Chapters Approved: <strong className="text-white">{approvedChapters}</strong></p>
              <p className="text-slate-300">Queue Total: <strong className="text-white">{totalPending}</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Assigned Projects" value={projects.length} icon={Users} tone="emerald" hint="Active supervised groups" />
        <StatCard label="Pending Proposals" value={pendingProposals} icon={ClipboardCheck} tone="amber" hint="Awaiting your decision" />
        <StatCard label="Chapters to Review" value={pendingChapters} icon={BookOpen} tone="blue" hint="Uploaded revisions waiting" />
        <StatCard label="Final Reports Pending" value={pendingFinalReports} icon={Award} tone="purple" hint="Ready for final review" />
      </div>

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900">Proposal Review Status</h2>
          <p className="text-xs text-slate-500 mb-5">Overview across all assigned FYP groups.</p>
          <DonutChart
            centerValue={projects.length}
            centerLabel="Groups"
            segments={[
              { label: 'Approved', value: approvedProposals, color: '#0f766e' },
              { label: 'Pending Review', value: pendingProposals, color: '#b45309' },
              { label: 'Revision Requested', value: revisionProposals, color: '#64748b' }
            ]}
          />
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900">Group Progress Comparison</h2>
          <p className="text-xs text-slate-500 mb-2">Overall completion percentage per supervised project.</p>
          <VerticalBarChart bars={progressBars} emptyText="No assigned projects yet." />
        </div>
      </div>

      {/* Action Shortcuts Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Link to="/supervisor/proposals" className="card p-4 border-l-4 border-l-amber-500 hover:shadow-card transition flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase text-amber-700">Proposal Queue</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{pendingProposals} awaiting review</p>
          </div>
          <Clock className="h-6 w-6 text-amber-500 shrink-0" />
        </Link>
        <Link to="/supervisor/chapters" className="card p-4 border-l-4 border-l-emerald-500 hover:shadow-card transition flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase text-emerald-700">Thesis Chapters</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{approvedChapters} approved so far</p>
          </div>
          <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0" />
        </Link>
        <Link to="/supervisor/final-reports" className="card p-4 border-l-4 border-l-teal-500 hover:shadow-card transition flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase text-teal-700">Final Sign-off</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{pendingFinalReports} report(s) pending</p>
          </div>
          <Award className="h-6 w-6 text-teal-500 shrink-0" />
        </Link>
      </div>

      {/* Assigned Projects */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4">Assigned Student Projects</h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => <div key={i} className="h-24 rounded-xl bg-slate-100 animate-pulse" />)}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No assigned projects"
            description="Once the administrator assigns student FYP groups to you, they will appear here."
          />
        ) : (
          <div className="space-y-4">
            {projects.map((p) => (
              <div key={p.id} className="rounded-2xl border border-slate-200/80 bg-emerald-50/20 p-5 hover:border-emerald-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-start gap-4 min-w-0 flex-1">
                  <CircularProgress
                    value={p.stats?.progressPercent ?? 0}
                    size={70}
                    stroke={7}
                    color="#059669"
                    trackColor="#d1fae5"
                    textColor="text-emerald-900"
                    label=""
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-base font-bold text-slate-900">{p.title}</h3>
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="text-xs text-slate-500">
                      Students: <strong className="text-slate-700">{(p.students || []).map((s) => s.name).join(', ') || 'Unassigned'}</strong> • Updated {formatDate(p.updatedAt)}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span>Proposal: <StatusBadge status={p.proposal?.status} /></span>
                      <span>Tasks: <strong>{p.stats?.completedTasks}/{p.stats?.totalTasks}</strong></span>
                      <span>Chapters: <strong>{p.stats?.approvedChapters}/5</strong></span>
                      <span>Weekly Logs: <strong>{p.stats?.weeklyReportsCount}</strong></span>
                    </div>
                  </div>
                </div>
                <Link to={`/supervisor/projects/${p.id}`} className="btn-primary shrink-0">
                  Manage Project <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
