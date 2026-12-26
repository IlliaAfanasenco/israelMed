import { getTranslations } from 'next-intl/server';
import { getAppointmentsByStatus } from '@/core/appointments/appointment-repository';
import { appointmentStatuses } from '@/core/appointments/appointment.types';
import { AppointmentRequestCard } from '@/products/whatsapp-desk/appointments/components/AppointmentRequestCard';
import { requireClinicAccess } from '@/products/whatsapp-desk/authentication/clinic-access';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';
import { FilterTabs } from '@/products/whatsapp-desk/layout/FilterTabs';

export default async function AppointmentsPage({ searchParams }: PageProps<'/[locale]/admin/appointments'>) {
  const { clinic } = await requireClinicAccess();
  const translate = await getTranslations();
  const requestedStatus = (await searchParams).status;
  const statusFilter = appointmentStatuses.find((status) => status === requestedStatus);
  const appointments = await getAppointmentsByStatus(clinic.id, statusFilter);

  return (
    <DeskPage title={translate('admin.navigation.appointments')} description={translate('admin.appointments.description')}>
      <FilterTabs
        path="/admin/appointments"
        currentValue={statusFilter}
        options={[
          { value: undefined, label: translate('admin.appointments.all') },
          ...appointmentStatuses.map((status) => ({
            value: status,
            label: translate(`appointmentStatuses.${status}`),
          })),
        ]}
      />
      {appointments.length === 0 ? (
        <p className="text-muted">{translate('admin.appointments.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {appointments.map((appointment) => (
            <li key={appointment.id}>
              <AppointmentRequestCard appointment={appointment} clinicName={clinic.name} />
            </li>
          ))}
        </ul>
      )}
    </DeskPage>
  );
}
