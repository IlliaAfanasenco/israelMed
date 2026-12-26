import clsx from 'clsx';
import { Info } from 'lucide-react';
import type { ReactNode } from 'react';

interface NoticeProps {
  children: ReactNode;
  tone?: 'plain' | 'error';
  className?: string;
}

export function Notice({ children, tone = 'plain', className }: NoticeProps) {
  return (
    <p
      role={tone === 'error' ? 'alert' : undefined}
      className={clsx('flex gap-2 text-sm lg:text-xs', tone === 'error' ? 'font-semibold text-danger' : 'text-muted', className)}
    >
      <Info className="mt-0.5 size-4 lg:mt-0 lg:size-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
