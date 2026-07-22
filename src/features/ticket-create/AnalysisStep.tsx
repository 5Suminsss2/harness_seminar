import { useEffect, useRef } from 'react';
import { useTicketDraftStore } from '../../stores/ticketDraftStore';
import { aiAdapter, AiRequestError } from '../../lib/ai';
import { AnalysisSchemaError } from '../../lib/ai/schema';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Button } from '../../components/ui/Button';
import { ChevronLeftIcon } from '../../components/ui/Icon';

function describeError(err: unknown): string {
  if (err instanceof AnalysisSchemaError) {
    return 'AI 응답 형식이 올바르지 않습니다. 다시 시도해 주세요.';
  }
  if (err instanceof AiRequestError) {
    return err.message;
  }
  return '분석 중 문제가 발생했습니다. 다시 시도해 주세요.';
}

export function AnalysisStep() {
  const workTypeLabel = useTicketDraftStore((s) => s.workTypeLabel);
  const title = useTicketDraftStore((s) => s.title);
  const reviewText = useTicketDraftStore((s) => s.reviewText);
  const analysis = useTicketDraftStore((s) => s.analysis);
  const analysisStatus = useTicketDraftStore((s) => s.analysisStatus);
  const analysisError = useTicketDraftStore((s) => s.analysisError);
  const setAnalysis = useTicketDraftStore((s) => s.setAnalysis);
  const setAnalysisStatus = useTicketDraftStore((s) => s.setAnalysisStatus);
  const goTo = useTicketDraftStore((s) => s.goTo);

  // Guards against duplicate in-flight requests (React StrictMode double
  // effect-invocation in dev, or a user re-triggering while loading).
  const inFlight = useRef(false);

  async function runAnalysis() {
    if (inFlight.current) return;
    inFlight.current = true;
    setAnalysisStatus('loading');
    try {
      const result = await aiAdapter.analyzeReview({
        workTypeLabel: workTypeLabel ?? '',
        title,
        reviewText,
      });
      setAnalysis(result);
      setAnalysisStatus('idle');
    } catch (err) {
      setAnalysis(null);
      setAnalysisStatus('error', describeError(err));
    } finally {
      inFlight.current = false;
    }
  }

  useEffect(() => {
    if (!analysis && analysisStatus === 'idle') {
      void runAnalysis();
    }
    // Intentionally run once on mount — retries are user-triggered via runAnalysis().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (analysisStatus === 'loading') {
    return <LoadingState label="감상문을 분석하고 있어요..." />;
  }

  if (analysisStatus === 'error') {
    return (
      <ErrorState
        title="AI 분석에 실패했어요"
        description={analysisError ?? '알 수 없는 오류가 발생했습니다.'}
        onRetry={runAnalysis}
      />
    );
  }

  if (!analysis) {
    return <LoadingState label="분석을 준비하고 있어요..." />;
  }

  return (
    <div className="stack">
      <h2>분석 결과</h2>
      <dl className="analysis-result">
        <div>
          <dt>전체 분위기</dt>
          <dd>{analysis.mood}</dd>
        </div>
        <div>
          <dt>핵심 감정</dt>
          <dd>{analysis.emotion}</dd>
        </div>
        <div>
          <dt>대표 색상</dt>
          <dd className="analysis-result__colors">
            {analysis.colors.map((color) => (
              <span
                key={color}
                className="color-chip"
                style={{ backgroundColor: color }}
                aria-label={color}
              />
            ))}
          </dd>
        </div>
        <div>
          <dt>시각적 상징</dt>
          <dd>{analysis.symbols.join(', ')}</dd>
        </div>
        <div>
          <dt>한 줄 요약</dt>
          <dd>{analysis.summary}</dd>
        </div>
      </dl>
      <div className="step-actions">
        <Button variant="ghost" icon={<ChevronLeftIcon size="sm" />} onClick={() => goTo('review')}>
          감상문 수정
        </Button>
        <Button variant="primary" onClick={() => goTo('preview')}>
          티켓 생성하기
        </Button>
      </div>
    </div>
  );
}
