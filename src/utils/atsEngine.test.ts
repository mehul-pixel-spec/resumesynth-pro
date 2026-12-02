import { describe, it, expect } from 'vitest';
import { countWords, countBullets, extractJobKeywords, runAtsAnalysis } from './atsEngine';

describe('atsEngine', () => {
  describe('countWords', () => {
    it('counts words correctly', () => {
      expect(countWords('hello world')).toBe(2);
      expect(countWords('')).toBe(0);
      expect(countWords('   ')).toBe(0);
      expect(countWords('one two three four')).toBe(4);
    });
  });

  describe('countBullets', () => {
    it('counts bullet points', () => {
      expect(countBullets('* item 1\n* item 2')).toBe(2);
      expect(countBullets('- item 1\n- item 2')).toBe(2);
      expect(countBullets('no bullets here')).toBe(1); // returns 1 for non-empty text without bullets
    });
  });

  describe('extractJobKeywords', () => {
    it('extracts keywords from job description', () => {
      const text = 'React TypeScript JavaScript Python developer needed';
      const keywords = extractJobKeywords(text);
      expect(keywords).toContain('React');
      expect(keywords).toContain('TypeScript');
    });
  });

  describe('runAtsAnalysis', () => {
    it('returns analysis result with score', () => {
      const result = runAtsAnalysis('React developer', 'React TypeScript developer needed', 'Standard Tailor');
      expect(result).toHaveProperty('overall');
      expect(typeof result.overall).toBe('number');
      expect(result.overall).toBeGreaterThanOrEqual(0);
      expect(result.overall).toBeLessThanOrEqual(100);
    });
  });
});