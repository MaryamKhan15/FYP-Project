import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LogIn, Sparkles, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { INSTITUTION, roleHomePath } from '../utils/constants';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [passwordHint, setPasswordHint] = useState('Password123!');

  useEffect(() => {
    api.get('/auth/demo-accounts')
      .then((res) => {
        setDemoAccounts(res.accounts || []);
        if (res.passwordHint) setPasswordHint(res.passwordHint);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(roleHomePath(user.role), { replace: true });
    } catch (err) {
      toast.error(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (acct) => {
    setEmail(acct.email);
    setPassword(passwordHint);
    setSubmitting(true);
    try {
      const user = await login(acct.email, passwordHint);
      toast.success(`Signed in as ${user.name} (${user.role})`);
      navigate(roleHomePath(user.role), { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="lg:w-[46%] bg-[#0F172A] text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="animate-float-slow absolute -right-16 top-20 h-64 w-64 rounded-full bg-[#1D4ED8]/20 blur-3xl" />
        <div className="relative">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-200 hover:text-white mb-8">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to overview
          </Link>
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 border border-white/20">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="font-extrabold text-lg leading-tight">{INSTITUTION.appName}</p>
              <p className="text-xs text-slate-400">{INSTITUTION.tagline}</p>
            </div>
          </div>
          <h1 className="text-2xl lg:text-4xl font-extrabold leading-tight">
            Sign in to your FYP academic workspace
          </h1>
          <p className="mt-4 text-sm text-indigo-100/85 leading-relaxed max-w-md">
            Manage project proposals, weekly progress logs, supervisor reviews, chapter-wise thesis submissions, and AI-assisted planning in one secure portal.
          </p>
        </div>

        <div className="relative mt-10 rounded-2xl bg-white/10 border border-white/15 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-100 mb-3">
            Everything in One Platform
          </p>
          <ul className="space-y-2 text-xs text-indigo-100/90">
            <li>• Proposal submission &amp; supervisor approval workflow</li>
            <li>• Milestone boards &amp; weekly progress check-ins</li>
            <li>• Versioned thesis chapter uploads &amp; threaded feedback</li>
            <li>• AI-assisted wording refinement &amp; initial planning</li>
          </ul>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md animate-fade-up">
          <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">Enter your institutional email and password to continue.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                required
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                required
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            New student or supervisor?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
              Create an account
            </Link>
          </p>

          {/* Quick Demo Accounts */}
          {demoAccounts.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">
                Quick Demo Access (Password: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">{passwordHint}</code>)
              </p>
              <div className="space-y-2.5">
                {demoAccounts.map((acct) => {
                  const style = {
                    student: 'border-[#D4E0F0] bg-[#EFF4FB]/70 hover:border-[#1D4ED8] hover:bg-[#EFF4FB]',
                    supervisor: 'border-[#CCE0DD] bg-[#F0F6F5]/70 hover:border-[#0F766E] hover:bg-[#F0F6F5]',
                    admin: 'border-[#DDD6E8] bg-[#F5F3F8]/70 hover:border-[#5B21B6] hover:bg-[#F5F3F8]'
                  }[acct.role] || 'border-slate-200 bg-white';
                  const pill = {
                    student: 'bg-[#0F2137] text-white',
                    supervisor: 'bg-[#102926] text-white',
                    admin: 'bg-[#1E162B] text-white'
                  }[acct.role] || 'bg-slate-800 text-white';

                  return (
                    <button
                      key={acct.email}
                      type="button"
                      disabled={submitting}
                      onClick={() => quickLogin(acct)}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${style}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{acct.name}</p>
                        <p className="text-xs text-slate-600 truncate">{acct.detail} • {acct.email}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize shadow-sm ${pill}`}>
                        {acct.role}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
