import { AlertIcon } from './Icon';
import { Button } from './Button';
import { RefreshIcon } from './Icon';

interface ErrorStateProps {
  title: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel = '다시 시도',
}: ErrorStateProps) {
  return (
    <div className="state-screen state-screen--error" role="alert">
      <AlertIcon size="lg" />
      <p className="state-screen__title">{title}</p>
      {description ? <p>{description}</p> : null}
      {onRetry ? (
        <Button variant="primary" onClick={onRetry} icon={<RefreshIcon size="sm" />}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
