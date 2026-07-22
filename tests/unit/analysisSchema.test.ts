import { describe, expect, it } from 'vitest';
import { AnalysisSchemaError, parseAnalysisResult } from '../../src/lib/ai/schema';

describe('parseAnalysisResult', () => {
  it('accepts a valid analysis result', () => {
    const valid = {
      mood: '잔잔한',
      emotion: '그리움',
      colors: ['#111111', '#222222', '#333333'],
      symbols: ['달빛', '파도'],
      summary: '조용한 밤바다 같은 작품',
    };
    expect(parseAnalysisResult(valid)).toEqual(valid);
  });

  it('rejects a result missing required fields', () => {
    expect(() => parseAnalysisResult({ mood: '잔잔한' })).toThrow(AnalysisSchemaError);
  });

  it('rejects colors that are not valid hex strings', () => {
    const invalid = {
      mood: '잔잔한',
      emotion: '그리움',
      colors: ['not-a-color', '#222222', '#333333'],
      symbols: ['달빛'],
      summary: '요약',
    };
    expect(() => parseAnalysisResult(invalid)).toThrow(AnalysisSchemaError);
  });

  it('rejects an empty symbols array', () => {
    const invalid = {
      mood: '잔잔한',
      emotion: '그리움',
      colors: ['#111111', '#222222', '#333333'],
      symbols: [],
      summary: '요약',
    };
    expect(() => parseAnalysisResult(invalid)).toThrow(AnalysisSchemaError);
  });

  it('never silently fills in missing fields with defaults', () => {
    try {
      parseAnalysisResult({});
      expect.unreachable('parseAnalysisResult should have thrown');
    } catch (err) {
      expect(err).toBeInstanceOf(AnalysisSchemaError);
      expect((err as AnalysisSchemaError).issues.length).toBeGreaterThan(0);
    }
  });
});
