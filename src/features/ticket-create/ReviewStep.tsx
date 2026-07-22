import { useTicketDraftStore } from '../../stores/ticketDraftStore';
import { Button } from '../../components/ui/Button';
import { TextArea } from '../../components/ui/TextArea';
import { ChevronLeftIcon } from '../../components/ui/Icon';
import { REVIEW_MIN_LENGTH } from './constants';

export function ReviewStep() {
  const reviewText = useTicketDraftStore((s) => s.reviewText);
  const setReviewText = useTicketDraftStore((s) => s.setReviewText);
  const goTo = useTicketDraftStore((s) => s.goTo);
  const meetsMin = reviewText.trim().length >= REVIEW_MIN_LENGTH;

  return (
    <div className="stack">
      <h2>감상문을 작성하세요</h2>
      <TextArea
        label="감상문"
        value={reviewText}
        onChange={(e) => setReviewText(e.target.value)}
        currentLength={reviewText.length}
        minLength={REVIEW_MIN_LENGTH}
        placeholder="이 작품을 보고 느낀 점을 자유롭게 적어주세요."
        hint="분위기, 감정, 인상 깊었던 장면을 구체적으로 적을수록 분석이 풍부해집니다."
      />
      <div className="step-actions">
        <Button variant="ghost" icon={<ChevronLeftIcon size="sm" />} onClick={() => goTo('title')}>
          이전
        </Button>
        <Button variant="primary" disabled={!meetsMin} onClick={() => goTo('analysis')}>
          AI 분석 시작
        </Button>
      </div>
    </div>
  );
}
