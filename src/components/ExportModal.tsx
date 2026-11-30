import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Download, X, FileText, Printer, ChevronDown, Check, Loader2, AlertCircle, Image } from 'lucide-react';
import { ResumeRenderer, ResumeTemplate } from './ResumeRenderer';

type ExportFormat = 'pdf' | 'jpg';
type PageSize = 'A4' | 'Letter';
type ImageQuality = 'standard' | 'high';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeText: string;
  activeTemplate: ResumeTemplate;
  targetRole: string;
  triggerButtonRef?: React.RefObject<HTMLButtonElement>;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  resumeText,
  activeTemplate,
  targetRole,
  triggerButtonRef
}) => {
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [pageSize, setPageSize] = useState<PageSize>('A4');
  const [imageQuality, setImageQuality] = useState<ImageQuality>('high');
  const [filename, setFilename] = useState('resume');
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const focusedElementRef = useRef<HTMLElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Sanitize filename
  const sanitizeFilename = useCallback((name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'resume';
  }, []);

  // Generate safe filename from target role or resume text
  useEffect(() => {
    if (targetRole) {
      setFilename(sanitizeFilename(targetRole) + '-resume');
    } else if (resumeText) {
      const firstLine = resumeText.split('\n')[0];
      setFilename(sanitizeFilename(firstLine) + '-resume');
    }
  }, [targetRole, resumeText, sanitizeFilename]);

  // Respect reduced motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Focus management
  useEffect(() => {
    if (isOpen) {
      focusedElementRef.current = document.activeElement as HTMLElement;
      const closeBtn = modalRef.current?.querySelector('button[aria-label="Close export dialog"]') as HTMLElement;
      closeBtn?.focus();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      if (focusedElementRef.current) {
        focusedElementRef.current.focus();
      } else if (triggerButtonRef?.current) {
        triggerButtonRef.current.focus();
      }
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, triggerButtonRef]);

  // Focus trap
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!isRendering) onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusableElements = modalRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusableElements || focusableElements.length === 0) return;
        const first = focusableElements[0] as HTMLElement;
        const last = focusableElements[focusableElements.length - 1] as HTMLElement;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isRendering, onClose]);

  // ESC to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isRendering) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isRendering, onClose]);

  const hasResumeContent = resumeText.trim().length > 0;

  // PDF Generation
  const generatePDF = useCallback(async () => {
    if (!previewRef.current) {
      setError('Preview element not found');
      return;
    }

    setIsRendering(true);
    setError(null);
    setRenderProgress(10);

    try {
      const { jsPDF } = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default;

      setRenderProgress(30);

      const pageWidth = pageSize === 'A4' ? 210 : 215.9; // mm
      const pageHeight = pageSize === 'A4' ? 297 : 279.4; // mm
      const margin = 15; // mm
      const contentWidth = pageWidth - margin * 2;
      const contentHeight = pageHeight - margin * 2;

      // Clone the preview element for rendering
      const clone = previewRef.current.cloneNode(true) as HTMLElement;
      clone.style.width = `${contentWidth}mm`;
      clone.style.height = 'auto';
      clone.style.position = 'absolute';
      clone.style.left = '-9999px';
      clone.style.top = '0';
      document.body.appendChild(clone);

      setRenderProgress(50);

      // Wait for layout
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: clone.scrollWidth,
        height: clone.scrollHeight
      });

      document.body.removeChild(clone);

      setRenderProgress(70);

      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * contentWidth) / canvas.width;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: pageSize
      });

      let remainingHeight = imgHeight;
      let pageIndex = 0;
      let sourceY = 0;

      while (remainingHeight > 0) {
        if (pageIndex > 0) {
          pdf.addPage();
        }

        const pageContentHeight = Math.min(contentHeight, remainingHeight);
        const sourceHeight = (pageContentHeight * canvas.width) / contentWidth;

        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvas.width;
        pageCanvas.height = sourceHeight;
        const ctx = pageCanvas.getContext('2d')!;
        ctx.drawImage(canvas, 0, sourceY, canvas.width, sourceHeight, 0, 0, canvas.width, sourceHeight);

        const pageDataUrl = pageCanvas.toDataURL('image/jpeg', imageQuality === 'high' ? 1.0 : 0.85);
        pdf.addImage(pageDataUrl, 'JPEG', margin, margin, imgWidth, pageContentHeight);

        remainingHeight -= pageContentHeight;
        sourceY += sourceHeight;
        pageIndex++;
      }

      setRenderProgress(90);

      const finalFilename = `${filename}.pdf`;
      pdf.save(finalFilename);

      setRenderProgress(100);
      setSuccessMessage(`PDF saved as "${finalFilename}"`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('PDF generation error:', err);
      setError('Failed to generate PDF. Please try again or use Print / Save as PDF.');
    } finally {
      setIsRendering(false);
      setRenderProgress(0);
    }
  }, [pageSize, imageQuality, filename]);

  // JPG Generation
  const generateJPG = useCallback(async () => {
    if (!previewRef.current) {
      setError('Preview element not found');
      return;
    }

    setIsRendering(true);
    setError(null);
    setRenderProgress(10);

    try {
      const html2canvas = (await import('html2canvas')).default;

      setRenderProgress(30);

      const pageWidth = pageSize === 'A4' ? 210 : 215.9;
      const margin = 15;
      const contentWidth = pageWidth - margin * 2;

      const clone = previewRef.current.cloneNode(true) as HTMLElement;
      clone.style.width = `${contentWidth}mm`;
      clone.style.height = 'auto';
      clone.style.position = 'absolute';
      clone.style.left = '-9999px';
      clone.style.top = '0';
      document.body.appendChild(clone);

      setRenderProgress(50);

      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(clone, {
        scale: imageQuality === 'high' ? 3 : 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: clone.scrollWidth,
        height: clone.scrollHeight
      });

      document.body.removeChild(clone);

      setRenderProgress(70);

      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * contentWidth) / canvas.width;

      // Check if multi-page
      const pageHeight = pageSize === 'A4' ? 297 : 279.4;
      const contentHeight = pageHeight - margin * 2;

      if (imgHeight <= contentHeight * 1.05) {
        // Single page
        const dataUrl = canvas.toDataURL('image/jpeg', imageQuality === 'high' ? 1.0 : 0.85);
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `${filename}.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setSuccessMessage(`JPG saved as "${filename}.jpg"`);
      } else {
        // Multi-page: create separate images
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();

        let remainingHeight = imgHeight;
        let pageIndex = 0;
        let sourceY = 0;

        while (remainingHeight > 0) {
          const pageContentHeight = Math.min(contentHeight, remainingHeight);
          const sourceHeight = (pageContentHeight * canvas.width) / contentWidth;

          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = canvas.width;
          pageCanvas.height = sourceHeight;
          const ctx = pageCanvas.getContext('2d')!;
          ctx.drawImage(canvas, 0, sourceY, canvas.width, sourceHeight, 0, 0, canvas.width, sourceHeight);

          const pageDataUrl = pageCanvas.toDataURL('image/jpeg', imageQuality === 'high' ? 1.0 : 0.85);
          const base64 = pageDataUrl.split(',')[1];
          zip.file(`${filename}-page-${pageIndex + 1}.jpg`, base64, { base64: true });

          remainingHeight -= pageContentHeight;
          sourceY += sourceHeight;
          pageIndex++;
        }

        setRenderProgress(90);
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}-pages.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setSuccessMessage(`ZIP saved as "${filename}-pages.zip" (${pageIndex} pages)`);
      }

      setRenderProgress(100);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('JPG generation error:', err);
      setError('Failed to generate JPG. Please try again.');
    } finally {
      setIsRendering(false);
      setRenderProgress(0);
    }
  }, [pageSize, imageQuality, filename]);

  const handleExport = () => {
    if (!hasResumeContent) return;
    if (format === 'pdf') {
      generatePDF();
    } else {
      generateJPG();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  const templateLabels: Record<ResumeTemplate, string> = {
    editorial: 'Editorial',
    compact: 'Compact',
    classic: 'Classic'
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-dialog-title"
      aria-describedby="export-dialog-desc"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border paper-border paper-surface shadow-xl overflow-hidden"
        style={{ animation: prefersReducedMotion ? 'none' : 'fade-in 200ms ease-out, zoom-in-95 200ms ease-out' }}
      >
        {/* Header */}
        <header className="px-6 py-4 border-b paper-border flex flex-wrap items-center justify-between gap-4 bg-[var(--paper-subtle)]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)]">
                Document Output
              </span>
            </div>
            <h3 id="export-dialog-title" className="font-serif text-xl sm:text-2xl font-bold text-[var(--ink-solid)]">
              Export Resume Template
            </h3>
            <p id="export-dialog-desc" className="text-xs text-[var(--ink-muted)]">
              Download the active resume layout as a professional PDF or image.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-[var(--ink-muted)]">
              <span>Template:</span>
              <span className="font-semibold text-[var(--ink-solid)]">{templateLabels[activeTemplate]}</span>
              <span className="text-[var(--rule-strong)]">|</span>
              <span>Format:</span>
              <span className="font-semibold text-[var(--ink-solid)]">{pageSize}</span>
              <span className="text-[var(--rule-strong)]">|</span>
              <span className="text-[var(--ink-muted)]">Live Draft</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] p-2 rounded-xl border paper-border hover:bg-[var(--paper-surface)] text-[var(--ink-solid)] text-xs cursor-pointer transition flex items-center justify-center"
              aria-label="Close export dialog"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Export Preview */}
        <div className="flex-1 flex flex-col p-6 min-h-0 overflow-hidden">
          <div className="mb-4 border paper-border rounded-lg overflow-y-auto bg-white max-h-[50vh]" ref={previewRef}>
            <ResumeRenderer
              resumeText={resumeText}
              template={activeTemplate}
              pageSize={pageSize}
              showPageLabel={true}
            />
          </div>

          {/* Output Settings */}
          <div className="space-y-4 p-4 border paper-border rounded-lg bg-[var(--paper-subtle)]">
            <h4 className="font-serif text-sm font-bold text-[var(--ink-solid)] mb-3">Output Settings</h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Format Selector */}
              <fieldset className="sm:col-span-2">
                <legend className="font-mono text-xs text-[var(--ink-muted)] mb-2">Export Format</legend>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Export format">
                  <label className={`flex-1 min-w-[140px] cursor-pointer p-3 rounded-lg border transition flex items-center justify-center gap-2 ${format === 'pdf' ? 'bg-[var(--vermilion-subtle)] border-[var(--vermilion)] text-[var(--vermilion)]' : 'border-[var(--paper-border)] hover:border-[var(--vermilion)]/50 text-[var(--ink-solid)]'}`}>
                    <input
                      type="radio"
                      name="export-format"
                      value="pdf"
                      checked={format === 'pdf'}
                      onChange={() => setFormat('pdf')}
                      className="sr-only"
                      aria-label="PDF Document"
                    />
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    <span className="font-mono text-xs font-medium">PDF Document</span>
                  </label>
                  <label className={`flex-1 min-w-[140px] cursor-pointer p-3 rounded-lg border transition flex items-center justify-center gap-2 ${format === 'jpg' ? 'bg-[var(--workspace-accent-subtle)] border-[var(--workspace-accent)] text-[var(--workspace-accent)]' : 'border-[var(--paper-border)] hover:border-[var(--workspace-accent)]/50 text-[var(--ink-solid)]'}`}>
                    <input
                      type="radio"
                      name="export-format"
                      value="jpg"
                      checked={format === 'jpg'}
                      onChange={() => setFormat('jpg')}
                      className="sr-only"
                      aria-label="JPG Image"
                    />
                    <Image className="w-4 h-4" aria-hidden="true" />
                    <span className="font-mono text-xs font-medium">JPG Image</span>
                  </label>
                </div>
              </fieldset>

              {/* Page Size */}
              <div>
                <label htmlFor="page-size" className="font-mono text-xs text-[var(--ink-muted)] block mb-1">Page Size</label>
                <select
                  id="page-size"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as PageSize)}
                  className="w-full px-3 py-2 rounded-lg border paper-border bg-[var(--paper-surface)] text-xs font-mono text-[var(--ink-solid)] focus:border-[var(--vermilion)] focus:outline-none focus:ring-1 focus:ring-[var(--vermilion)] cursor-pointer"
                >
                  <option value="A4">A4 (210 × 297 mm)</option>
                  <option value="Letter">Letter (8.5 × 11 in)</option>
                </select>
              </div>

              {/* Image Quality */}
              <div>
                <label htmlFor="image-quality" className="font-mono text-xs text-[var(--ink-muted)] block mb-1">Image Quality</label>
                <select
                  id="image-quality"
                  value={imageQuality}
                  onChange={(e) => setImageQuality(e.target.value as ImageQuality)}
                  className="w-full px-3 py-2 rounded-lg border paper-border bg-[var(--paper-surface)] text-xs font-mono text-[var(--ink-solid)] focus:border-[var(--vermilion)] focus:outline-none focus:ring-1 focus:ring-[var(--vermilion)] cursor-pointer"
                  disabled={format !== 'jpg'}
                >
                  <option value="standard">Standard (2×)</option>
                  <option value="high">High (3×)</option>
                </select>
              </div>
            </div>

            {/* Filename */}
            <div>
              <label htmlFor="export-filename" className="font-mono text-xs text-[var(--ink-muted)] block mb-1">Filename</label>
              <input
                id="export-filename"
                type="text"
                value={filename}
                onChange={(e) => setFilename(sanitizeFilename(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border paper-border bg-[var(--paper-surface)] text-xs font-mono text-[var(--ink-solid)] focus:border-[var(--vermilion)] focus:outline-none focus:ring-1 focus:ring-[var(--vermilion)]"
                placeholder="resume"
              />
              <p className="font-mono text-[10px] text-[var(--ink-faint)] mt-1">Auto-sanitized to lowercase with dashes</p>
            </div>

            {/* Note */}
            <p className="font-mono text-[10px] text-[var(--ink-faint)] italic">
              Your resume content is processed locally in this browser.
            </p>
          </div>
        </div>

        {/* Progress / Status */}
        {(isRendering || successMessage || error) && (
          <div className="px-6 py-3 border-t paper-border bg-[var(--paper-subtle)]" role="status" aria-live="polite">
            {isRendering && (
              <div className="flex items-center gap-3">
                <Loader2 className={`w-5 h-5 text-[var(--vermilion)] ${!prefersReducedMotion ? 'animate-spin' : ''}`} aria-hidden="true" />
                <div className="flex-1">
                  <div className="font-mono text-xs text-[var(--ink-solid)]">Rendering {format.toUpperCase()}…</div>
                  <div className="h-1.5 bg-[var(--paper-surface)] border paper-border rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-[var(--vermilion)] transition-all duration-300"
                      style={{ width: `${renderProgress}%` }}
                    />
                  </div>
                </div>
                <span className="font-mono text-xs text-[var(--ink-muted)]">{renderProgress}%</span>
              </div>
            )}
            {successMessage && (
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--match-green)]">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{successMessage}</span>
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--vermilion)]">
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <footer className="px-6 py-4 border-t paper-border flex flex-wrap items-center justify-between gap-3 bg-[var(--paper-subtle)]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2.5 border paper-border text-xs font-mono text-[var(--ink-solid)] hover:bg-[var(--paper-surface)] transition flex items-center gap-1.5 cursor-pointer"
              disabled={!hasResumeContent}
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / Save as PDF</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={!hasResumeContent || isRendering}
            className={`px-6 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider font-bold transition flex items-center gap-2 cursor-pointer shadow-sm active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${format === 'pdf'
              ? 'bg-[var(--vermilion)] hover:opacity-95 text-white'
              : 'bg-[var(--workspace-accent)] hover:opacity-95 text-[var(--workspace-accent-contrast)]'
            }`}
          >
            {isRendering ? (
              <>
                <Loader2 className={`w-3.5 h-3.5 ${!prefersReducedMotion ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Rendering…</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{format === 'pdf' ? 'Download PDF' : 'Download JPG'}</span>
              </>
            )}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default ExportModal;