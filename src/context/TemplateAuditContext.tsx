import React, {
  createContext,
  useContext,
  useState,
  useCallback
} from 'react';
import {
  TemplateAuditResult,
  TemplateAuditIssue,
  TemplateAuditCategoryScore,
  TemplateAuditSeverity,
  UploadedResumeTemplate,
  SupportedResumeFormat
} from '../types';

// Shared state for template audit results
export interface TemplateAuditState {
  uploadedTemplate: UploadedResumeTemplate | null;
  auditResult: TemplateAuditResult | null;
  isProcessing: boolean;
  extractionStatus: 'idle' | 'processing' | 'success' | 'warning' | 'error';
  error: string | null;
  setUploadedTemplate: (template: UploadedResumeTemplate | null) => void;
  setAuditResult: (result: TemplateAuditResult | null) => void;
  setIsProcessing: (processing: boolean) => void;
  setExtractionStatus: (status: 'idle' | 'processing' | 'success' | 'warning' | 'error') => void;
  setError: (error: string | null) => void;
  resetTemplateAudit: () => void;
}

const TemplateAuditContext = createContext<TemplateAuditState | undefined>(undefined);

export const TemplateAuditProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [uploadedTemplate, setUploadedTemplate] = useState<UploadedResumeTemplate | null>(null);
  const [auditResult, setAuditResult] = useState<TemplateAuditResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractionStatus, setExtractionStatus] = useState<'idle' | 'processing' | 'success' | 'warning' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const setUploadedTemplateFn = (template: UploadedResumeTemplate | null) => {
    setUploadedTemplate(template);
    if (template) {
      setExtractionStatus('processing');
      setError(null);
    } else {
      setExtractionStatus('idle');
    }
  };

  const resetTemplateAudit = () => {
    setUploadedTemplate(null);
    setAuditResult(null);
    setIsProcessing(false);
    setExtractionStatus('idle');
    setError(null);
  };

  return (
    <TemplateAuditContext.Provider
      value={{
        uploadedTemplate,
        auditResult,
        isProcessing,
        extractionStatus,
        error,
        setUploadedTemplate: setUploadedTemplateFn,
        setAuditResult,
        setIsProcessing,
        setExtractionStatus,
        setError,
        resetTemplateAudit
      }}
    >
      {children}
    </TemplateAuditContext.Provider>
  );
};

export const useTemplateAudit = (): TemplateAuditState => {
  const context = useContext(TemplateAuditContext);
  if (!context) {
    throw new Error('useTemplateAudit must be used within TemplateAuditProvider');
  }
  return context;
};

export { TemplateAuditContext };
