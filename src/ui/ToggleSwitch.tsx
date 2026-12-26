import clsx from 'clsx';

interface ToggleSwitchProps {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  isDisabled?: boolean;
}

export function ToggleSwitch({ label, isOn, onChange, isDisabled = false }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      disabled={isDisabled}
      onClick={() => onChange(!isOn)}
      className="inline-flex min-h-11 items-center gap-2 lg:min-h-9 whitespace-nowrap disabled:opacity-55"
    >
      <span className={clsx('flex h-5 w-9 items-center rounded-full p-0.5 transition-colors', isOn ? 'bg-brand' : 'bg-[#a7b1c2]')}>
        <span
          className={clsx(
            'size-4 rounded-full bg-white shadow transition-transform',
            isOn && 'translate-x-4 rtl:-translate-x-4',
          )}
        />
      </span>
      {label}
    </button>
  );
}
