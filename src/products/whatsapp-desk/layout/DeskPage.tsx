import type { ReactNode } from 'react';

interface DeskPageProps {
  title: string;
  description?: string;
  children: ReactNode;
}

/** Common frame for all admin pages except the chat. */
export function DeskPage({ title, description, children }: DeskPageProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 lg:px-6">
        <header>
          <h1 className="heading-tight text-xl font-bold">{title}</h1>
          {description && <p className="mt-1 max-w-3xl text-muted">{description}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}
