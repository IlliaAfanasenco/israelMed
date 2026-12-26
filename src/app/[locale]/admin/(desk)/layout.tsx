import type { ReactNode } from 'react';
import { countAppointmentsByStatus } from '@/core/appointments/appointment-repository';
import { getClinicAccess } from '@/products/whatsapp-desk/authentication/clinic-access';
import { countConversationsByStatus } from '@/products/whatsapp-desk/conversations/conversation-repository';
import { AutoRefresh } from '@/products/whatsapp-desk/layout/AutoRefresh';
import { DeskSidebar } from '@/products/whatsapp-desk/layout/DeskSidebar';

export default async function DeskLayout({ children }: { children: ReactNode }) {
  const { staff, clinic } = await getClinicAccess();
  const [waitingConversationCount, newAppointmentCount] = clinic
    ? await Promise.all([
        countConversationsByStatus(clinic.id, 'waitingForOperator'),
        countAppointmentsByStatus(clinic.id, 'new'),
      ])
    : [0, 0];

  return (
    <div className="flex h-dvh flex-col lg:flex-row">
      <DeskSidebar
        clinicName={clinic?.name}
        isPlatformAdministrator={staff.role === 'platformAdministrator'}
        waitingConversationCount={waitingConversationCount}
        newAppointmentCount={newAppointmentCount}
      />
      <main className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</main>
      <AutoRefresh />
    </div>
  );
}
