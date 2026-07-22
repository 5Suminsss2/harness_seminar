import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="state-screen">
      {icon}
      <p className="state-screen__title">{title}</p>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  );
}
