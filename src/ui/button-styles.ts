import clsx from 'clsx';

export type ButtonVariant = 'primary' | 'soft' | 'outline' | 'danger';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  soft: 'bg-brand-soft text-brand hover:bg-[#cfdffb]',
  outline: 'border border-field bg-white text-ink hover:border-brand',
  danger: 'bg-danger-soft text-danger hover:bg-[#fad7d7]',
};

/** Shared look for buttons and for links that look like buttons. */
export function getButtonClasses(variant: ButtonVariant = 'primary', className?: string): string {
  return clsx(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 py-1.5 text-[0.95rem] lg:min-h-9 lg:text-sm font-semibold transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-55',
    variantClasses[variant],
    className,
  );
}
