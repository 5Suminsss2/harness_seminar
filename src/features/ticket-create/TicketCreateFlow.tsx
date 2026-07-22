import { useTicketDraftStore } from '../../stores/ticketDraftStore';
import { WorkTypeStep } from './WorkTypeStep';
import { TitleStep } from './TitleStep';
import { ReviewStep } from './ReviewStep';
import { AnalysisStep } from './AnalysisStep';
import { PreviewStep } from './PreviewStep';
import './ticket-create.css';
import '../ticket-preview/ticket-preview.css';

const STEPS = ['work-type', 'title', 'review', 'analysis', 'preview'] as const;

export function TicketCreateFlow() {
  const step = useTicketDraftStore((s) => s.step);
  const currentIndex = STEPS.indexOf(step);

  return (
    <div className="container">
      <div className="step-indicator" aria-hidden="true">
        {STEPS.map((s, index) => (
          <span
            key={s}
            className={[
              'step-indicator__dot',
              index <= currentIndex ? 'step-indicator__dot--active' : '',
            ]
              .join(' ')
              .trim()}
          />
        ))}
      </div>
      {step === 'work-type' && <WorkTypeStep />}
      {step === 'title' && <TitleStep />}
      {step === 'review' && <ReviewStep />}
      {step === 'analysis' && <AnalysisStep />}
      {step === 'preview' && <PreviewStep />}
    </div>
  );
}
