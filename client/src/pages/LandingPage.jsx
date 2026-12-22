import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  FileText,
  BookOpen,
  CheckSquare,
  Sparkles,
  Users,
  ShieldCheck,
  ArrowRight,
  CalendarClock,
  Award,
  CheckCircle2,
  TrendingUp,
  ChevronDown,
  Lock,
  Layers,
  MessageSquareText
} from 'lucide-react';
import { INSTITUTION } from '../utils/constants';

const FEATURES = [
  {
    icon: FileText,
    title: 'Centralized Proposals',
    description: 'Draft, attach, submit, and iterate on project proposals with complete supervisor review histories and status tracking.',
    accent: 'bg-blue-50 text-blue-600'
  },
  {
    icon: CheckSquare,
    title: 'Milestone & Task Boards',
    description: 'Break projects into actionable deliverables with owners, priorities, due dates, and real-time completion tracking.',
    accent: 'bg-indigo-50 text-indigo-600'
  },
  {
    icon: CalendarClock,
    title: 'Weekly Progress Logs',
    description: 'Capture accomplishments, upcoming priorities, and blockers in structured weekly check-ins with direct feedback threads.',
    accent: 'bg-emerald-50 text-emerald-600'
  },
  {
    icon: BookOpen,
    title: 'Versioned Thesis Chapters',
    description: 'Submit each chapter independently, keep every revision safely archived, and resolve supervisor feedback without losing context.',
    accent: 'bg-teal-50 text-teal-600'
  },
  {
    icon: Sparkles,
    title: 'AI Academic Assistant',
    description: 'Polish proposal clarity and draft structured project plans while keeping original research and final approvals firmly human-led.',
    accent: 'bg-amber-50 text-amber-600'
  },
  {
    icon: Award,
    title: 'Final Review & Reporting',
    description: 'Streamline final thesis approvals, supervise multiple groups effortlessly, and export departmental records to CSV in one click.',
    accent: 'bg-purple-50 text-purple-600'
  }
];

const ROLE_PORTALS = {
  student: {
    label: 'For Students',
    title: 'Stay organized from day one to final submission.',
    subtitle: 'Manage proposals, milestones, weekly check-ins, and chapter revisions from a single focused workspace.',
    gradient: 'bg-[#0F2137]',
    tabActive: 'border-[#1D4ED8] bg-[#EFF4FB] text-[#1E3A8A]',
    ctaText: 'Open Student Portal',
    highlights: [
      'Real-time proposal status & revision history',
      'Task tracking with deadlines and priorities',
      'Separate uploads & comments for all thesis chapters',
      'Built-in AI assistant for wording & task planning'
    ],
    stats: [
      { k: 'Proposal', v: 'Approved' },
      { k: 'Chapters', v: '5 Tracked' },
      { k: 'Updates', v: 'Weekly Logs' }
    ]
  },
  supervisor: {
    label: 'For Supervisors',
    title: 'Review faster with complete project context.',
    subtitle: 'Monitor every assigned group, leave chapter-specific feedback, and manage approvals without drowning in email threads.',
    gradient: 'bg-[#102926]',
    tabActive: 'border-[#0F766E] bg-[#F0F6F5] text-[#115E59]',
    ctaText: 'Open Supervisor Portal',
    highlights: [
      'Dedicated queue for pending proposals & chapters',
      'Assign and adjust tasks, milestones, and deadlines',
      'Download any historical version with one click',
      'Visual progress comparison across assigned groups'
    ],
    stats: [
      { k: 'Reviews', v: 'Centralized' },
      { k: 'Feedback', v: 'Threaded' },
      { k: 'Tracking', v: 'Live Progress' }
    ]
  },
  admin: {
    label: 'For Administrators',
    title: 'Complete visibility across your entire department.',
    subtitle: 'Provision accounts, coordinate supervisor assignments, track departmental progress, and generate clean audit-ready exports.',
    gradient: 'bg-[#1E162B]',
    tabActive: 'border-[#5B21B6] bg-[#F5F3F8] text-[#4C1D95]',
    ctaText: 'Open Admin Portal',
    highlights: [
      'Manage student, faculty, and admin accounts',
      'Assign or reassign supervisors to project groups',
      'Department-wide analytics and status breakdowns',
      'One-click CSV export of all FYP project records'
    ],
    stats: [
      { k: 'Access', v: 'Role-Based' },
      { k: 'Records', v: 'Centralized' },
      { k: 'Reports', v: 'CSV Export' }
    ]
  }
};

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: Layers,
    title: 'Propose & Get Assigned',
    desc: 'Students draft and submit project proposals with supporting files. Supervisors review and approve directly in the portal.'
  },
  {
    step: '02',
    icon: MessageSquareText,
    title: 'Track & Collaborate Weekly',
    desc: 'Groups update milestones, post weekly progress logs, and upload chapter drafts while supervisors leave threaded feedback.'
  },
  {
    step: '03',
    icon: Award,
    title: 'Finalize & Graduate',
    desc: 'Revised chapters move smoothly to final thesis sign-off, giving administrators clean records and exportable reports.'
  }
];

