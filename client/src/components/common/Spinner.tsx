import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

interface SpinnerProps {
  size?: number;
  className?: string;
  label?: string;
}

export function Spinner({ size = 20, className, label = 'Loading' }: SpinnerProps) {
  return (
    <div role="status" className={clsx('inline-flex items-center gap-2 text-ink-muted', className)}>
      <Loader2 size={size} className="animate-spin" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
