import type { ReactNode } from 'react';

export default function PagesLayout({ children }: { children: ReactNode }) {
  return <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>;
}
