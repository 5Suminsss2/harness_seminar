import { useTicketDraftStore } from '../../stores/ticketDraftStore';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import { ChevronLeftIcon } from '../../components/ui/Icon';

export function TitleStep() {
  const title = useTicketDraftStore((s) => s.title);
  const setTitle = useTicketDraftStore((s) => s.setTitle);
  const goTo = useTicketDraftStore((s) => s.goTo);

  return (
    <div className="stack">
      <h2>작품명을 입력하세요</h2>
      <TextInput
        label="작품명"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="예: 헤어질 결심"
        autoFocus
      />
      <div className="step-actions">
        <Button
          variant="ghost"
          icon={<ChevronLeftIcon size="sm" />}
          onClick={() => goTo('work-type')}
        >
          이전
        </Button>
        <Button variant="primary" disabled={!title.trim()} onClick={() => goTo('review')}>
          다음
        </Button>
      </div>
    </div>
  );
}