const FAQS = [
  {
    q: 'Can multiple students collaborate on one project group?',
    a: 'Yes. Projects support multiple student members linked to a single shared workspace, supervisor, milestone list, and thesis repository.'
  },
  {
    q: 'Does the AI assistant write thesis chapters for students?',
    a: 'No. The assistant is strictly scoped to improving proposal wording clarity and suggesting initial task breakdowns. Students author their own research, and supervisors make every academic decision.'
  },
  {
    q: 'How are previous chapter drafts preserved during revisions?',
    a: 'Every upload automatically creates a new numbered version (v1, v2, v3, etc.) alongside its notes and supervisor comments so nothing is ever overwritten.'
  },
  {
    q: 'Are student, supervisor, and admin views strictly separated?',
    a: 'Yes. Role-based authentication ensures each account only sees its authorized portal, projects, and management tools.'
  }
];

export default function LandingPage() {
  const [activeRole, setActiveRole] = useState('student');
  const [openFaq, setOpenFaq] = useState(0);
  const portal = ROLE_PORTALS[activeRole];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-slate-900">
              Smart<span className="text-blue-600">FYP</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition">Features</a>
            <a href="#workflow" className="hover:text-slate-900 transition">How It Works</a>
            <a href="#portals" className="hover:text-slate-900 transition">Portals</a>
            <a href="#faq" className="hover:text-slate-900 transition">FAQ</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/login" className="btn-secondary py-2 px-4 text-xs sm:text-sm">Sign In</Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
            >
              Get Started <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="animate-float-slow pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="animate-float pointer-events-none absolute top-40 -left-24 h-80 w-80 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Final Year Project Management Platform
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              One workspace for every Final Year Project.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Replace scattered emails, chat threads, and lost attachments with a unified academic platform for proposals, progress tracking, versioned thesis reviews, and AI-assisted planning.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Launch Workspace <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:-translate-y-0.5"
              >
                Create Account
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-emerald-600" /> Role-Based Access</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-blue-600" /> Versioned Documents</span>
              <span className="inline-flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5 text-purple-600" /> Live Progress Tracking</span>
            </div>
          </div>

          {/* Realistic Product Preview Window */}
          <div className="lg:col-span-6 animate-fade-up stagger-2">
            <div className="animate-float rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 overflow-hidden">
              {/* Window Top Bar */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="rounded-md bg-white border border-slate-200 px-3 py-0.5 text-[11px] font-medium text-slate-400">
                  portal.smartfyp.edu
                </div>
                <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live
                </span>
              </div>

              {/* Inner App Mockup */}
              <div className="grid grid-cols-12 min-h-[300px]">
                <div className="col-span-4 bg-gradient-to-b from-blue-950 to-indigo-950 p-4 text-white hidden sm:flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <p className="text-xs font-extrabold tracking-tight mb-4 flex items-center gap-1.5">
                      <GraduationCap className="h-4 w-4 text-sky-300" /> SmartFYP
                    </p>
                    {['Dashboard', 'Proposal', 'Tasks', 'Progress', 'Chapters', 'AI Assistant'].map((item, i) => (
                      <div
                        key={item}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium ${
                          i === 0 ? 'bg-white text-blue-900 font-bold' : 'text-blue-100/75'
                        }`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg bg-white/10 p-2.5 text-[10px] text-blue-100">
                    <p className="font-bold text-white">Academic Term</p>
                    <p className="opacity-75">Spring 2026</p>
                  </div>
                </div>

                <div className="col-span-12 sm:col-span-8 p-5 space-y-4 bg-slate-50/60">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-400">Active Project</p>
                      <p className="text-sm font-bold text-slate-900">Department Workspace Overview</p>
                    </div>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      On Track
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { label: 'Progress', val: '78%', col: 'text-blue-700' },
                      { label: 'Approved', val: '4 / 5', col: 'text-emerald-700' },
                      { label: 'Pending', val: '2', col: 'text-amber-700' }
                    ].map((k) => (
                      <div key={k.label} className="rounded-xl bg-white border border-slate-200/80 p-3">
                        <p className="text-[10px] font-semibold text-slate-400">{k.label}</p>
                        <p className={`text-base font-extrabold mt-0.5 ${k.col}`}>{k.val}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-white border border-slate-200/80 p-3.5 space-y-2.5">
                    <p className="text-[11px] font-bold text-slate-700">Thesis Submissions</p>
                    {[
                      { name: 'Introduction', status: 'Approved', pct: 100, bar: 'bg-emerald-500' },
                      { name: 'Literature Review', status: 'In Review', pct: 72, bar: 'bg-blue-500' },
                      { name: 'Methodology', status: 'Drafting', pct: 45, bar: 'bg-indigo-500' }
                    ].map((row) => (
                      <div key={row.name} className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-medium text-slate-700">{row.name}</span>
                          <span className="text-slate-400 font-semibold">{row.status}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className={`h-full rounded-full ${row.bar}`} style={{ width: `${row.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 p-3 text-white flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold">
                      <Sparkles className="h-4 w-4 text-amber-300" /> AI Wording Suggestions Ready
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-2">Platform Capabilities</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Designed for clarity, accountability, and faster reviews.
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Every workflow is purpose-built for academic supervision — keeping students on track and faculty focused on mentoring.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className={`card-interactive animate-fade-up stagger-${(idx % 6) + 1} p-6 group`}>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${f.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="bg-slate-50 border-y border-slate-100 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-2">Simple Workflow</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              From initial idea to approved thesis in three steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WORKFLOW_STEPS.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="card-interactive p-7 relative">
                  <span className="text-5xl font-black text-slate-100 absolute right-5 top-4 select-none">
                    {s.step}
                  </span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white mb-5 relative">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 relative">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed relative">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dedicated Role Portals */}
      <section id="portals" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-2">Role-Based Experience</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Tailored portals for every stakeholder.
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Switch between distinct, distraction-free workspaces crafted specifically for each role.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-7">
          {Object.entries(ROLE_PORTALS).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveRole(key)}
              className={`inline-flex items-center gap-2 rounded-xl border-2 px-5 py-2.5 text-sm font-bold transition ${
                activeRole === key
                  ? cfg.tabActive
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Users className="h-4 w-4" /> {cfg.label}
            </button>
          ))}
        </div>

        <div
          key={activeRole}
          className={`animate-scale-in rounded-3xl ${portal.gradient} p-8 sm:p-10 text-white shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}
        >
          <div className="lg:col-span-7">
            <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight">{portal.title}</h3>
            <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">{portal.subtitle}</p>
            <div className="mt-6 grid grid-cols-3 gap-3 max-w-md">
              {portal.stats.map((st) => (
                <div key={st.k} className="rounded-xl bg-white/15 border border-white/20 px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-white/75">{st.k}</p>
                  <p className="text-sm font-bold mt-0.5">{st.v}</p>
                </div>
              ))}
            </div>
            <Link
              to="/login"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow hover:bg-slate-50 transition"
            >
              {portal.ctaText} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-5 space-y-3">
            {portal.highlights.map((item) => (
              <div key={item} className="flex items-start gap-3 rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-sm font-medium">
                <CheckCircle2 className="h-5 w-5 text-white shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-slate-50 border-t border-slate-100 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 transition"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="animate-fade-in px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Ready to simplify project supervision?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Sign in with your account or register to start collaborating on your Final Year Project today.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/login" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow hover:bg-blue-500 transition">
              Sign In to Portal <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/register" className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-bold text-slate-200 hover:bg-slate-800 transition">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Professional Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-2 text-white font-extrabold mb-3">
              <GraduationCap className="h-5 w-5 text-blue-400" />
              Smart<span className="text-blue-400">FYP</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Centralized Final Year Project management, progress tracking, and thesis review platform.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Platform</p>
            <ul className="space-y-2 text-xs">
              <li><a href="#features" className="hover:text-white transition">Features</a></li>
              <li><a href="#workflow" className="hover:text-white transition">How It Works</a></li>
              <li><a href="#portals" className="hover:text-white transition">Role Portals</a></li>
              <li><a href="#faq" className="hover:text-white transition">FAQ</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Access</p>
            <ul className="space-y-2 text-xs">
              <li><Link to="/login" className="hover:text-white transition">Student Sign In</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Supervisor Sign In</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Administrator Sign In</Link></li>
              <li><Link to="/register" className="hover:text-white transition">Register Account</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Resources</p>
            <ul className="space-y-2 text-xs">
              <li><a href="#features" className="hover:text-white transition">Documentation</a></li>
              <li><a href="#faq" className="hover:text-white transition">Help &amp; FAQ</a></li>
              <li><Link to="/register" className="hover:text-white transition">Get Started</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Smart FYP. All rights reserved.</p>
          <p>{INSTITUTION.tagline}</p>
        </div>
      </footer>
    </div>
  );
}
