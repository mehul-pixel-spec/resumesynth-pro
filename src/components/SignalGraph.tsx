import React, { useState, useMemo, useRef, useEffect } from 'react';
import { AnalysisResult } from '../types';
import { BarChart2, PieChart, ChevronRight } from 'lucide-react';
import { getChartData, ChartDataPoint } from '../utils/signalChart';

interface SignalGraphProps {
  analysis: AnalysisResult;
}

type ViewMode = 'bar' | 'donut';

export const SignalGraph: React.FC<SignalGraphProps> = ({ analysis }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('bar');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  const chartData = useMemo(() => getChartData(analysis), [analysis]);
  const hasAnalysisData = chartData.some(d => d.value > 0) && (analysis?.overall ?? 0) > 0;

  const getScoreColor = (value: number): string => {
    if (value >= 80) return 'var(--match-green)';
    if (value >= 65) return 'var(--gap-ochre)';
    return 'var(--vermilion)';
  };

  const getScoreLabel = (value: number): string => {
    if (value >= 80) return 'Strong';
    if (value >= 65) return 'Caution';
    return 'Weak';
  };

  // Screen reader summary
  const srSummary = useMemo(() => {
    if (!hasAnalysisData) return 'No analysis data available. Add a resume and job description to generate diagnostics.';
    const parts = chartData.map(d => `${d.label}: ${d.value}%, ${getScoreLabel(d.value)}`);
    return `Resume Signal Analysis. Overall ATS readiness: ${analysis.overall}%. ${parts.join('. ')}`;
  }, [analysis, chartData, hasAnalysisData]);

  // Donut chart dimensions
  const DONUT_SIZE = 220;
  const DONUT_STROKE = 24;
  const DONUT_RADIUS = (DONUT_SIZE - DONUT_STROKE) / 2;
  const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

  const donutSegments = useMemo(() => {
    if (!hasAnalysisData || chartData.length === 0) return [];
    const total = chartData.reduce((sum, d) => sum + d.value, 0);
    if (total === 0) return [];

    let currentAngle = -90; // Start at top
    return chartData.map((d, i) => {
      const percentage = d.value / 100;
      const sweepAngle = percentage * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sweepAngle;
      currentAngle = endAngle;

      const startRad = (startAngle * Math.PI) / 180;
      const endRad = (endAngle * Math.PI) / 180;

      const x1 = DONUT_SIZE / 2 + DONUT_RADIUS * Math.cos(startRad);
      const y1 = DONUT_SIZE / 2 + DONUT_RADIUS * Math.sin(startRad);
      const x2 = DONUT_SIZE / 2 + DONUT_RADIUS * Math.cos(endRad);
      const y2 = DONUT_SIZE / 2 + DONUT_RADIUS * Math.sin(endRad);

      const largeArcFlag = sweepAngle > 180 ? 1 : 0;

      return {
        ...d,
        d: `M ${DONUT_SIZE / 2} ${DONUT_SIZE / 2} L ${x1} ${y1} A ${DONUT_RADIUS} ${DONUT_RADIUS} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`,
        strokeDashoffset: DONUT_CIRCUMFERENCE * (1 - percentage),
        percentage,
        startAngle,
        endAngle,
        centerAngle: (startAngle + endAngle) / 2
      };
    });
  }, [chartData, hasAnalysisData]);

  // Respect reduced motion
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Handle keyboard navigation for chart elements
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((index + 1) % chartData.length);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((index - 1 + chartData.length) % chartData.length);
    } else if (e.key === 'Escape') {
      setFocusedIndex(null);
      setHoveredIndex(null);
    }
  };

  if (!hasAnalysisData) {
    return (
      <article aria-labelledby="signal-empty-title" className="border-2 border-[var(--ink-solid)] paper-surface p-6 sm:p-8">
        <header className="mb-6">
          <div className="flex flex-wrap items-baseline justify-between border-b paper-border pb-4 mb-4 gap-2">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--vermilion)] font-bold">
                Diagnostic Ledger
              </span>
              <h3 id="signal-empty-title" className="font-serif text-2xl font-bold text-[var(--ink-solid)] mt-0.5">
                Resume Signal Analysis
              </h3>
            </div>
            <span className="font-mono text-xs text-[var(--ink-muted)]">
              Audit Algorithm: Strict Weighted Vector Match
            </span>
          </div>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            A transparent breakdown of the signals contributing to your current ATS readiness score.
          </p>
        </header>

        <div className="text-center py-12 border-2 border-dashed border-[var(--paper-border)] rounded-xl bg-[var(--paper-subtle)]">
          <PieChart className="w-12 h-12 mx-auto text-[var(--ink-faint)] mb-4" aria-hidden="true" />
          <p className="font-serif text-base text-[var(--ink-solid)] mb-2">No Analysis Data</p>
          <p className="text-sm text-[var(--ink-muted)] mb-4 max-w-md mx-auto">
            Add a resume and job description in the <span className="font-mono text-[var(--workspace-accent)]">Resume Analysis Workspace</span> to generate signal diagnostics.
          </p>
          <a
            href="#my-resume"
            className="inline-flex items-center gap-1.5 px-4 py-2 border paper-border text-xs font-mono text-[var(--ink-solid)] hover:bg-[var(--paper-surface)] transition"
          >
            Open Workspace
            <ChevronRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </article>
    );
  }

  return (
    <article aria-labelledby="signal-title" className="border-2 border-[var(--ink-solid)] paper-surface p-6 sm:p-8">
      {/* Screen reader only summary */}
      <div aria-live="polite" className="sr-only" role="status">
        {srSummary}
      </div>

      {/* Header */}
      <header className="mb-6">
        <div className="flex flex-wrap items-baseline justify-between border-b paper-border pb-4 mb-4 gap-2">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--vermilion)] font-bold">
              Diagnostic Ledger
            </span>
            <h3 id="signal-title" className="font-serif text-2xl font-bold text-[var(--ink-solid)] mt-0.5">
              Resume Signal Analysis
            </h3>
          </div>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            Audit Algorithm: Strict Weighted Vector Match
          </span>
        </div>
        <p className="text-xs text-[var(--ink-muted)] leading-relaxed mb-4">
          A transparent breakdown of the signals contributing to your current ATS readiness score.
        </p>

        {/* Overall Score Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 border paper-border rounded-lg bg-[var(--paper-subtle)]">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold text-[var(--ink-solid)]">
              {analysis.overall}
            </span>
            <span className="font-mono text-lg text-[var(--ink-muted)]">/ 100</span>
          </div>
          <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded ${
            analysis.overall >= 80 ? 'bg-[var(--match-green-subtle)] text-[var(--match-green)] border border-[var(--match-green)]/30' :
            analysis.overall >= 65 ? 'bg-[var(--gap-ochre-subtle)] text-[var(--gap-ochre)] border border-[var(--gap-ochre)]/30' :
            'bg-[var(--vermilion-subtle)] text-[var(--vermilion)] border border-[var(--vermilion)]/30'
          }`}>
            {analysis.overall >= 80 ? 'High Signal · Ready' :
             analysis.overall >= 65 ? 'Moderate Fit' : 'Needs Work'}
          </span>
        </div>

        {/* View Mode Selector */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--paper-subtle)] border paper-border w-fit" role="tablist" aria-label="Visualization mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'bar'}
            onClick={() => setViewMode('bar')}
            onKeyDown={(e) => e.key === 'Enter' && setViewMode('bar')}
            className={`min-h-[36px] px-4 py-1.5 rounded-md text-xs font-mono font-medium transition cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'bar'
                ? 'bg-[var(--ink-solid)] text-[var(--paper-surface)] shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-solid)]'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bar Analysis</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'donut'}
            onClick={() => setViewMode('donut')}
            onKeyDown={(e) => e.key === 'Enter' && setViewMode('donut')}
            className={`min-h-[36px] px-4 py-1.5 rounded-md text-xs font-mono font-medium transition cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'donut'
                ? 'bg-[var(--ink-solid)] text-[var(--paper-surface)] shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-solid)]'
            }`}
          >
            <PieChart className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Score Distribution</span>
          </button>
        </div>
      </header>

      {/* Visualization Area */}
      <div
        ref={chartContainerRef}
        className="relative"
        role="img"
        aria-label={viewMode === 'bar' ? 'Horizontal bar chart showing ATS signal scores by category' : 'Donut chart showing ATS signal score distribution'}
      >
        {viewMode === 'bar' ? (
          /* Bar Analysis Mode */
          <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
            <div className="space-y-4" role="list" aria-label="ATS signal categories">
              {chartData.map((d, i) => {
                const color = getScoreColor(d.value);
                const isHovered = hoveredIndex === i || focusedIndex === i;
                return (
                  <button
                    key={d.id}
                    type="button"
                    className={`group relative p-4 rounded-lg border transition-colors text-left ${
                      isHovered ? 'bg-[var(--paper-subtle)] border-[var(--ink-muted)]/30' : 'border-[var(--paper-border)]'
                    }`}
                    role="listitem"
                    aria-label={`${d.label}: ${d.value}%, ${getScoreLabel(d.value)}`}
                    onMouseEnter={() => setHoveredIndex(i)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onFocus={() => setFocusedIndex(i)}
                    onBlur={() => setFocusedIndex(null)}
                    onKeyDown={(e) => handleKeyDown(e, i)}
                  >
                    {/* Category Header */}
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 flex-shrink-0"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <span className="font-mono text-xs font-semibold text-[var(--ink-solid)] truncate">
                          {d.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`font-mono text-xs font-bold ${color === 'var(--match-green)' ? 'text-[var(--match-green)]' : color === 'var(--gap-ochre)' ? 'text-[var(--gap-ochre)]' : 'text-[var(--vermilion)]'}`}>
                          {d.value}%
                        </span>
                        <span className="font-mono text-[10px] text-[var(--ink-faint)] px-1.5 py-0.5 rounded bg-[var(--paper-subtle)] border paper-border">
                          {getScoreLabel(d.value)}
                        </span>
                      </div>
                    </div>

                    {/* Horizontal Bar */}
                    <div className="relative h-3 bg-[var(--paper-subtle)] border paper-border rounded-full overflow-hidden" role="img" aria-label={`${d.label} score: ${d.value}%`}>
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                          width: prefersReducedMotion ? `${d.value}%` : `${d.value}%`,
                          backgroundColor: color
                        }}
                        aria-hidden="true"
                      />
                    </div>

                    {/* Detail / Interpretation */}
                    <div className="mt-2 text-xs text-[var(--ink-muted)] leading-relaxed">
                      <span className="font-mono">{d.detail}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legend / Interpretation Panel */}
            <aside className="lg:sticky lg:top-24 space-y-3 p-4 border paper-border rounded-lg bg-[var(--paper-subtle)] hidden lg:block" aria-label="Score interpretation guide">
              <h4 className="font-serif text-sm font-bold text-[var(--ink-solid)] mb-2">Interpretation Guide</h4>
              <div className="space-y-2 text-xs">
                {chartData.map((d) => {
                  const color = getScoreColor(d.value);
                  return (
                    <div key={d.id} className="flex items-start gap-2 group">
                      <span
                        className="w-2 h-2 rounded-full mt-1.5 shrink-0 flex-shrink-0 transition-transform"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[var(--ink-solid)] truncate">{d.label}</span>
                          <span className={`font-mono text-[10px] font-bold ${color === 'var(--match-green)' ? 'text-[var(--match-green)]' : color === 'var(--gap-ochre)' ? 'text-[var(--gap-ochre)]' : 'text-[var(--vermilion)]'}`}>
                            {d.value}%
                          </span>
                        </div>
                        <span className="text-[var(--ink-muted)] truncate block">{d.detail}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        ) : (
          /* Donut / Pie Chart Mode */
          <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
            <div className="flex flex-col items-center justify-center p-4">
              <div className="relative" style={{ width: DONUT_SIZE, height: DONUT_SIZE }}>
                {/* Background track */}
                <svg width={DONUT_SIZE} height={DONUT_SIZE} viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`} aria-hidden="true">
                  <circle
                    cx={DONUT_SIZE / 2}
                    cy={DONUT_SIZE / 2}
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="var(--paper-border)"
                    strokeWidth={DONUT_STROKE}
                  />
                </svg>

                {/* Segments */}
                <svg width={DONUT_SIZE} height={DONUT_SIZE} viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`} role="img" aria-label={`Donut chart showing score distribution. Overall: ${analysis.overall}%`}>
                  {donutSegments.map((seg, i) => (
                    <g
                      key={seg.id}
                      role="graphics-symbol"
                      aria-label={`${seg.label}: ${seg.value}%`}
                      onMouseEnter={() => setHoveredIndex(i)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onFocus={() => setFocusedIndex(i)}
                      onBlur={() => setFocusedIndex(null)}
                      onKeyDown={(e) => handleKeyDown(e, i)}
                      tabIndex={0}
                      style={{
                        cursor: 'pointer'
                      }}
                    >
                      <path
                        d={seg.d}
                        fill={seg.color}
                        opacity={hoveredIndex === i || focusedIndex === i ? 1 : 0.85}
                        stroke="var(--paper-surface)"
                        strokeWidth={1}
                        filter="drop-shadow(0 1px 2px rgba(0,0,0,0.1))"
                        style={{
                          transformOrigin: `${DONUT_SIZE / 2}px ${DONUT_SIZE / 2}px`,
                          transition: prefersReducedMotion ? 'none' : 'opacity 150ms ease, transform 150ms ease',
                          transform: (hoveredIndex === i || focusedIndex === i) ? 'scale(1.02)' : 'scale(1)'
                        }}
                      />
                    </g>
                  ))}
                </svg>

                {/* Center Score */}
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
                  style={{
                    width: DONUT_SIZE - DONUT_STROKE,
                    height: DONUT_SIZE - DONUT_STROKE,
                    borderRadius: '50%'
                  }}
                >
                  <span className="font-serif text-3xl sm:text-4xl font-bold text-[var(--ink-solid)]">
                    {analysis.overall}%
                  </span>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">Overall</span>
                </div>
              </div>

              {/* Hover/Focus Detail */}
              {(hoveredIndex !== null || focusedIndex !== null) && (() => {
                const idx = hoveredIndex !== null ? hoveredIndex : (focusedIndex ?? 0);
                const seg = chartData[idx];
                const color = getScoreColor(seg.value);
                return (
                  <div
                    className="mt-4 p-3 border paper-border rounded-lg bg-[var(--paper-subtle)] min-w-[200px] text-center animate-in fade-in duration-150"
                    role="status"
                    aria-live="polite"
                  >
                    <span className="font-mono text-xs text-[var(--ink-muted)]">Selected</span>
                    <div className="flex items-center justify-center gap-2 mt-1">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
                      <span className="font-serif text-lg font-bold text-[var(--ink-solid)]">{seg.label}</span>
                    </div>
                    <div className="text-sm font-mono font-bold mt-1" style={{ color }}>
                      {seg.value}%
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">{seg.detail}</span>
                  </div>
                );
              })()}
            </div>

            {/* Legend Panel */}
            <aside className="space-y-3 p-4 border paper-border rounded-lg bg-[var(--paper-subtle)]" aria-label="Score distribution legend">
              <h4 className="font-serif text-sm font-bold text-[var(--ink-solid)] mb-2">Score Distribution</h4>
              <div className="space-y-2 text-xs">
                {chartData.map((d) => {
                  const color = getScoreColor(d.value);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      className={`w-full text-left p-2 rounded-lg border transition group flex items-center gap-2 ${
                        (hoveredIndex === chartData.indexOf(d) || focusedIndex === chartData.indexOf(d))
                          ? 'bg-[var(--paper-surface)] border-[var(--ink-muted)]/30'
                          : 'border-transparent hover:border-[var(--paper-border)]'
                      }`}
                      onMouseEnter={() => setHoveredIndex(chartData.indexOf(d))}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onFocus={() => setFocusedIndex(chartData.indexOf(d))}
                      onBlur={() => setFocusedIndex(null)}
                      onKeyDown={(e) => handleKeyDown(e, chartData.indexOf(d))}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0 flex-shrink-0 border border-[var(--paper-border)]"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[var(--ink-solid)] truncate">{d.label}</span>
                          <span className={`font-mono text-[10px] font-bold ${color === 'var(--match-green)' ? 'text-[var(--match-green)]' : color === 'var(--gap-ochre)' ? 'text-[var(--gap-ochre)]' : 'text-[var(--vermilion)]'}`}>
                            {d.value}%
                          </span>
                        </div>
                        <span className="text-[var(--ink-muted)] truncate block text-[10px]">{d.detail}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Color Key */}
              <div className="pt-3 border-t paper-border space-y-1.5 text-[10px] font-mono text-[var(--ink-faint)]">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border border-[var(--paper-border)]" style={{ backgroundColor: 'var(--match-green)' }} aria-hidden="true" />
                  <span>Strong (80%+)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border border-[var(--paper-border)]" style={{ backgroundColor: 'var(--gap-ochre)' }} aria-hidden="true" />
                  <span>Caution (65-79%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border border-[var(--paper-border)]" style={{ backgroundColor: 'var(--vermilion)' }} aria-hidden="true" />
                  <span>Weak (below 65%)</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </article>
  );
};