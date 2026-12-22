import React, { useEffect, useState } from 'react';
import { Sparkles, Wand2, CalendarRange, ShieldAlert, CheckCircle2, Copy, ArrowRight, PlusCircle } from 'lucide-react';
import Layout from '../../components/Layout';
import StatusBadge from '../../components/StatusBadge';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function StudentAIAssistant() {
  const toast = useToast();
  const [tab, setTab] = useState('wording');
  const [aiStatus, setAiStatus] = useState(null);
  const [project, setProject] = useState(null);

  // Proposal wording improver state
  const [section, setSection] = useState('abstract');
  const [tone, setTone] = useState('academic');
  const [inputText, setInputText] = useState('');
  const [wordingResult, setWordingResult] = useState(null);
  const [loadingWording, setLoadingWording] = useState(false);

  // Milestone planner state
  const [planTitle, setPlanTitle] = useState('');
  const [planDesc, setPlanDesc] = useState('');
  const [planTech, setPlanTech] = useState('');
  const [weeks, setWeeks] = useState(10);
  const [planResult, setPlanResult] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/ai/status'), api.get('/projects')])
      .then(([statusRes, projRes]) => {
        setAiStatus(statusRes);
        const p = projRes.projects?.[0] || null;
        setProject(p);
        if (p) {
          setInputText(p.proposal?.abstract || '');
          setPlanTitle(p.proposal?.title || p.title || '');
          setPlanDesc(p.proposal?.abstract || '');
          setPlanTech(p.proposal?.technologies || '');
        }
      })
      .catch(() => {});
  }, []);

  const handleImprove = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setLoadingWording(true);
    try {
      const res = await api.post('/ai/improve-proposal', { text: inputText, section, tone });
      setWordingResult(res);
      toast.success('Wording suggestions generated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingWording(false);
    }
  };

  const handlePlan = async (e) => {
    e.preventDefault();
    if (!planTitle.trim()) return;
    setLoadingPlan(true);
    try {
      const res = await api.post('/ai/suggest-milestones', {
        title: planTitle,
        description: planDesc,
        technologies: planTech,
        weeks
      });
      setPlanResult(res);
      toast.success('Initial milestone plan generated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleImportMilestones = async () => {
    if (!project || !planResult?.milestones?.length) return;
    setImporting(true);
    try {
      await api.post(`/tasks/project/${project.id}/bulk`, { milestones: planResult.milestones });
      toast.success(`Imported ${planResult.milestones.length} suggested milestones into your Tasks!`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  const copyImproved = () => {
    if (!wordingResult?.improvedText) return;
    navigator.clipboard.writeText(wordingResult.improvedText);
    toast.success('Improved text copied to clipboard.');
  };

  return (
    <Layout
      title="AI Assistance Module"
      subtitle="Improve proposal wording clarity and generate initial project milestone plans."
      actions={
        aiStatus && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              aiStatus.mode === 'live'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-brand-50 text-brand-700 border-brand-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {aiStatus.provider}
          </span>
        )
      }
    >
      {/* Academic Integrity Banner */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs sm:text-sm text-indigo-950">
        <ShieldAlert className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Academic Integrity Policy — Limited AI Scope</p>
          <p className="mt-0.5 text-indigo-900/80">
            This assistant helps refine <strong>proposal wording</strong> and generate <strong>initial task plans</strong>. Original thesis writing and final academic evaluations remain with students and supervisors.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => setTab('wording')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'wording'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Wand2 className="h-4 w-4" /> Proposal Wording Improver
        </button>
        <button
          type="button"
          onClick={() => setTab('milestones')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'milestones'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <CalendarRange className="h-4 w-4" /> Initial Task &amp; Milestone Planner
        </button>
      </div>

      {tab === 'wording' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleImprove} className="card p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Your Draft Text</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Proposal Section</label>
                <select className="input" value={section} onChange={(e) => setSection(e.target.value)}>
                  <option value="abstract">Abstract / Introduction</option>
                  <option value="problemStatement">Problem Statement</option>
                  <option value="objectives">Objectives</option>
                  <option value="methodology">Methodology</option>
                </select>
              </div>
              <div>
                <label className="label">Tone</label>
                <select className="input" value={tone} onChange={(e) => setTone(e.target.value)}>
                  <option value="academic">Formal Academic</option>
                  <option value="concise">Concise &amp; Direct</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Paste Proposal Draft</label>
              <textarea
                required
                rows={8}
                className="input"
                placeholder="Paste your draft paragraph here to receive wording improvements and clarity feedback..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
            </div>
            <button type="submit" disabled={loadingWording} className="btn-primary w-full">
              <Sparkles className="h-4 w-4" />
              {loadingWording ? 'Analyzing draft...' : 'Generate Improvement Suggestions'}
            </button>
          </form>

          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">AI Suggestions &amp; Refined Text</h2>
            {!wordingResult ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-500">
                Submit a proposal section on the left to view clarity suggestions and academic phrasing refinements.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-emerald-700">{wordingResult.summary}</p>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    Clarity: {wordingResult.readabilityScore}/100
                  </span>
                </div>

                {wordingResult.notice && (
                  <p className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-800">
                    {wordingResult.notice}
                  </p>
                )}

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Suggested Revision</p>
                    <button type="button" onClick={copyImproved} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline">
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </button>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">{wordingResult.improvedText}</p>
                </div>

                {(wordingResult.changes || []).length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Phrasing Changes Applied</p>
                    <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                      {wordingResult.changes.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                )}

                {(wordingResult.suggestions || []).length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Structural Feedback</p>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {wordingResult.suggestions.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-[11px] text-slate-400 border-t border-slate-100 pt-3">{wordingResult.disclaimer}</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handlePlan} className="lg:col-span-5 card p-6 space-y-4 h-fit">
            <h2 className="text-base font-bold text-slate-900">Project Parameters</h2>
            <div>
              <label className="label">Project Title *</label>
              <input required className="input" value={planTitle} onChange={(e) => setPlanTitle(e.target.value)} />
            </div>
            <div>
              <label className="label">Brief Description / Scope</label>
              <textarea rows={4} className="input" value={planDesc} onChange={(e) => setPlanDesc(e.target.value)} />
            </div>
            <div>
              <label className="label">Technologies</label>
              <input className="input" placeholder="React, Node.js, Firebase..." value={planTech} onChange={(e) => setPlanTech(e.target.value)} />
            </div>
            <div>
              <label className="label">Timeline Duration (Weeks)</label>
              <input type="number" min={6} max={16} className="input" value={weeks} onChange={(e) => setWeeks(e.target.value)} />
            </div>
            <button type="submit" disabled={loadingPlan} className="btn-primary w-full">
              <CalendarRange className="h-4 w-4" />
              {loadingPlan ? 'Generating roadmap...' : 'Generate Milestone Plan'}
            </button>
          </form>

          <div className="lg:col-span-7 card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Suggested Roadmap</h2>
                {planResult && <p className="text-xs text-slate-500 mt-0.5">{planResult.summary}</p>}
              </div>
              {planResult?.milestones?.length > 0 && (
                <button
                  type="button"
                  disabled={importing}
                  onClick={handleImportMilestones}
                  className="btn-success py-2"
                >
                  <PlusCircle className="h-4 w-4" />
                  {importing ? 'Importing...' : 'Import to My Tasks'}
                </button>
              )}
            </div>

            {!planResult ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-12 text-center text-sm text-slate-500">
                Enter your project title and scope to generate an initial week-by-week milestone roadmap.
              </div>
            ) : (
              <div className="space-y-3">
                {planResult.milestones.map((m, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">
                          {m.weekLabel}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">{m.title}</h3>
                      </div>
                      <StatusBadge status={m.priority} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{m.description}</p>
                    <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5">
                      <ArrowRight className="h-3 w-3 text-brand-500" />
                      Deliverable: <strong className="text-slate-700">{m.deliverable}</strong> • Target: {m.dueDate}
                    </p>
                  </div>
                ))}
                <p className="text-[11px] text-slate-400 pt-2">{planResult.disclaimer}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
