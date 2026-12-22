import React, { useEffect, useState } from 'react';

export function AnimatedNumber({ value = 0, duration = 750, suffix = '' }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let rafId;
    const start = performance.now();
    const from = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (target - from) * eased));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

export function CircularProgress({ value = 0, size = 96, stroke = 9, color = '#2563eb', trackColor = 'rgba(255,255,255,0.2)', textColor = 'text-white', label = 'Done' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const [animatedVal, setAnimatedVal] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedVal(clamped), 80);
    return () => clearTimeout(timer);
  }, [clamped]);

  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedVal / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
        <span className={`text-lg font-extrabold ${textColor}`}>
          <AnimatedNumber value={clamped} suffix="%" />
        </span>
        {label && <span className={`mt-1 text-[10px] font-semibold uppercase tracking-wide opacity-80 ${textColor}`}>{label}</span>}
      </div>
    </div>
  );
}

export function DonutChart({ segments = [], size = 148, stroke = 20, centerValue, centerLabel }) {
  const total = segments.reduce((sum, s) => sum + (Number(s.value) || 0), 0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 100);
    return () => clearTimeout(timer);
  }, [total]);

  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative shrink-0 transition-transform duration-300 hover:scale-105" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={stroke}
          />
          {total > 0 &&
            segments.map((seg, i) => {
              const val = Number(seg.value) || 0;
              if (val <= 0) return null;
              const frac = val / total;
              const dash = ready ? frac * circumference : 0;
              const dashOffset = -(cumulative / total) * circumference;
              cumulative += val;
              return (
                <circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  style={{ transition: `stroke-dasharray 0.85s cubic-bezier(0.22, 1, 0.36, 1) ${i * 110}ms` }}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-extrabold text-slate-900 leading-none">
            <AnimatedNumber value={centerValue ?? total} />
          </span>
          {centerLabel && <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">{centerLabel}</span>}
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5 min-w-0">
        {segments.map((seg, i) => {
          const val = Number(seg.value) || 0;
          const pct = total > 0 ? Math.round((val / total) * 100) : 0;
          return (
            <div key={i} className="flex items-center justify-between gap-3 text-xs transition-transform duration-200 hover:translate-x-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="h-3 w-3 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: seg.color }} />
                <span className="font-medium text-slate-700 truncate">{seg.label}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-bold text-slate-900">{val}</span>
                <span className="text-slate-400 w-9 text-right">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBarList({ items = [] }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-3.5">
      {items.map((item, i) => {
        const pct = item.max > 0 ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
        return (
          <div key={i}>
            <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
              <span className="font-semibold text-slate-700 truncate">{item.label}</span>
              <span className="text-slate-500 shrink-0 font-medium">
                <strong className="text-slate-900">{item.value}</strong>/{item.max} ({pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full progress-shimmer"
                style={{
                  width: ready ? `${pct}%` : '0%',
                  backgroundColor: item.color || '#2563eb',
                  transition: `width 0.85s cubic-bezier(0.22, 1, 0.36, 1) ${i * 110}ms`
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function VerticalBarChart({ bars = [], height = 160, emptyText = 'No data available yet.' }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(timer);
  }, []);

  if (!bars.length) {
    return <p className="text-xs text-slate-500 py-8 text-center">{emptyText}</p>;
  }
  const maxVal = Math.max(1, ...bars.map((b) => Number(b.value) || 0));

  return (
    <div className="w-full pt-4">
      <div className="flex items-end justify-around gap-3 border-b border-slate-200 px-2" style={{ height }}>
        {bars.map((bar, i) => {
          const val = Number(bar.value) || 0;
          const pct = Math.max(val > 0 ? 10 : 3, Math.round((val / maxVal) * 100));
          return (
            <div key={i} className="flex flex-col items-center flex-1 max-w-[68px] h-full justify-end group">
              <span className="text-[11px] font-bold text-slate-700 mb-1.5 transition-transform duration-200 group-hover:-translate-y-0.5">
                {bar.display ?? val}
              </span>
              <div
                className="w-full rounded-t-lg shadow-sm transition-all group-hover:brightness-110"
                style={{
                  height: ready ? `${pct}%` : '0%',
                  background: bar.gradient || bar.color || '#2563eb',
                  transition: `height 0.85s cubic-bezier(0.22, 1, 0.36, 1) ${i * 120}ms`
                }}
                title={`${bar.label}: ${bar.display ?? val}`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-around gap-3 px-2 mt-2">
        {bars.map((bar, i) => (
          <p key={i} className="flex-1 max-w-[68px] text-[11px] font-semibold text-slate-500 text-center truncate" title={bar.fullLabel || bar.label}>
            {bar.label}
          </p>
        ))}
      </div>
    </div>
  );
}
