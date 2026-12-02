import React, { useState, useEffect, useMemo, useRef } from 'react';
import { X, Trash2, RefreshCw, Copy, Tag, LayoutTemplate } from 'lucide-react';
import { countWords } from '../utils/atsEngine';
import { PRESETS } from '../data/presets';

interface JobDescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobDescription: string;
  onSave: (val: string) => void;
}

export const JobDescriptionModal: React.FC<JobDescriptionModalProps> = ({
  isOpen,
  onClose,
  jobDescription,
  onSave
}) => {
  const [localText, setLocalText] = useState(jobDescription);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);

  // Sync with prop when opened
  useEffect(() => {
    if (isOpen) {
      setLocalText(jobDescription);
    }
  }, [isOpen, jobDescription]);

  // Focus first focusable element or textarea
  useEffect(() => {
    if (isOpen) {
      const textarea = dialogRef.current?.querySelector('textarea') as HTMLTextAreaElement;
      textarea?.focus();
    }
  }, [isOpen]);

  // Handle ESC keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        // Allow ESC to close without warning
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Trap focus in dialog
  useEffect(() => {
    if (!isOpen) return;
    const handleFocusTrap = (e: FocusEvent) => {
      if (!dialogRef.current?.contains(e.target as Node)) {
        e.preventDefault();
        const focusable = triggerButtonRef.current || dialogRef.current?.querySelector('button');
        (focusable as HTMLElement | null)?.focus();
      }
    };
    document.addEventListener('focusin', handleFocusTrap);
    return () => document.removeEventListener('focusin', handleFocusTrap);
  }, [isOpen]);

  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const wordCount = useMemo(() => countWords(localText), [localText]);
  const charCount = localText.length;
  const readTimeMinutes = Math.max(1, Math.round(wordCount / 200));

  // Quick live extraction of prominent tech keywords in JD
  const detectedKeywords = useMemo(() => {
    if (!localText.trim()) return [];
    const techPatterns = [
      'react', 'typescript', 'javascript', 'python', 'java', 'golang', 'go', 'rust', 'c\\+\\+', 'c#',
      'node', 'express', 'django', 'fastapi', 'spring', 'graphql', 'rest', 'api', 'microservices',
      'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'terraform', 'ci/cd', 'sql', 'postgresql', 'mysql',
      'mongodb', 'redis', 'kafka', 'git', 'linux', 'testing', 'jest', 'agile', 'scrum'
    ];
    const found = new Set<string>();
    const lower = localText.toLowerCase();
    techPatterns.forEach(pattern => {
      const regex = new RegExp(`\\b${pattern}\\b`, 'i');
      if (regex.test(lower)) {
        found.add(pattern.replace(/\\+\\+/g, '++'));
      }
    });
    return Array.from(found).slice(0, 12);
  }, [localText]);

  const handleCleanWhitespace = () => {
    const cleaned = localText
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    setLocalText(cleaned);
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setLocalText(prev => (prev.trim() ? `${prev}\n\n${text}` : text));
      }
    } catch (err) {
      console.error('Clipboard paste error:', err);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(localText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoadTemplate = (presetKey: string) => {
    const preset = PRESETS[presetKey];
    if (preset) {
      setLocalText(preset.jd);
    }
  };

  const handleSaveAndClose = () => {
    onSave(localText);
    onClose();
  };

  const handleClose = () => {
    onSave(localText);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="jd-modal-title"
      aria-describedby="jd-modal-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-xl border paper-border paper-surface shadow-xl overflow-hidden"
      >
        {/* Header - Editorial Eyebrow + Heading */}
        <div className="px-6 py-4 border-b paper-border flex items-center justify-between gap-4 bg-[var(--paper-subtle)]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)]">
                Expanded Editor · Job Specification
              </span>
            </div>
            <h3 id="jd-modal-title" className="font-serif text-xl sm:text-2xl font-bold text-[var(--ink-solid)]">
              Job Description & Competence Spec
            </h3>
            <p id="jd-modal-desc" className="text-xs text-[var(--ink-muted)]">
              Paste the complete job post to ensure precise keyword extraction and role alignment scoring.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              ref={triggerButtonRef}
              onClick={handleSaveAndClose}
              className="px-5 py-2.5 border paper-border text-xs font-mono text-[var(--ink-solid)] hover:bg-[var(--paper-surface)] transition"
              title="Save and close"
            >
              Save
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl bg-[var(--vermilion)] hover:opacity-95 text-white font-mono text-xs uppercase tracking-wider font-bold transition flex items-center gap-2 cursor-pointer shadow-sm active:scale-95"
              aria-label="Close dialog (Escape)"
              title="Close (Escape)"
            >
              <span>Close</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Toolbar & Live Statistics */}
        <div className="px-6 py-2.5 border-b paper-border flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[var(--ink-muted)]">
          {/* Quick Tools */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePasteFromClipboard}
              className="px-3 py-1.5 rounded-lg border paper-border hover:bg-[var(--paper-surface)] transition flex items-center gap-1.5 cursor-pointer"
              title="Paste from clipboard"
            >
              <Copy className="w-3.5 h-3.5 text-[var(--vermilion)]" />
              <span>Paste Clipboard</span>
            </button>

            <button
              type="button"
              onClick={handleCleanWhitespace}
              className="px-3 py-1.5 rounded-lg border paper-border hover:bg-[var(--paper-surface)] transition flex items-center gap-1.5 cursor-pointer"
              title="Clean formatting and excessive whitespace"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[var(--ink-faint)]" />
              <span>Clean</span>
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="px-3 py-1.5 rounded-lg border paper-border hover:bg-[var(--paper-surface)] transition flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? (
                <span className="text-[var(--match-green)]">✓ Copied</span>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[var(--ink-faint)]" />
                  <span>Copy</span>
                </>
              )}
            </button>

            {/* Sample Templates Dropdown */}
            <div className="flex items-center gap-1 pl-2 border-l paper-border">
              <span className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5">
                <LayoutTemplate className="w-3.5 h-3.5" /> Sample:
              </span>
              <button
                type="button"
                onClick={() => handleLoadTemplate('backend')}
                className="px-2 py-0.5 rounded text-xs hover:bg-[var(--paper-surface)] font-medium"
              >
                Backend
              </button>
              <button
                type="button"
                onClick={() => handleLoadTemplate('data')}
                className="px-2 py-0.5 rounded text-xs hover:bg-[var(--paper-surface)] font-medium"
              >
                Data
              </button>
              <button
                type="button"
                onClick={() => handleLoadTemplate('fullstack')}
                className="px-2 py-0.5 rounded text-xs hover:bg-[var(--paper-surface)] font-medium"
              >
                Fullstack
              </button>
            </div>
          </div>

          {/* Metrics Pill */}
          <div className="flex items-center gap-3">
            <span>{wordCount} words</span>
            <span className="text-[var(--rule-strong)]">|</span>
            <span>{charCount} chars</span>
            <span className="text-[var(--rule-strong)]">|</span>
            <span>~{readTimeMinutes} min read</span>
            {localText.trim() && (
              <button
                type="button"
                onClick={() => setLocalText('')}
                className="hover:text-[var(--gap-ochre)] cursor-pointer"
                title="Clear all text"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Central Editor Area */}
        <div className="flex-1 flex flex-col p-6 min-h-0 overflow-hidden">
          <label htmlFor="jd-textarea-modal" className="sr-only">Target Job Description</label>
          <textarea
            id="jd-textarea-modal"
            value={localText}
            onChange={(e) => setLocalText(e.target.value)}
            placeholder="Paste your target job requirements, qualifications, and role responsibilities here..."
            className="w-full flex-1 p-5 rounded-lg bg-transparent border paper-border text-xs font-mono text-[var(--ink-solid)] leading-relaxed resize-none focus:outline-none focus:border-[var(--vermilion)] focus:ring-1 focus:ring-[var(--vermilion)] overflow-y-auto"
            ref={(el) => { if (el && isOpen) el.focus(); }}
          />
        </div>

        {/* Footer: Detected Keywords Rail */}
        <div className="px-6 py-3.5 border-t paper-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto py-0.5">
            <span className="text-xs font-mono text-[var(--ink-muted)] flex items-center gap-1.5 shrink-0">
              <Tag className="w-3.5 h-3.5" />
              Detected Terms ({detectedKeywords.length}):
            </span>
            {detectedKeywords.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {detectedKeywords.map(kw => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-[var(--vermilion-subtle)] border border-[var(--vermilion)]/30 text-[var(--vermilion)] uppercase tracking-wide"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-xs font-mono text-[var(--ink-faint)] italic">
                Paste a job posting above to preview detected technologies.
              </span>
            )}
          </div>

          <div className="text-xs font-mono text-[var(--ink-faint)]">
            Press <kbd className="px-1.5 py-0.5 rounded bg-[var(--paper-subtle)] border paper-border text-[var(--ink-solid)] text-[10px]">Enter</kbd> to save
          </div>
        </div>
      </div>
    </div>
  );
};