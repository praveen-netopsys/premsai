import { Compass } from 'lucide-react';
import { ReactNode } from 'react';

interface Props {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="bg-white rounded-2xl border border-sand-300 p-12 text-center shadow-soft">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
        <Compass className="h-6 w-6" />
      </div>
      <h3 className="font-display text-xl font-semibold text-navy-800">{title}</h3>
      <p className="mt-2 text-sm text-ink-light max-w-md mx-auto">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
