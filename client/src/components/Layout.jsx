import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  FileText,
  CheckSquare,
  CalendarClock,
  BookOpen,
  Award,
  Sparkles,
  Users,
  FolderKanban,
  ClipboardCheck,
  BarChart3,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Bell,
  CalendarDays
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { INSTITUTION } from '../utils/constants';

const NAV_BY_ROLE = {
  student: [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/student/proposal', label: 'My Proposal', icon: FileText },
    { to: '/student/tasks', label: 'Tasks & Milestones', icon: CheckSquare },
    { to: '/student/progress', label: 'Weekly Progress', icon: CalendarClock },
    { to: '/student/chapters', label: 'Thesis Chapters', icon: BookOpen },
    { to: '/student/final-report', label: 'Final Report', icon: Award },
    { to: '/student/ai-assistant', label: 'AI Assistant', icon: Sparkles }
  ],
  supervisor: [
    { to: '/supervisor', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/supervisor/proposals', label: 'Proposal Reviews', icon: ClipboardCheck },
    { to: '/supervisor/chapters', label: 'Thesis Chapters', icon: BookOpen },
    { to: '/supervisor/final-reports', label: 'Final Reports', icon: Award }
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'User Accounts', icon: Users },
    { to: '/admin/projects', label: 'FYP Projects', icon: FolderKanban },
    { to: '/admin/reports', label: 'Records & Export', icon: BarChart3 }
  ]
};

const ROLE_META = {
  student: {
    label: 'Student Portal',
    pageBg: 'bg-[#F4F6F9]',
    sidebarBg: 'bg-[#0F2137] text-slate-100',
    sidebarBorder: 'border-slate-800/40',
    brandIcon: 'bg-[#2563EB] text-white shadow-sm',
    brandSub: 'text-slate-400',
    navActive: 'bg-white/12 text-white font-semibold border-l-[3px] border-[#60A5FA] rounded-l-none',
    navInactive: 'text-slate-300/80 hover:bg-white/5 hover:text-white',
    avatar: 'bg-[#1D4ED8] text-white',
    userSub: 'text-slate-400',
    logoutBtn: 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white',
    topBar: 'border-t-[3px] border-t-[#1D4ED8] border-b-slate-200/80',
    badge: 'bg-[#EFF4FB] text-[#1E3A8A] border-[#D4E0F0]'
  },
  supervisor: {
    label: 'Supervisor Portal',
    pageBg: 'bg-[#F4F7F6]',
    sidebarBg: 'bg-[#102926] text-slate-100',
    sidebarBorder: 'border-teal-950/50',
    brandIcon: 'bg-[#0F766E] text-white shadow-sm',
    brandSub: 'text-slate-400',
    navActive: 'bg-white/12 text-white font-semibold border-l-[3px] border-[#5EEAD4] rounded-l-none',
    navInactive: 'text-teal-100/75 hover:bg-white/5 hover:text-white',
    avatar: 'bg-[#0F766E] text-white',
    userSub: 'text-teal-200/60',
    logoutBtn: 'border-white/10 bg-white/5 text-teal-100/80 hover:bg-white/10 hover:text-white',
    topBar: 'border-t-[3px] border-t-[#0F766E] border-b-slate-200/80',
    badge: 'bg-[#F0F6F5] text-[#115E59] border-[#CCE0DD]'
  },
  admin: {
    label: 'Administrator Portal',
    pageBg: 'bg-[#F6F5F8]',
    sidebarBg: 'bg-[#1E162B] text-slate-100',
    sidebarBorder: 'border-purple-950/50',
    brandIcon: 'bg-[#6D28D9] text-white shadow-sm',
    brandSub: 'text-slate-400',
    navActive: 'bg-white/12 text-white font-semibold border-l-[3px] border-[#C4B5FD] rounded-l-none',
    navInactive: 'text-slate-300/80 hover:bg-white/5 hover:text-white',
    avatar: 'bg-[#5B21B6] text-white',
    userSub: 'text-slate-400',
    logoutBtn: 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white',
    topBar: 'border-t-[3px] border-t-[#5B21B6] border-b-slate-200/80',
    badge: 'bg-[#F5F3F8] text-[#4C1D95] border-[#DDD6E8]'
  }
};

