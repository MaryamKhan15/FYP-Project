import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FolderKanban,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Download,
  UserPlus,
  PlusCircle,
  ShieldCheck,
  BarChart3
} from 'lucide-react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { DonutChart, HorizontalBarList, CircularProgress } from '../../components/Charts';
import { api, downloadProtectedCsv } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/constants';

export default function AdminDashboard() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/overview')
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    try {
      await downloadProtectedCsv('/admin/export/projects.csv', 'fyp-records.csv');
      toast.success('Exported FYP records CSV.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const m = data?.metrics || {};
  const adminCount = Math.max(0, (m.totalUsers || 0) - (m.totalStudents || 0) - (m.totalSupervisors || 0));
  const systemPct = m.totalTasks > 0 ? Math.round(((m.completedTasks || 0) / m.totalTasks) * 100) : 0;

  return (
    <Layout
      title="Administrator Overview"
      subtitle="Executive departmental analytics, account management, and FYP record oversight."
      actions={
        <button type="button" onClick={handleExport} className="btn-primary">
          <Download className="h-4 w-4" /> Export CSV
        </button>
      }
    >
      {loading ? (
        <div className="space-y-5">
          <div className="card h-36 animate-pulse bg-purple-100/50" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="card h-28 animate-pulse bg-slate-100/70" />)}
          </div>
        </div>
      ) : (
        <>
          {/* Hero Banner */}
          <div className="animate-fade-up relative overflow-hidden mb-6 rounded-2xl bg-[#1E162B] border border-purple-950/40 p-6 sm:p-7 text-white shadow-card">
            <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#5B21B6]/30 blur-3xl" />
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-200 mb-3">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C4B5FD]" /> Administration
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  Departmental FYP Overview
                </h2>
                <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
                  Monitor active FYP groups, balance supervisor allocations, manage role-based accounts, and export clean records.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link to="/admin/users" className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#1E162B] shadow-sm hover:bg-slate-100 transition">
                    <UserPlus className="h-3.5 w-3.5" /> Manage Users
                  </Link>
                  <Link to="/admin/projects" className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition">
                    <PlusCircle className="h-3.5 w-3.5" /> Assign Projects
                  </Link>
                  <Link to="/admin/reports" className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition">
                    <BarChart3 className="h-3.5 w-3.5" /> Full Records
                  </Link>
                </div>
              </div>

              <div className="flex items-center gap-5 shrink-0 bg-white/5 border border-white/10 rounded-2xl p-4 self-start md:self-center">
                <CircularProgress
                  value={systemPct}
                  size={104}
                  stroke={9}
                  color="#C4B5FD"
                  trackColor="rgba(255,255,255,0.14)"
                  label="Task Rate"
                />
                <div className="space-y-1.5 text-xs">
                  <p className="text-slate-300">Total Users: <strong className="text-white">{m.totalUsers}</strong></p>
                  <p className="text-slate-300">FYP Projects: <strong className="text-white">{m.totalProjects}</strong></p>
                  <p className="text-slate-300">Weekly Logs: <strong className="text-white">{m.weeklyReportsCount}</strong></p>
                  <p className="text-slate-300">Completed: <strong className="text-white">{m.completedProjects}</strong></p>
                </div>
              </div>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total Users" value={m.totalUsers ?? 0} hint={`${m.totalStudents} students • ${m.totalSupervisors} supervisors`} icon={Users} tone="purple" />
            <StatCard label="FYP Projects" value={m.totalProjects ?? 0} hint={`${m.completedProjects} completed`} icon={FolderKanban} tone="blue" />
            <StatCard label="Proposals Approved" value={m.approvedProposals ?? 0} hint={`${m.pendingProposals} awaiting review`} icon={CheckCircle2} tone="emerald" />
            <StatCard label="Chapters Approved" value={`${m.approvedChapters ?? 0}/${m.totalChapters ?? 0}`} hint={`${m.completedTasks}/${m.totalTasks} tasks done`} icon={BookOpen} tone="brand" />
          </div>

          {/* Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card p-6">
              <h2 className="text-base font-bold text-slate-900">User Role Distribution</h2>
              <p className="text-xs text-slate-500 mb-5">Active accounts across all three portals.</p>
              <DonutChart
                centerValue={m.totalUsers ?? 0}
                centerLabel="Users"
                segments={[
                  { label: 'Students', value: m.totalStudents ?? 0, color: '#1d4ed8' },
                  { label: 'Supervisors', value: m.totalSupervisors ?? 0, color: '#0f766e' },
                  { label: 'Administrators', value: adminCount, color: '#5b21b6' }
                ]}
              />
            </div>

            <div className="card p-6">
              <h2 className="text-base font-bold text-slate-900">Departmental Milestone Completion</h2>
              <p className="text-xs text-slate-500 mb-5">System-wide progress ratios across FYP stages.</p>
              <HorizontalBarList
                items={[
                  { label: 'Proposals Approved', value: m.approvedProposals ?? 0, max: Math.max(1, m.totalProjects ?? 1), color: '#0f766e' },
                  { label: 'Project Tasks Completed', value: m.completedTasks ?? 0, max: Math.max(1, m.totalTasks ?? 1), color: '#5b21b6' },
                  { label: 'Thesis Chapters Approved', value: m.approvedChapters ?? 0, max: Math.max(1, m.totalChapters ?? 1), color: '#1d4ed8' },
                  { label: 'Finalized Projects', value: m.completedProjects ?? 0, max: Math.max(1, m.totalProjects ?? 1), color: '#334155' }
                ]}
              />
            </div>
          </div>

          {/* Projects Table */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Active FYP Records</h2>
              <Link to="/admin/projects" className="text-xs font-semibold text-purple-700 hover:underline flex items-center gap-1">
                Manage all projects <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="py-3 pr-4">Project Title</th>
                    <th className="py-3 pr-4">Students</th>
                    <th className="py-3 pr-4">Supervisor</th>
                    <th className="py-3 pr-4">Proposal</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data?.recentProjects || []).map((p) => (
                    <tr key={p.id} className="hover:bg-purple-50/40 transition">
                      <td className="py-3.5 pr-4 font-semibold text-slate-900 max-w-xs truncate">{p.title}</td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(p.studentNames || []).map((n) => (
                            <span key={n} className="rounded-md bg-blue-50 border border-blue-200/70 px-2 py-0.5 text-[11px] font-medium text-blue-800">{n}</span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-medium text-emerald-800">{p.supervisorName}</td>
                      <td className="py-3.5 pr-4"><StatusBadge status={p.proposalStatus} /></td>
                      <td className="py-3.5 pr-4"><StatusBadge status={p.status} /></td>
                      <td className="py-3.5 text-xs text-slate-500 whitespace-nowrap">{formatDate(p.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
