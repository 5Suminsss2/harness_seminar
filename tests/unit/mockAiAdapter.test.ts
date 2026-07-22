import { describe, expect, it } from 'vitest';
import { FORCE_FAILURE_TRIGGER, mockAiAdapter } from '../../src/lib/ai/mockAdapter';
import { AiRequestError } from '../../src/lib/ai/types';

describe('mockAiAdapter.analyzeReview', () => {
  it('returns a schema-valid analysis for normal input', async () => {
    const result = await mockAiAdapter.analyzeReview({
      workTypeLabel: '영화',
      title: '테스트 작품',
      reviewText: '잔잔하고 여운이 남는 작품이었다. 특히 마지막 장면이 인상 깊었다.',
    });
    expect(result.colors).toHaveLength(3);
    expect(result.symbols.length).toBeGreaterThan(0);
    expect(result.summary).toContain('테스트 작품');
  });

  it('is deterministic for the same input', async () => {
    const input = {
      workTypeLabel: '드라마',
      title: '동일 입력',
      reviewText: '같은 감상문을 두 번 분석해도 같은 결과가 나와야 한다.',
    };
    const first = await mockAiAdapter.analyzeReview(input);
    const second = await mockAiAdapter.analyzeReview(input);
    expect(first).toEqual(second);
  });

  it('throws a retryable AiRequestError when the failure trigger is present', async () => {
    await expect(
      mockAiAdapter.analyzeReview({
        workTypeLabel: '영화',
        title: '실패 테스트',
        reviewText: `이 리뷰에는 ${FORCE_FAILURE_TRIGGER} 트리거가 포함되어 있다.`,
      }),
    ).rejects.toMatchObject({ retryable: true } satisfies Partial<AiRequestError>);
  });
});
