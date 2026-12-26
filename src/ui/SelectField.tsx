import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

export interface SelectOption<Value extends string> {
  value: Value;
  label: string;
}

interface SelectFieldProps<Value extends string> {
  label: string;
  value: Value;
  options: SelectOption<Value>[];
  onChange: (value: Value) => void;
  icon?: ReactNode;
  /** Highlights the field when a filter is applied. */
  isActive?: boolean;
  className?: string;
}

export function SelectField<Value extends string>({
  label,
  value,
  options,
  onChange,
  icon,
  isActive = false,
  className,
}: SelectFieldProps<Value>) {
  return (
    <div className={clsx('relative', className)}>
      {icon && (
        <span className={clsx('pointer-events-none absolute inset-y-0 start-2.5 flex items-center', isActive && 'text-brand')}>
          {icon}
        </span>
      )}
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as Value)}
        className={clsx(
          'h-11 w-full lg:h-9 appearance-none truncate rounded-lg border pe-8 transition-colors hover:border-brand',
          icon ? 'ps-9' : 'ps-3',
          isActive ? 'border-brand bg-brand-faint text-brand' : 'border-field bg-white',
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-white text-ink">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2" aria-hidden="true" />
    </div>
  );
}
