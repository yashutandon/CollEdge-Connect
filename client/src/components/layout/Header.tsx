import { Plus, ListChecks } from 'lucide-react';
import { Button } from '../common/Button';

interface HeaderProps {
  onCreateClick: () => void;
}

export function Header({ onCreateClick }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-6">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-ink text-canvas">
          <ListChecks size={17} />
        </div>
        <h1 className="font-display text-lg font-semibold text-ink">Task Tracker</h1>
      </div>
      <Button onClick={onCreateClick} icon={<Plus size={16} />}>
        New task
      </Button>
    </header>
  );
}
