import clsx from 'clsx';
import { Link } from '@/i18n/navigation';

interface FilterTabsProps {
  path: string;
  /** `undefined` stands for the first tab, "All". */
  currentValue: string | undefined;
  options: { value: string | undefined; label: string }[];
}

/** Tabs that keep the chosen status in the page address. */
export function FilterTabs({ path, currentValue, options }: FilterTabsProps) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <li key={option.label}>
          <Link
            href={{ pathname: path, query: option.value ? { status: option.value } : undefined }}
            aria-current={option.value === currentValue ? 'page' : undefined}
            className={clsx(
              'flex min-h-9 items-center rounded-full px-3 text-sm lg:min-h-7 lg:px-2.5 lg:text-xs font-semibold',
              option.value === currentValue ? 'bg-ink text-white' : 'bg-surface hover:bg-brand-soft',
            )}
          >
            {option.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
