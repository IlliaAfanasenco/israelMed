import { countUpcomingPatientAppointments } from '@/core/appointments/appointment-repository';
import { getIsraelClock } from '@/core/time/israel-time';
import { SiteHeader } from '@/products/clinic-search/layout/SiteHeader';
import { getPatientSessionId } from '@/products/clinic-search/visits/patient-session';

export default async function ClinicSearchLayout({ children }: LayoutProps<'/[locale]'>) {
  const patientSessionId = await getPatientSessionId();
  const visitCount = patientSessionId
    ? await countUpcomingPatientAppointments(patientSessionId, getIsraelClock(new Date()).date)
    : 0;

  return (
    <div className="flex h-dvh flex-col">
      <SiteHeader visitCount={visitCount} />
      {children}
    </div>
  );
}
