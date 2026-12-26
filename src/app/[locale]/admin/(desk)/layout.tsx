import type { ReactNode } from 'react';
import { countAppointmentsByStatus } from '@/core/appointments/appointment-repository';
import { requireAdministrator } from '@/products/whatsapp-desk/authentication/administrator-session';
import { countConversationsByStatus } from '@/products/whatsapp-desk/conversations/conversation-repository';
import { AutoRefresh } from '@/products/whatsapp-desk/layout/AutoRefresh';
import { DeskSidebar } from '@/products/whatsapp-desk/layout/DeskSidebar';

export default async function DeskLayout({ children }: { children: ReactNode }) {
  await requireAdministrator();
  const [waitingConversationCount, newAppointmentCount] = await Promise.all([
    countConversationsByStatus('waitingForOperator'),
    countAppointmentsByStatus('new'),
  ]);

  return (
    <div className="flex h-dvh flex-col lg:flex-row">
      <DeskSidebar waitingConversationCount={waitingConversationCount} newAppointmentCount={newAppointmentCount} />
      <main className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</main>
      <AutoRefresh />
    </div>
  );
}
