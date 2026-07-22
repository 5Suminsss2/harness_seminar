import { useState } from 'react';
import { useWorkTypeStore } from '../../stores/workTypeStore';
import { useTicketDraftStore } from '../../stores/ticketDraftStore';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import { PlusIcon } from '../../components/ui/Icon';

export function WorkTypeStep() {
  const workTypes = useWorkTypeStore((s) => s.workTypes);
  const addCustomWorkType = useWorkTypeStore((s) => s.addCustomWorkType);
  const setWorkType = useTicketDraftStore((s) => s.setWorkType);
  const workTypeId = useTicketDraftStore((s) => s.workTypeId);
  const goTo = useTicketDraftStore((s) => s.goTo);

  const [customLabel, setCustomLabel] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  function handleAddCustom() {
    const trimmed = customLabel.trim();
    if (!trimmed) return;
    const workType = addCustomWorkType(trimmed);
    setWorkType(workType.id, workType.label);
    setCustomLabel('');
    setShowCustomInput(false);
  }

  return (
    <div className="stack">
      <h2>작품 유형을 선택하세요</h2>
      <div className="work-type-grid" role="radiogroup" aria-label="작품 유형">
        {workTypes.map((type) => (
          <button
            key={type.id}
            type="button"
            role="radio"
            aria-checked={workTypeId === type.id}
            className={[
              'work-type-option',
              workTypeId === type.id ? 'work-type-option--selected' : '',
            ]
              .join(' ')
              .trim()}
            onClick={() => setWorkType(type.id, type.label)}
          >
            {type.label}
          </button>
        ))}
      </div>

      {showCustomInput ? (
        <div className="stack stack--tight">
          <TextInput
            label="새 작품 유형"
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            placeholder="예: 전시, 콘서트"
          />
          <div className="step-actions">
            <Button variant="ghost" small onClick={() => setShowCustomInput(false)}>
              취소
            </Button>
            <Button variant="secondary" small onClick={handleAddCustom}>
              추가
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="ghost"
          small
          icon={<PlusIcon size="sm" />}
          onClick={() => setShowCustomInput(true)}
        >
          작품 유형 직접 추가
        </Button>
      )}

      <div className="step-actions step-actions--end">
        <Button variant="primary" disabled={!workTypeId} onClick={() => goTo('title')}>
          다음
        </Button>
      </div>
    </div>
  );
}
