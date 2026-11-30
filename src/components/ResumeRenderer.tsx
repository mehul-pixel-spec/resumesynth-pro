import React from 'react';

export type ResumeTemplate = 'editorial' | 'compact' | 'classic';

export interface ResumeRendererProps {
  resumeText: string;
  template: ResumeTemplate;
  pageSize?: 'A4' | 'Letter';
  className?: string;
  showPageLabel?: boolean;
}

const parseResume = (text: string) => {
  const lines = text.split('\n');
  const name = lines[0] || 'CANDIDATE NAME';
  const headline = lines[1] || 'Senior Software Engineer · San Francisco, CA · portfolio.dev';
  const bodyLines = lines.slice(2);
  return { name, headline, bodyLines };
};

const renderTemplate = (template: ResumeTemplate) => {
  switch (template) {
    case 'editorial':
      return { font: 'font-serif', headingStyle: 'uppercase tracking-widest font-bold border-b border-gray-300 pb-1 mt-4', bulletChar: '▪' };
    case 'compact':
      return { font: 'font-sans', headingStyle: 'uppercase tracking-wider font-semibold border-b border-gray-400 pb-0.5 mt-3', bulletChar: '•' };
    case 'classic':
      return { font: 'font-serif', headingStyle: 'uppercase tracking-widest font-bold text-gray-900 mt-4', bulletChar: '—' };
  }
};

export const ResumeRenderer: React.FC<ResumeRendererProps> = ({
  resumeText,
  template,
  pageSize = 'A4',
  className = '',
  showPageLabel = true
}) => {
  const { name, headline, bodyLines } = parseResume(resumeText);
  const tpl = renderTemplate(template);

  return (
    <div
      id="printable-resume"
      className={`border-2 border-[var(--ink-solid)] bg-white text-[#111111] p-6 sm:p-10 shadow-md font-sans text-xs leading-relaxed max-w-full overflow-x-auto ${className}`}
      role="img"
      aria-label={`Resume preview using ${template} template, ${pageSize} format`}
    >
      {/* Specimen Letterhead */}
      <div className="border-b-2 border-black pb-4 mb-5 flex justify-between items-start">
        <div>
          <h3 className={`font-serif text-2xl font-bold tracking-tight text-black ${tpl.headingStyle.includes('uppercase') ? 'uppercase' : ''}`}>
            {name}
          </h3>
          <p className="font-mono text-[11px] text-gray-700 mt-0.5">
            {headline}
          </p>
        </div>
        {showPageLabel && (
          <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border border-black bg-gray-100">
            {pageSize} Format
          </span>
        )}
      </div>

      {/* Resume Content Body */}
      <div className={`space-y-3 ${tpl.font} text-[12px] text-gray-800`}>
        {bodyLines.map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={idx} className="h-1" />;

          // Heading detection
          if (trimmed.startsWith('#') || (trimmed.toUpperCase() === trimmed && trimmed.length < 35 && !trimmed.startsWith('-'))) {
            return (
              <h4
                key={idx}
                className={`font-serif text-xs font-bold text-black ${tpl.headingStyle}`}
              >
                {trimmed.replace(/^#+\s*/, '')}
              </h4>
            );
          }

          // Bullet point detection
          if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="text-black font-bold">{tpl.bulletChar}</span>
                <p className="leading-relaxed">
                  {trimmed.replace(/^[-•]\s*/, '')}
                </p>
              </div>
            );
          }

          return (
            <p key={idx} className="leading-relaxed">
              {trimmed}
            </p>
          );
        })}
      </div>
    </div>
  );
};

export default ResumeRenderer;