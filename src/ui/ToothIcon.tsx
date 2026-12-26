/** Matches the stroke style of the lucide-react icons, which have no tooth. */
export function ToothIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7.500 3C4.900 3 3.300 5 3.500 7.800c.2 2.400 1.200 3.700 1.600 6.200.4 2.700.5 7 2.400 7 2.200 0 1.600-6.500 4.500-6.500s2.300 6.500 4.500 6.500c1.900 0 2-4.300 2.400-7 .4-2.500 1.400-3.800 1.600-6.200C20.700 5 19.100 3 16.500 3 14.700 3 13.700 4 12 4S9.300 3 7.500 3Z" />
    </svg>
  );
}
