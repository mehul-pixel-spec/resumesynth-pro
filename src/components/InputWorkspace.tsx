import React, { useState, useRef } from 'react';
import { Upload, X, FileCheck, ArrowRight, AlertCircle, Maximize2, ExternalLink, Sparkles, SlidersHorizontal, BookOpen } from 'lucide-react';
import { countWords, countBullets } from '../utils/atsEngine';
import { JobDescriptionModal } from './JobDescriptionModal';
import { ResumeEditorModal } from './ResumeEditorModal';

interface InputWorkspaceProps {
  jobDescription: string;
  onJobDescriptionChange: (val: string) => void;
  resumeText: string;
  onResumeChange: (val: string) => void;
  targetRole: string;
  onTargetRoleChange: (val: string) => void;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
}

export const InputWorkspace: React.FC<InputWorkspaceProps> = ({
  jobDescription,
  onJobDescriptionChange,
  resumeText,
  onResumeChange,
  targetRole,
  onTargetRoleChange,
  onRunAnalysis,
  isAnalyzing
}) => {
  const [fileError, setFileError] = useState<string | null>(null);
  const [isJdModalOpen, setIsJdModalOpen] = useState(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);

  const jdWords = countWords(jobDescription);
  const resumeWords = countWords(resumeText);
  const resumeBullets = countBullets(resumeText);

  const hasJd = jobDescription.trim().length > 0;
  const hasResume = resumeText.trim().length > 0;
  const canAudit = hasJd && hasResume;

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    setFileError(null);

    if (!/\.(pdf|docx?|txt|md)$/i.test(file.name)) {
      setFileError("Supported formats: PDF, DOCX, TXT, or Markdown.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFileError("File exceeds 10 MB limit.");
      return;
    }

    if (/\.(txt|md)$/i.test(file.name)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (content) onResumeChange(content);
      };
      reader.readAsText(file);
    }
  };

  const handleAuditClick = () => {
    if (!canAudit) return;
    onRunAnalysis();
    // Scroll to audit ledger / diagnostic results after a brief processing state
    setTimeout(() => {
      const ledger = document.getElementById('ats-ledger') || document.getElementById('vocabulary-matrix');
      if (ledger) {
        ledger.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 400);
  };

  return (
    <section id="my-resume" aria-labelledby="workbench-heading" className="space-y-6 mb-14">

      {/* Unified Resume Analysis Workspace Card */}
      <div className="border paper-border paper-surface flex flex-col shadow-sm">

        {/* Workspace Header */}
        <div className="p-5 sm:p-6 border-b paper-border flex flex-wrap items-center justify-between gap-4 bg-[var(--paper-subtle)]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--workspace-accent)] font-bold">
                Career Inputs
              </span>
              <span className="text-[var(--ink-faint)]">·</span>
              <span className="font-mono text-xs text-[var(--ink-muted)]">
                Local Sandbox Privacy
              </span>
            </div>
            <h2 id="workbench-heading" className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink-solid)]">
              Resume Analysis Workspace
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
              Compare your experience against a specific role before running the audit. Your draft stays in this browser.
            </p>
          </div>

          {/* Workspace Header Actions / Status & Audit Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Inline validation status */}
            {!canAudit && (
              <div aria-live="polite" className="flex items-center gap-1.5 text-xs font-mono text-[var(--gap-ochre)] bg-[var(--gap-ochre-subtle)] px-2.5 py-1.5 border border-[var(--gap-ochre)]/30">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{!hasJd && !hasResume ? 'Add job description & resume' : !hasJd ? 'Add job description' : 'Add resume'}</span>
              </div>
            )}

            {canAudit && (
              <div aria-live="polite" className="flex items-center gap-1.5 text-xs font-mono text-[var(--workspace-accent)] bg-[var(--workspace-accent-subtle)] px-2.5 py-1.5 border border-[var(--workspace-accent)]/30">
                <FileCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Ready to audit</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleAuditClick}
              disabled={!canAudit || isAnalyzing}
              style={{
                backgroundColor: canAudit ? 'var(--workspace-accent)' : undefined,
                color: canAudit ? 'var(--workspace-accent-contrast)' : undefined
              }}
              className={`px-6 py-3 font-mono text-xs uppercase tracking-wider font-bold transition flex items-center gap-2 cursor-pointer shadow-sm active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
                !canAudit ? 'bg-[var(--paper-subtle)] border paper-border text-[var(--ink-faint)]' : 'hover:opacity-95'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <span className="animate-spin text-sm">⟳</span>
                  <span>Auditing Signals...</span>
                </>
              ) : (
                <>
                  <span>Run Deep ATS Audit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Inner Two-Column Editor Grid with Vertical Divider on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x paper-border">

          {/* Left Column: Job Description Dossier */}
          <div className="p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  style={{ borderColor: 'var(--workspace-accent)', color: 'var(--workspace-accent)' }}
                  className="font-mono text-xs font-bold bg-[var(--workspace-accent-subtle)] border px-2 py-0.5"
                >
                  01
                </span>
                <h3 className="font-serif text-base sm:text-lg font-bold text-[var(--ink-solid)]">
                  Target Job Description
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-[var(--ink-muted)] bg-[var(--paper-subtle)] border paper-border px-2 py-0.5">
                  {jdWords} words
                </span>
                <button
                  type="button"
                  onClick={() => setIsJdModalOpen(true)}
                  className="p-1.5 border paper-border hover:bg-[var(--paper-subtle)] text-[var(--ink-solid)] text-xs cursor-pointer transition"
                  title="Open Expanded Job Studio"
                  aria-label="Open Expanded Job Studio"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p id="jd-desc" className="text-xs text-[var(--ink-muted)]">
              Paste target job post, role requirements, and technical prerequisites.
            </p>

            <div className="flex-1 flex flex-col space-y-3">
              <label htmlFor="jd-textarea" className="sr-only">Target Job Description</label>
              <textarea
                id="jd-textarea"
                value={jobDescription}
                onChange={(e) => onJobDescriptionChange(e.target.value)}
                aria-describedby="jd-desc"
                placeholder="Paste exact job requirements, qualifications, and role responsibilities here..."
                style={{ '--tw-ring-color': 'var(--workspace-accent)' } as React.CSSProperties}
                className="w-full flex-1 min-h-[300px] p-4 bg-transparent border paper-border text-xs font-mono text-[var(--ink-solid)] leading-relaxed focus:border-[var(--workspace-accent)] outline-none resize-y"
              />

              <div className="flex items-center justify-between text-xs font-mono text-[var(--ink-muted)] pt-2 border-t paper-border">
                <span>{hasJd ? `${jdWords} words indexed` : 'Awaiting job description...'}</span>
                {hasJd && (
                  <button
                    type="button"
                    onClick={() => onJobDescriptionChange('')}
                    className="hover:text-[var(--workspace-accent)] cursor-pointer"
                  >
                    [Clear]
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Candidate Resume Corpus */}
          <div className="p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  style={{ borderColor: 'var(--workspace-accent)', color: 'var(--workspace-accent)' }}
                  className="font-mono text-xs font-bold bg-[var(--workspace-accent-subtle)] border px-2 py-0.5"
                >
                  02
                </span>
                <h3 className="font-serif text-base sm:text-lg font-bold text-[var(--ink-solid)]">
                  Your Resume & Experience
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-[var(--ink-muted)] bg-[var(--paper-subtle)] border paper-border px-2 py-0.5">
                  {resumeWords} words · {resumeBullets} bullets
                </span>
                <button
                  type="button"
                  onClick={() => setIsResumeModalOpen(true)}
                  className="p-1.5 border paper-border hover:bg-[var(--paper-subtle)] text-[var(--ink-solid)] text-xs cursor-pointer transition"
                  title="Open Full Resume Studio"
                  aria-label="Open Full Resume Studio"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p id="resume-desc" className="text-xs text-[var(--ink-muted)]">
              Your professional history, architecture bullets, and technical skills.
            </p>

            <div className="flex-1 flex flex-col space-y-3">
              {fileError && (
                <div role="alert" className="p-2 border border-red-300 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-mono flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{fileError}</span>
                </div>
              )}

              <label htmlFor="resume-textarea" className="sr-only">Candidate Resume Content</label>
              <textarea
                id="resume-textarea"
                value={resumeText}
                onChange={(e) => onResumeChange(e.target.value)}
                aria-describedby="resume-desc"
                placeholder="Paste raw resume text or upload a file below..."
                style={{ '--tw-ring-color': 'var(--workspace-accent)' } as React.CSSProperties}
                className="w-full flex-1 min-h-[300px] p-4 bg-transparent border paper-border text-xs font-mono text-[var(--ink-solid)] leading-relaxed focus:border-[var(--workspace-accent)] outline-none resize-y"
              />

              {/* Upload & Clear Strip */}
              <div className="flex flex-wrap items-center justify-between text-xs font-mono text-[var(--ink-muted)] pt-2 border-t paper-border gap-2">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 underline underline-offset-2 hover:text-[var(--workspace-accent)] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload .txt/.md/.pdf</span>
                    <input
                      type="file"
                      accept=".pdf,.docx,.doc,.txt,.md"
                      className="sr-only"
                      onChange={(e) => handleFileUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>

                {hasResume && (
                  <button
                    type="button"
                    onClick={() => onResumeChange('')}
                    className="hover:text-[var(--workspace-accent)] cursor-pointer"
                  >
                    [Clear]
                  </button>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Unified Workspace Footer */}
        <div className="p-4 sm:p-5 border-t paper-border bg-[var(--paper-subtle)] flex flex-wrap items-center justify-between text-xs font-mono text-[var(--ink-muted)] gap-4">
          <div className="flex items-center gap-4">
            <span>Total Corpus: <strong className="text-[var(--ink-solid)]">{jdWords + resumeWords} words</strong></span>
            <span className="text-[var(--rule-strong)]">|</span>
            <span>Analyzed against Strict Vector Model</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[var(--workspace-accent)] font-bold">■ Local Client Sandbox</span>
          </div>
        </div>

      </div>

      {/* Modal Dialog Portals */}
      <JobDescriptionModal
        isOpen={isJdModalOpen}
        onClose={() => setIsJdModalOpen(false)}
        jobDescription={jobDescription}
        onSave={onJobDescriptionChange}
      />

      <ResumeEditorModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
        resumeText={resumeText}
        onSave={onResumeChange}
      />

    </section>
  );
};