export default function Layout({ title, subtitle, actions, children }) {
  const { user, logout, dataMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems = NAV_BY_ROLE[user?.role] || [];
  const meta = ROLE_META[user?.role] || ROLE_META.student;
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const sampleNotifs = {
    student: [
      { title: 'Chapter 2 requires revisions', desc: 'Supervisor requested a comparison table in Literature Review.', time: '2 days ago', to: '/student/chapters' },
      { title: 'Proposal approved', desc: 'You can now continue submitting weekly updates and chapters.', time: 'Recent', to: '/student/proposal' },
      { title: 'AI Assistant ready', desc: 'Refine proposal wording or generate a 10-week milestone roadmap.', time: 'Tip', to: '/student/ai-assistant' }
    ],
    supervisor: [
      { title: 'Pending proposal awaiting decision', desc: 'Review submitted proposals in your Proposal Review queue.', time: 'Action needed', to: '/supervisor/proposals' },
      { title: 'Chapter feedback tracker', desc: 'Check uploaded student chapters and revision notes.', time: 'Updated', to: '/supervisor/chapters' }
    ],
    admin: [
      { title: 'Departmental records ready', desc: 'Export consolidated CSV report of all active FYP projects.', time: 'System', to: '/admin/reports' },
      { title: 'Manage accounts & supervisors', desc: 'Assign or update student groups and supervisor allocations.', time: 'Overview', to: '/admin/projects' }
    ]
  }[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className={`flex h-full flex-col border-r ${meta.sidebarBg} ${meta.sidebarBorder}`}>
      {/* Brand */}
      <div className="flex items-center justify-between gap-2 px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.brandIcon}`}>
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-white tracking-tight leading-tight">
              {INSTITUTION.appName}
            </p>
            <p className={`text-[11px] font-semibold truncate ${meta.brandSub}`}>{meta.label}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-white/70 hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive ? meta.navActive : `${meta.navInactive} hover:translate-x-1`
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User card */}
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold text-sm ${meta.avatar}`}>
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className={`text-xs truncate ${meta.userSub}`}>{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${meta.logoutBtn}`}
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div data-role={user?.role || 'student'} className={`min-h-screen flex ${meta.pageBg}`}>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 z-30 shadow-lg">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-50 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top bar */}
        <header className={`sticky top-0 z-20 bg-white/95 backdrop-blur border-b px-4 sm:px-6 lg:px-8 py-4 shadow-sm ${meta.topBar}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{title}</h1>
                  <span className={`hidden sm:inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${meta.badge}`}>
                    {meta.label}
                  </span>
                </div>
                {subtitle && <p className="text-xs sm:text-sm text-slate-500 truncate mt-0.5">{subtitle}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-slate-100 border border-slate-200/80 px-3 py-1.5 text-xs font-semibold text-slate-600">
                <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
                {todayLabel}
              </span>

              {/* Notifications popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="hover-wiggle relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 transition"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow">
                    {sampleNotifs.length}
                  </span>
                </button>
                {notifOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                    <div className="animate-scale-in origin-top-right absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white shadow-2xl z-40 overflow-hidden">
                      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-slate-50">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-700">Quick Alerts</p>
                        <button type="button" onClick={() => setNotifOpen(false)} className="text-[11px] font-semibold text-slate-400 hover:text-slate-600">Close</button>
                      </div>
                      <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                        {sampleNotifs.map((n, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => { setNotifOpen(false); navigate(n.to); }}
                            className="w-full text-left px-4 py-3 hover:bg-slate-50 transition"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900">{n.title}</p>
                              <span className="text-[10px] font-medium text-slate-400 shrink-0">{n.time}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{n.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {actions}
            </div>
          </div>
        </header>

        {/* Page body */}
        <main key={location.pathname} className="animate-fade-up flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="border-t border-slate-200/70 bg-white/70 px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} {INSTITUTION.appName}. All rights reserved.
          </p>
          <p className="text-xs text-slate-400 hidden sm:block">{INSTITUTION.tagline}</p>
        </footer>
      </div>
    </div>
  );
}
