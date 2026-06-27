import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-dashed border-border-strong bg-canvas-raised/50 px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-border/60 text-ink-muted">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="font-display font-semibold text-ink">{title}</p>
        <p className="text-sm text-ink-muted max-w-sm">{description}</p>
      </div>
      {action}
    </div>
  );
}
