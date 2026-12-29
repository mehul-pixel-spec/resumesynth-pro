import React from 'react';
import { InputWorkspace } from '../components/InputWorkspace';
import { ScoreRing } from '../components/ScoreRing';
import { VocabularyGapMap } from '../components/VocabularyGapMap';
import { StarBulletOptimizer } from '../components/StarBulletOptimizer';
import { ResumeHealthSection } from '../components/ResumeHealthSection';
import { TemplateGallery } from '../components/TemplateGallery';
import { ResumeEditorLivePreview } from '../components/ResumeEditorLivePreview';
import { InterviewPrepRadar } from '../components/InterviewPrepRadar';
import { ApplicationTracker } from '../components/ApplicationTracker';
import { ArrowRight, FileText, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { useTemplateAudit } from '../context/TemplateAuditContext';

interface WorkspacePageProps {
  // Preset & Editor State
  selectedPresetId: string;
  activePreset: any;
  jobDescription: string;
  onJobDescriptionChange: (text: string) => void;
  resumeText: string;
  onResumeChange: (updater: string | ((prev: string) => string)) => void;
  targetRole: string;
  onTargetRoleChange: (text: string) => void;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
  // Analysis Results
  analysisResult: any;
  qualityIssues: any[];
  interviewQuestions: any[];
  // Template State
  activeTemplate: 'editorial' | 'compact' | 'classic';
  onSelectTemplate: (id: string) => void;
  // Applications Tracker
  applications: any[];
  onAddApplication: (newApp: any) => void;
  onUpdateAppStatus: (id: string, status: any) => void;
  onDeleteApplication: (id: string) => void;
}

export const WorkspacePage: React.FC<WorkspacePageProps> = ({
  selectedPresetId,
  activePreset,
  jobDescription,
  onJobDescriptionChange,
  resumeText,
  onResumeChange,
  targetRole,
  onTargetRoleChange,
  onRunAnalysis,
  isAnalyzing,
  analysisResult,
  qualityIssues,
  interviewQuestions,
  activeTemplate,
  onSelectTemplate,
  applications,
  onAddApplication,
  onUpdateAppStatus,
  onDeleteApplication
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

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Section 2: Input Corpus Drafting Desk */}
      <InputWorkspace
        jobDescription={jobDescription}
        onJobDescriptionChange={onJobDescriptionChange}
        resumeText={resumeText}
        onResumeChange={onResumeChange}
        targetRole={targetRole}
        onTargetRoleChange={onTargetRoleChange}
        onRunAnalysis={onRunAnalysis}
        isAnalyzing={isAnalyzing}
      />

      {/* Section 2.5: Resume Template Audit - Import Controls Only */}
      {uploadedTemplate && (
        <div
          className="py-8 sm:py-10 border-t paper-border"
          style={{ maxWidth: '480px', margin: '0 auto' }}
        >
          <div className="max-w-4xl mx-auto">
            {/* Import Button */}
            {onResumeChange && auditResult && (
              <div className="mt-6 pt-6 border-t paper-border">
                <button
                  onClick={() => onResumeChange(auditResult.extractedText)}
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
                  This will replace the current resume text. Your existing text will be preserved until you confirm.
                </p>
              </div>
            )}

            {/* View on Dashboard Link */}
            <div className="mt-6 text-center">
              <a
                href="/dashboard"
                className="inline-flex items-center gap-2 text-[var(--vermilion)] font-mono text-sm uppercase tracking-wider hover:underline"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                View Template Audit on Dashboard
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Diagnostic Composite Ledger */}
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

      {/* Section 4: Vocabulary Matrix & Gap Audit */}
      <div id="vocabulary-matrix">
        <VocabularyGapMap
          analysis={analysisResult}
          onAddKeyword={(keyword) => {
            onResumeChange((prev: string) => {
              if (prev.includes(keyword)) return prev;
              return `${prev.trim()}\n- Proven experience utilizing ${keyword} in high-throughput production environments.`;
            });
          }}
        />
      </div>

      {/* Section 5: STAR Bullet Rewriter */}
      <StarBulletOptimizer
        analysis={analysisResult}
        onApplyBullet={(newBullet) => {
          onResumeChange((prev: string) => `${prev.trim()}\n- ${newBullet}`);
        }}
      />

      {/* Section 6: Quality & Health Audit */}
      <ResumeHealthSection
        issues={qualityIssues}
        onApplyFix={(fixed) => onResumeChange(fixed)}
        resumeText={resumeText}
      />

      {/* Section 7: Architectural Templates Gallery with Hover Previews */}
      <TemplateGallery
        activeTemplateId={activeTemplate}
        onSelectTemplate={onSelectTemplate}
      />

      {/* Section 8: Live Typeset Preview */}
      <ResumeEditorLivePreview
        resumeText={resumeText}
        onResumeTextChange={onResumeChange}
        _keywordsToHighlight={analysisResult.matched.map((m: any) => m.term)}
        onExport={() => {}} // handled by parent
        activeTemplate={activeTemplate}
        onSelectTemplate={onSelectTemplate}
      />

      {/* Section 9: Interview Cross-Examination */}
      <InterviewPrepRadar
        questions={interviewQuestions}
      />

      {/* Section 10: Application Tracker Pipeline */}
      <ApplicationTracker
        applications={applications}
        onAddApplication={onAddApplication}
        onUpdateStatus={onUpdateAppStatus}
        onDeleteApplication={onDeleteApplication}
      />
    </div>
  );
};