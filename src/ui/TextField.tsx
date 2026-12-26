import clsx from 'clsx';
import type { ComponentProps } from 'react';

interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
}

export function TextField({ label, className, ...inputProps }: TextFieldProps) {
  return (
    <label className={clsx('flex flex-col gap-1.5 font-semibold', className)}>
      {label}
      <input
        className="h-11 w-full lg:h-10 rounded-lg border border-field px-3 font-normal placeholder:text-muted"
        {...inputProps}
      />
    </label>
  );
}
