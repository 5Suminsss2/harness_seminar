interface LoadingStateProps {
  label: string;
}

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div className="state-screen" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p className="state-screen__title">{label}</p>
    </div>
  );
}
