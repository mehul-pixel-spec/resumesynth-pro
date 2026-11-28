import React, { useState, useEffect, useMemo, useRef } from 'react';
import { X, Copy, Trash2, RefreshCw, LayoutTemplate, Plus, Check } from 'lucide-react';
import { countWords, countBullets } from '../utils/atsEngine';
import { PRESETS } from '../data/presets';

interface ResumeEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeText: string;
  onSave: (val: string) => void;
}

export const ResumeEditorModal: React.FC<ResumeEditorModalProps> = ({
  isOpen,
  onClose,
  resumeText,
  onSave
}) => {
  const [localText, setLocalText] = useState(resumeText);
  const [copied, setCopied] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);

  // Sync with prop when opened
  useEffect(() => {
    if (isOpen) {
      setLocalText(resumeText);
      setShowDiscardConfirm(false);
    }
  }, [isOpen, resumeText]);

  // Focus first focusable element or textarea
  useEffect(() => {
    if (isOpen) {
      const textarea = dialogRef.current?.querySelector('textarea') as HTMLTextAreaElement;
      textarea?.focus();
    }
  }, [isOpen]);

  // Handle ESC keyboard shortcut and focus trap
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        if (showDiscardConfirm) {
          setShowDiscardConfirm(false);
        } else {
          const hasUnsaved = localText !== resumeText;
          if (hasUnsaved) {
            setShowDiscardConfirm(true);
          } else {
            const triggerBtn = triggerButtonRef.current;
            if (triggerBtn) {
              onSave(localText);
              triggerBtn.focus();
            } else {
              onClose();
            }
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, localText, resumeText, onSave, onClose, showDiscardConfirm]);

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
  }, [isOpen, triggerButtonRef]);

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
  const bulletCount = useMemo(() => countBullets(localText), [localText]);
  const charCount = localText.length;
  const hasUnsavedChanges = localText !== resumeText;

  const handleAppendSection = (sectionName: string) => {
    const template = `\n\n## ${sectionName}\n* `;
    setLocalText(prev => prev.trim() + template);
  };

  const handleAppendStarBullet = () => {
    const bullet = `\n* Architected scalable microservices with Docker & CI/CD pipelines, increasing system throughput by 35% and reducing latency by 45%.`;
    setLocalText(prev => prev.trim() + bullet);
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

  const handleLoadSampleResume = (presetKey: string) => {
    const preset = PRESETS[presetKey];
    if (preset) {
      setLocalText(preset.resume);
    }
  };

  const handleDiscard = () => {
    setLocalText(resumeText);
    setShowDiscardConfirm(false);
    const triggerBtn = triggerButtonRef.current;
    if (triggerBtn) {
      triggerBtn.focus();
    }
    onClose();
  };

  const handleCancelEdit = () => {
    setShowDiscardConfirm(false);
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
      aria-labelledby="resume-modal-title"
      aria-describedby="resume-modal-desc"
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
                Expanded Editor · Candidate Resume
              </span>
            </div>
            <h3 id="resume-modal-title" className="font-serif text-xl sm:text-2xl font-bold text-[var(--ink-solid)]">
              Your Resume & Experience
            </h3>
            <p id="resume-modal-desc" className="text-xs text-[var(--ink-muted)]">
              Edit your work history, achievements, projects, and technical skills before running the audit.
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
              onClick={() => {
                const hasUnsaved = localText !== resumeText;
                if (hasUnsaved) {
                  setShowDiscardConfirm(true);
                } else {
                  onClose();
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-[var(--vermilion)] hover:opacity-95 text-white font-mono text-xs uppercase tracking-wider font-bold transition flex items-center gap-2 cursor-pointer shadow-sm active:scale-95"
              aria-label="Close dialog (Escape)"
              title="Close (Escape)"
            >
              <span>Close</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Discard Confirmation Dialog */}
        {showDiscardConfirm && (
          <div role="alertdialog" aria-modal="true" className="absolute inset-0 z-10 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="relative bg-[var(--paper-surface)] border paper-border rounded-xl p-6 max-w-sm w-full">
              <h4 className="font-serif text-lg font-bold text-[var(--ink-solid)] mb-2">
                Unsaved Changes
              </h4>
              <p className="text-xs text-[var(--ink-muted)] mb-4">
                You have unsaved changes. What would you like to do?
              </p>
              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2 border paper-border text-xs font-mono text-[var(--ink-solid)] hover:bg-[var(--paper-surface)] transition"
                >
                  Keep editing
                </button>
                <button
                  type="button"
                  onClick={handleDiscard}
                  className="px-4 py-2 rounded-xl text-xs font-mono text-white bg-[var(--gap-ochre)] hover:opacity-95 transition"
                >
                  Discard changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toolbar & Live Statistics */}
        <div className="px-6 py-2.5 border-b paper-border flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[var(--ink-muted)]">
          {/* Quick Insert & Tools */}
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
              onClick={handleAppendStarBullet}
              className="px-3 py-1.5 rounded-lg border paper-border text-[var(--vermilion)] bg-[var(--vermilion-subtle)] hover:opacity-95 transition flex items-center gap-1.5 cursor-pointer"
              title="Insert optimized STAR impact bullet"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ STAR Bullet</span>
            </button>

            {/* Section Starters */}
            <div className="flex items-center gap-1 pl-2 border-l paper-border">
              <span className="text-xs text-[var(--ink-faint)] flex items-center gap-1.5">
                <LayoutTemplate className="w-3.5 h-3.5" />
                Section:
              </span>
              <button
                type="button"
                onClick={() => handleAppendSection('Experience')}
                className="px-2 py-0.5 rounded text-xs hover:bg-[var(--paper-surface)] font-medium"
              >
                Experience
              </button>
              <button
                type="button"
                onClick={() => handleAppendSection('Skills')}
                className="px-2 py-0.5 rounded text-xs hover:bg-[var(--paper-surface)] font-medium"
              >
                Skills
              </button>
              <button
                type="button"
                onClick={() => handleAppendSection('Projects')}
                className="px-2 py-0.5 rounded text-xs hover:bg-[var(--paper-surface)] font-medium"
              >
                Projects
              </button>
              <button
                type="button"
                onClick={() => handleAppendSection('Education')}
                className="px-2 py-0.5 rounded text-xs hover:bg-[var(--paper-surface)] font-medium"
              >
                Education
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyText}
              className="px-2.5 py-1.5 rounded-lg border paper-border hover:bg-[var(--paper-surface)] transition flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[var(--match-green)]" /> : <Copy className="w-3.5 h-3.5 text-[var(--ink-faint)]" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Metrics Pill */}
          <div className="flex items-center gap-3">
            <span>{bulletCount} bullets</span>
            <span className="text-[var(--rule-strong)]">|</span>
            <span>{wordCount} words</span>
            <span className="text-[var(--rule-strong)]">|</span>
            <span>{charCount} chars</span>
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
          <label htmlFor="resume-textarea-modal" className="sr-only">Candidate Resume</label>
          <textarea
            id="resume-textarea-modal"
            value={localText}
            onChange={(e) => setLocalText(e.target.value)}
            placeholder="Paste your markdown resume, job history, and technical achievements here..."
            className="w-full flex-1 p-5 rounded-lg bg-transparent border paper-border text-xs font-mono text-[var(--ink-solid)] leading-relaxed resize-none focus:outline-none focus:border-[var(--vermilion)] focus:ring-1 focus:ring-[var(--vermilion)] overflow-y-auto"
            autoFocus
          />
        </div>

        {/* Footer: Guidance + Save State */}
        <div className="px-6 py-3.5 border-t paper-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs font-mono text-[var(--ink-muted)]">
            <span>Your draft stays in this browser.</span>
            {hasUnsavedChanges && (
              <span className="text-[var(--gap-ochre)] font-bold">● Unsaved changes</span>
            )}
          </div>

          <div className="text-xs font-mono text-[var(--ink-faint)]">
            Press <kbd className="px-1.5 py-0.5 rounded bg-[var(--paper-subtle)] border paper-border text-[var(--ink-solid)] text-[10px]">Enter</kbd> to save
          </div>
        </div>
      </div>
    </div>
  );
}