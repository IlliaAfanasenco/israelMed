export function ToothPinLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 40" className={className} aria-hidden="true">
      <path
        className="fill-brand"
        d="M16 0C7.2 0 0 7 0 15.7 0 26 16 40 16 40s16-14 16-24.300C32 7 24.800 0 16 0Z"
      />
      <path
        fill="white"
        d="M11 7.500c-2.900 0-4.800 2.300-4.500 5.300.2 2.200 1.300 3.600 1.700 6.200.4 2.700.6 7.200 2.700 7.200 2.300 0 1.900-6.400 5.100-6.400s2.800 6.400 5.100 6.400c2.100 0 2.300-4.500 2.700-7.200.4-2.600 1.500-4 1.700-6.200.3-3-1.600-5.300-4.500-5.300-2 0-3.100 1-5 1s-3-1-5-1Z"
      />
    </svg>
  );
}
