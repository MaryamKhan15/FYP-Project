import React, { useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import { api, downloadProtectedCsv } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminReports() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/projects')
      .then((res) => setProjects(res.projects || []))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    try {
      await downloadProtectedCsv('/admin/export/projects.csv', 'fyp-records.csv');
      toast.success('Downloaded FYP records CSV report.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = projects.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const names = (p.students || []).map((s) => s.name.toLowerCase()).join(' ');
    const sup = (p.supervisor?.name || '').toLowerCase();
    return p.title.toLowerCase().includes(q) || names.includes(q) || sup.includes(q);
  });

  return (
    <Layout
      title="FYP Records & Export"
      subtitle="Consolidated departmental summary of proposals, milestones, chapters, and final reports."
      actions={
        <button type="button" onClick={handleExport} className="btn-primary">
          <Download className="h-4 w-4" /> Export CSV Report
        </button>
      }
    >
      <div className="card p-4 mb-5 flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="input pl-9 py-2"
            placeholder="Filter by title, student, or supervisor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="text-xs font-semibold text-slate-500">{filtered.length} record(s)</span>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Project</th>
                <th className="px-4 py-3.5">Group</th>
                <th className="px-4 py-3.5">Supervisor</th>
                <th className="px-4 py-3.5">Proposal</th>
                <th className="px-4 py-3.5">Tasks</th>
                <th className="px-4 py-3.5">Chapters</th>
                <th className="px-4 py-3.5">Final Report</th>
                <th className="px-5 py-3.5 text-right">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={8} className="px-5 py-8 text-center text-slate-400">Loading records...</td></tr>
              ) : filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900 max-w-xs truncate">{p.title}</p>
                    <p className="text-xs text-slate-400">{p.domain} • {p.session}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {(p.students || []).map((s) => s.name).join(', ') || '—'}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700">{p.supervisor?.name || 'Unassigned'}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={p.proposal?.status} /></td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">{p.stats?.completedTasks}/{p.stats?.totalTasks}</td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">{p.stats?.approvedChapters}/5</td>
                  <td className="px-4 py-3.5"><StatusBadge status={p.finalReport?.status || 'Not Submitted'} /></td>
                  <td className="px-5 py-3.5 text-right font-bold text-brand-600">{p.stats?.progressPercent ?? 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
