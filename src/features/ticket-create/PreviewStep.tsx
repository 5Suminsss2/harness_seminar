import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTicketDraftStore } from '../../stores/ticketDraftStore';
import { useTicketDataStore } from '../../stores/ticketDataStore';
import { useAuthStore } from '../../stores/authStore';
import { aiAdapter, AiRequestError } from '../../lib/ai';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Button } from '../../components/ui/Button';
import { CheckIcon, ChevronLeftIcon, DownloadIcon, RefreshIcon } from '../../components/ui/Icon';
import { TicketFront } from '../ticket-preview/TicketFront';
import { TicketBack } from '../ticket-preview/TicketBack';
import { downloadTicketImage } from '../ticket-preview/exportTicketImage';
import { TicketShareButton } from '../ticket-preview/TicketShareButton';
import type { AnalysisResult, Ticket } from '../../types/ticket';

function createId(): string {
  return `ticket_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function PreviewStep() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const addTicket = useTicketDataStore((s) => s.addTicket);

  const workTypeId = useTicketDraftStore((s) => s.workTypeId);
  const workTypeLabel = useTicketDraftStore((s) => s.workTypeLabel);
  const title = useTicketDraftStore((s) => s.title);
  const reviewText = useTicketDraftStore((s) => s.reviewText);
  const analysis = useTicketDraftStore((s) => s.analysis);
  const artDataUrl = useTicketDraftStore((s) => s.artDataUrl);
  const artVariantSeed = useTicketDraftStore((s) => s.artVariantSeed);
  const artStatus = useTicketDraftStore((s) => s.artStatus);
  const artError = useTicketDraftStore((s) => s.artError);
  const setArt = useTicketDraftStore((s) => s.setArt);
  const setArtStatus = useTicketDraftStore((s) => s.setArtStatus);
  const goTo = useTicketDraftStore((s) => s.goTo);
  const reset = useTicketDraftStore((s) => s.reset);

  const inFlight = useRef(false);
  const savingRef = useRef(false);

  async function runGeneration(seed: number) {
    if (inFlight.current || !analysis) return;
    inFlight.current = true;
    setArtStatus('loading');
    try {
      const dataUrl = await aiAdapter.generateTicketArt({ analysis, variantSeed: seed });
      setArt(dataUrl, seed);
      setArtStatus('idle');
    } catch (err) {
      const message =
        err instanceof AiRequestError ? err.message : '이미지 생성 중 문제가 발생했습니다.';
      setArtStatus('error', message);
    } finally {
      inFlight.current = false;
    }
  }

  useEffect(() => {
    if (!artDataUrl && artStatus === 'idle') {
      void runGeneration(artVariantSeed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleRegenerate() {
    void runGeneration(artVariantSeed + 1);
  }

  async function handleSaveToArchive() {
    if (savingRef.current || !analysis || !artDataUrl || !workTypeId || !workTypeLabel) return;
    savingRef.current = true;
    try {
      const ticket: Ticket = {
        id: createId(),
        ownerId: user?.id ?? null,
        workTypeId,
        workTypeLabel,
        title,
        reviewText,
        analysis,
        art: { variantSeed: artVariantSeed, frontImageDataUrl: artDataUrl },
        createdAt: new Date().toISOString(),
      };
      await addTicket(user?.id ?? null, ticket);
      reset();
      navigate(`/tickets/${ticket.id}`);
    } finally {
      savingRef.current = false;
    }
  }

  function buildPreviewTicket(
    nonNullAnalysis: AnalysisResult,
    nonNullArtDataUrl: string,
    nonNullWorkTypeLabel: string,
  ): Ticket {
    return {
      id: 'preview',
      ownerId: user?.id ?? null,
      workTypeId: workTypeId ?? '',
      workTypeLabel: nonNullWorkTypeLabel,
      title,
      reviewText,
      analysis: nonNullAnalysis,
      art: { variantSeed: artVariantSeed, frontImageDataUrl: nonNullArtDataUrl },
      createdAt: new Date().toISOString(),
    };
  }

  async function handleDownload() {
    if (!analysis || !artDataUrl || !workTypeLabel) return;
    await downloadTicketImage(buildPreviewTicket(analysis, artDataUrl, workTypeLabel));
  }

  if (artStatus === 'loading') {
    return <LoadingState label="티켓 이미지를 만들고 있어요..." />;
  }

  if (artStatus === 'error') {
    return (
      <ErrorState
        title="티켓 생성에 실패했어요"
        description={artError ?? '알 수 없는 오류가 발생했습니다.'}
        onRetry={() => runGeneration(artVariantSeed)}
      />
    );
  }

  if (!analysis || !artDataUrl || !workTypeLabel) {
    return <LoadingState label="준비 중이에요..." />;
  }

  return (
    <div className="stack">
      <h2>티켓 미리보기</h2>
      <div className="ticket-card">
        <TicketFront artDataUrl={artDataUrl} />
        <TicketBack
          ticket={{ title, workTypeLabel, analysis, createdAt: new Date().toISOString() }}
        />
      </div>
      <div className="ticket-actions">
        <Button variant="ghost" icon={<RefreshIcon size="sm" />} onClick={handleRegenerate}>
          다시 생성
        </Button>
        <Button
          variant="secondary"
          icon={<DownloadIcon size="sm" />}
          onClick={() => void handleDownload()}
        >
          이미지 저장
        </Button>
        <TicketShareButton ticket={buildPreviewTicket(analysis, artDataUrl, workTypeLabel)} />
        <Button
          variant="primary"
          icon={<CheckIcon size="sm" />}
          onClick={() => void handleSaveToArchive()}
        >
          보관함에 저장
        </Button>
      </div>
      <Button variant="ghost" icon={<ChevronLeftIcon size="sm" />} onClick={() => goTo('analysis')}>
        분석 결과로 돌아가기
      </Button>
    </div>
  );
}
