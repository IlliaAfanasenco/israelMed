'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, type ReactNode } from 'react';

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** An extra control in the header, for example a "Save" button. */
  headerAction?: ReactNode;
}

/** Modal window. Render it only while it should be open. */
export function Dialog({ title, onClose, children, footer, headerAction }: DialogProps) {
  const translate = useTranslations('common');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(27rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-2xl"
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <header className="flex items-center gap-2 border-b border-line py-2.5 ps-5 pe-2.5">
          <h2 id={titleId} className="heading-tight me-auto text-lg font-bold">
            {title}
          </h2>
          {headerAction}
          <button
            type="button"
            onClick={onClose}
            aria-label={translate('close')}
            className="flex size-11 items-center lg:size-9 justify-center rounded-lg hover:bg-surface"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <footer className="flex flex-col gap-2 border-t border-line px-5 py-4">{footer}</footer>}
      </div>
    </dialog>
  );
}
