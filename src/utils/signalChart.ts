import { AnalysisResult } from '../types';

export interface ChartDataPoint {
  id: string;
  label: string;
  value: number;
  color: string;
  detail: string;
}

export const getChartData = (analysis: AnalysisResult): ChartDataPoint[] => {
  const BENCHMARK_SCORE = 85;

  return [
    {
      id: 'skills',
      label: 'Hard Skills',
      value: analysis.skills.score,
      color: 'var(--workspace-accent)',
      detail: `${analysis.skills.found}/${analysis.skills.total} matched`,
    },
    {
      id: 'verbs',
      label: 'Action Verbs',
      value: analysis.verbs.score,
      color: 'var(--vermilion)',
      detail: `${analysis.verbs.count} verbs`,
    },
    {
      id: 'proof',
      label: 'Quantified Proof',
      value: analysis.proof.score,
      color: 'var(--gap-ochre)',
      detail: `${analysis.proof.count} metrics`,
    },
    {
      id: 'format',
      label: 'Formatting',
      value: analysis.format.score,
      color: 'var(--match-green)',
      detail: analysis.format.label,
    },
    {
      id: 'readability',
      label: 'Readability',
      value: analysis.readability?.score || 88,
      color: 'var(--ink-muted)',
      detail: analysis.readability?.label || 'High Clarity',
    },
    {
      id: 'seniority',
      label: 'Role Scope',
      value: analysis.seniority?.score || 82,
      color: 'var(--ink-solid)',
      detail: analysis.seniority?.label || 'Mid-Senior',
    }
  ];
};
