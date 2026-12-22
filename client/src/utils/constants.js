export const INSTITUTION = {
  appName: 'Smart FYP',
  appFullName: 'Smart FYP Management & Progress Tracking System',
  tagline: 'Final Year Project Management Platform'
};

export const THESIS_CHAPTERS = [
  { key: 'introduction', title: 'Introduction', order: 1 },
  { key: 'literature_review', title: 'Literature Review', order: 2 },
  { key: 'methodology', title: 'Methodology', order: 3 },
  { key: 'results', title: 'Results', order: 4 },
  { key: 'conclusion', title: 'Conclusion', order: 5 }
];

export const STATUS_STYLES = {
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  'Pending Review': 'bg-amber-50 text-amber-700 border-amber-200',
  'Proposal Review': 'bg-amber-50 text-amber-700 border-amber-200',
  'Final Review': 'bg-purple-50 text-purple-700 border-purple-200',
  'Revision Requested': 'bg-orange-50 text-orange-700 border-orange-200',
  'Revision Required': 'bg-orange-50 text-orange-700 border-orange-200',
  'Corrections Requested': 'bg-orange-50 text-orange-700 border-orange-200',
  'Final Corrections': 'bg-orange-50 text-orange-700 border-orange-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Inactive: 'bg-rose-50 text-rose-700 border-rose-200',
  'To Do': 'bg-slate-100 text-slate-700 border-slate-200',
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
  'Proposal Draft': 'bg-slate-100 text-slate-600 border-slate-200',
  'Not Submitted': 'bg-slate-100 text-slate-500 border-slate-200',
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-600 border-slate-200'
};

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function roleHomePath(role) {
  if (role === 'supervisor') return '/supervisor';
  if (role === 'admin') return '/admin';
  return '/student';
}
