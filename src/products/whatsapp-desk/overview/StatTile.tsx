import { Link } from '@/i18n/navigation';

interface StatTileProps {
  label: string;
  value: number;
  href: string;
}

export function StatTile({ label, value, href }: StatTileProps) {
  return (
    <Link href={href} className="rounded-xl border border-line p-3.5 hover:border-brand">
      <strong className="heading-tight block text-2xl">{value}</strong>
      <span className="text-muted">{label}</span>
    </Link>
  );
}
