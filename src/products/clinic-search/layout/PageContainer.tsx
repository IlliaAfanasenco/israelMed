import type { ReactNode } from 'react';

interface PageContainerProps {
  title?: string;
  description?: string;
  children: ReactNode;
}

/** Common frame for all pages except the map screen. */
export function PageContainer({ title, description, children }: PageContainerProps) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-7 lg:px-5 lg:py-9">
      {title && <h1 className="heading-tight text-2xl font-bold">{title}</h1>}
      {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
      <div className={title ? 'mt-5' : undefined}>{children}</div>
    </div>
  );
}
