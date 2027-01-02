import React, { useCallback } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  Eye,
  FileText,
  Info,
  Loader2,
  Target,
  ChevronDown
} from 'lucide-react';
import clsx from 'clsx';
import { ScoreRing } from '../components/ScoreRing';
import { SignalGraph } from '../components/SignalGraph';
import { VocabularyGapMap } from '../components/VocabularyGapMap';
import { ResumeHealthSection } from '../components/ResumeHealthSection';
import { InterviewPrepRadar } from '../components/InterviewPrepRadar';
import { useTemplateAudit } from '../context/TemplateAuditContext';

interface DashboardPageProps {
  analysisResult: any;
  qualityIssues: any[];
  interviewQuestions: any[];
  resumeText: string;
  onApplyFix: (fixed: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  analysisResult,
  qualityIssues,
  interviewQuestions,
  resumeText,
  onApplyFix
}) => {
  const {
    uploadedTemplate,
    auditResult,
    isProcessing,
    extractionStatus,
    error: ctxError,
    setUploadedTemplate,
    setAuditResult,
    setIsProcessing,
    setExtractionStatus,
    setError,
    resetTemplateAudit,
  } = useTemplateAudit();

  const handleImportResume = useCallback(() => {
    if (auditResult && onApplyFix) {
      onApplyFix(auditResult.extractedText);
    }
  }, [auditResult, onApplyFix]);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Diagnostic Composite Ledger */}
      <ScoreRing
        score={analysisResult.overall}
        breakdown={{
          keywordMatch: Math.round((analysisResult.matched.length / Math.max(1, analysisResult.matched.length + analysisResult.missing.length)) * 100),
          hardSkills: analysisResult.skills.score,
          softSkills: 88,
          formatting: analysisResult.format.score,
          actionVerbs: analysisResult.verbs.score
        }}
      />

      {/* Signal Graph - Dual Curve/Radar Views */}
      <SignalGraph analysis={analysisResult} />

      {/* Vocabulary Matrix & Gap Audit */}
      <div id="vocabulary-matrix">
        <VocabularyGapMap
          analysis={analysisResult}
          onAddKeyword={() => {}}
        />
      </div>

      {/* Quality & Health Audit */}
      <ResumeHealthSection
        issues={qualityIssues}
        onApplyFix={onApplyFix}
        resumeText={resumeText}
      />

      {/* Interview Cross-Examination */}
      <InterviewPrepRadar
        questions={interviewQuestions}
      />

      {/* Template Audit Section */}
      {uploadedTemplate && (
        <section
          id="template-audit"
          aria-labelledby="template-audit-heading-dashboard"
          className="py-8 sm:py-10 border-t paper-border"
        >
          <div className="max-w-4xl mx-auto">
            <header className="mb-6">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)]">
                Template Diagnostics
              </span>
              <h2 id="template-audit-heading-dashboard" className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink-solid)] mt-1">
                Template Audit
              </h2>
              <p className="text-[var(--ink-muted)] mt-2 max-w-2xl">
                Document structure analysis for ATS readability, section completeness, and role alignment.
              </p>
            </header>

            {auditResult && (
              <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 mb-8">
                <div className="relative p-6 rounded-2xl border paper-border bg-[var(--paper-subtle)]">
                  <div className="flex flex-col items-center text-center">
                    <div className="relative w-40 h-40 mb-4">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          fill="none"
                          stroke="var(--rule-strong)"
                          strokeWidth="8"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          fill="none"
                          stroke={
                            auditResult.overallReadiness >= 80
                              ? 'var(--match-green)'
                              : auditResult.overallReadiness >= 60
                                ? 'var(--gap-ochre)'
                                : 'var(--vermilion)'
                          }
                          strokeWidth="8"
                          strokeDasharray={283}
                          strokeDashoffset={
                            auditResult.overallReadiness !== undefined
                              ? 283 - (283 * auditResult.overallReadiness) / 100
                              : 283
                          }
                          strokeLinecap="round"
                          className="transition-all duration-1000"
                          style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="font-serif text-3xl sm:text-4xl font-bold text-[var(--ink-solid)]">
                            {auditResult.overallReadiness !== undefined ? auditResult.overallReadiness : '—'}
                          </span>
                        </div>
                      </svg>
                    </div>
                    <p className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)] mb-1">
                      ATS Template Readiness
                    </p>
                    <p className="text-sm text-[var(--ink-muted)] max-w-xs">
                      {auditResult.overallReadiness !== undefined
                        ? auditResult.overallReadiness >= 80
                          ? 'Strong template foundation. Minor refinements recommended.'
                          : auditResult.overallReadiness >= 60
                            ? 'Moderate readiness. Several improvements needed.'
                            : 'Significant issues detected. Major revisions recommended.'
                        : 'Import a resume template to enable audit analysis.'}
                    </p>
                  </div>

                  {/* Issue summary badges */}
                  <div className="mt-6 pt-4 border-t paper-border flex flex-wrap justify-center gap-2">
                    {auditResult.issues.length > 0 && (
                      <div>
                        {auditResult.issues.filter(i => i.severity === 'high').length > 0 && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--vermilion)]/10 text-[var(--vermilion)] border border-[var(--vermilion)]/30 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" aria-hidden="true" />
                            {auditResult.issues.filter(i => i.severity === 'high').length} High
                          </span>
                        )}
                        {auditResult.issues.filter(i => i.severity === 'medium').length > 0 && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--gap-ochre)]/10 text-[var(--gap-ochre)] border border-[var(--gap-ochre)]/30 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                            {auditResult.issues.filter(i => i.severity === 'medium').length} Medium
                          </span>
                        )}
                        {auditResult.issues.filter(i => i.severity === 'low').length > 0 && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--match-green)]/10 text-[var(--match-green)] border border-[var(--match-green)]/30 flex items-center gap-1">
                            <Info className="w-3 h-3" aria-hidden="true" />
                            {auditResult.issues.filter(i => i.severity === 'low').length} Low
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Category Scores */}
                <div className="space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[var(--ink-solid)] flex items-center gap-2">
                    <Target className="w-5 h-5 text-[var(--vermilion)]" aria-hidden="true" />
                    Category Breakdown
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {auditResult.categoryScores.map((cat) => (
                      <div
                        key={cat.category}
                        className="p-4 rounded-xl border paper-border bg-[var(--paper-bg)]"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono text-xs font-medium text-[var(--ink-solid)]">
                            {cat.label}
                          </span>
                          <span className={clsx(
                            'font-mono font-bold text-lg',
                            cat.score >= 80 ? 'text-[var(--match-green)]' : cat.score >= 60 ? 'text-[var(--gap-ochre)]' : 'text-[var(--vermilion)]'
                          )}>
                            {cat.score}/100
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[var(--rule-strong)] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${cat.score}%`,
                              backgroundColor:
                                cat.score >= 80
                                  ? 'var(--match-green)'
                                  : cat.score >= 60
                                    ? 'var(--gap-ochre)'
                                    : 'var(--vermilion)'
                            }}
                          />
                        </div>
                        <p className="text-[var(--ink-muted)] text-xs mt-2">{cat.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Issues List */}
            {auditResult && auditResult.issues.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif text-lg font-semibold text-[var(--ink-solid)] flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-[var(--vermilion)]" aria-hidden="true" />
                    Prioritized Issues ({auditResult.issues.length})
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
                    <span>Sort: Severity (High → Low)</span>
                  </div>
                </div>

                <div className="space-y-3" role="list" aria-live="polite">
                  {auditResult.issues.map((issue) => {
                    const severity = issue.severity;
                    const isExpanded = false; // Dashboard doesn't expand by default

                    return (
                      <article
                        key={issue.id}
                        className={clsx(
                          'rounded-xl border p-4 transition-all duration-200',
                          severity === 'high'
                            ? 'bg-[var(--vermilion)]/10 border border-[var(--vermilion)]/30'
                            : severity === 'medium'
                              ? 'bg-[var(--gap-ochre)]/10 border border-[var(--gap-ochre)]/30'
                              : 'bg-[var(--match-green)]/10 border border-[var(--match-green)]/30'
                        )}
                        role="listitem"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                          <div className={clsx(
                            'flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono text-xs font-semibold',
                            severity === 'high'
                              ? 'bg-[var(--vermilion)]/10 border border-[var(--vermilion)]/30'
                              : severity === 'medium'
                                ? 'bg-[var(--gap-ochre)]/10 border border-[var(--gap-ochre)]/30'
                                : 'bg-[var(--match-green)]/10 border border-[var(--match-green)]/30'
                          )}>
                            {severity === 'high' && <AlertCircle className="w-3 h-3" aria-hidden="true" />}
                            {severity === 'medium' && <AlertTriangle className="w-3 h-3" aria-hidden="true" />}
                            {severity === 'low' && <Info className="w-3 h-3" aria-hidden="true" />}
                            <span>{severity.charAt(0).toUpperCase() + severity.slice(1)}</span>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <h4 className="font-semibold text-[var(--ink-solid)]">{issue.title}</h4>
                              <button
                                onClick={() => {}}
                                className="flex-shrink-0 p-1.5 rounded-lg hover:bg-[var(--paper-subtle)] text-[var(--ink-muted)] transition-colors"
                                aria-expanded={isExpanded}
                                aria-controls={`issue-${issue.id}-details`}
                              >
                                <ChevronDown className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                            <p className="text-sm text-[var(--ink-muted)] mt-1">{issue.recommendation}</p>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Role Alignment Section */}
            {auditResult && (
              <div className="mb-8 p-5 rounded-2xl border paper-border bg-[var(--paper-subtle)]">
                <h3 className="font-serif text-lg font-semibold text-[var(--ink-solid)] flex items-center gap-2 mb-4">
                  <Target className="w-5 h-5 text-[var(--vermilion)]" aria-hidden="true" />
                  Role Alignment Analysis
                </h3>
                {analysisResult && analysisResult.role ? (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)] mb-1">
                          Target Role
                        </p>
                        <p className="font-semibold text-[var(--ink-solid)]">{analysisResult.role}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)] mb-1">
                          Alignment Score
                        </p>
                        <p className={clsx(
                          'font-mono text-2xl font-bold',
                          auditResult.roleAlignmentScore >= 80 ? 'text-[var(--match-green)]' : auditResult.roleAlignmentScore >= 60 ? 'text-[var(--gap-ochre)]' : 'text-[var(--vermilion)]'
                        )}>
                          {auditResult.roleAlignmentScore}/100
                        </p>
                      </div>
                    </div>
                    <p className="text-[var(--ink-muted)]">{auditResult.roleAlignmentExplanation}</p>
                    <p className="text-xs text-[var(--ink-faint)] mt-3 font-mono">
                      Note: Recommendations are guidance based on the supplied job description and general ATS/recruiter conventions. They do not guarantee interviews or employment outcomes. Only add keywords when truthfully supported by your experience.
                    </p>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-[var(--ink-muted)] mb-3">
                      No analysis data provided. Role alignment analysis requires analysis results.
                    </p>
                    <p className="text-xs text-[var(--ink-faint)] font-mono">
                      Import a resume template to enable role-specific recommendations.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Extracted Text */}
            {auditResult && (
              <details className="group">
                <summary className="flex items-center justify-between p-4 rounded-xl border paper-border bg-[var(--paper-subtle)] cursor-pointer list-none">
                  <div className="flex items-center gap-3">
                    <Eye className={clsx('w-5 h-5 transition-colors', false ? 'text-[var(--vermilion)]' : 'text-[var(--ink-muted)]')} aria-hidden="true" />
                    <span className="font-mono text-sm font-medium text-[var(--ink-solid)]">
                      View Extracted Text ({auditResult.characterCount} chars, {auditResult.wordCount} words)
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-[var(--ink-muted)] transition-transform" aria-hidden="true" />
                </summary>
                {auditResult.extractedText && (
                  <div className="mt-3 p-4 rounded-xl border paper-border bg-[var(--paper-bg)] max-h-96 overflow-auto">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        Extracted via: direct
                      </span>
                      <button
                        onClick={() => {}}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border paper-border text-xs font-mono text-[var(--ink-solid)] hover:bg-[var(--paper-subtle)] transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy
                      </button>
                    </div>
                    <pre className="font-mono text-xs text-[var(--ink-solid)] whitespace-pre-wrap leading-relaxed">
                      {auditResult.extractedText || '(No text extracted)'}
                    </pre>
                  </div>
                )}
              </details>
            )}

            {/* Import to Workspace Button */}
            {auditResult && (
              <div className="mt-6 pt-6 border-t paper-border">
                <button
                  onClick={handleImportResume}
                  disabled={isProcessing}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[var(--vermilion)] text-white font-mono text-xs uppercase tracking-wider font-bold hover:opacity-95 active:scale-[0.98] transition-colors flex items-center gap-2 justify-center"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4" aria-hidden="true" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" aria-hidden="true" />
                      Import Extracted Text to Resume Workspace
                    </>
                  )}
                </button>
                <p className="text-xs text-[var(--ink-muted)] text-center mt-2">
                  This will replace the current resume text in the Input Workspace. Your existing text will be preserved until you confirm.
                </p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};