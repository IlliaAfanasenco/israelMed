import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getPatientAppointments } from '@/core/appointments/appointment-repository';
import { getClinicsByIds } from '@/core/clinics/clinic-repository';
import { getIsraelClock } from '@/core/time/israel-time';
import { Link } from '@/i18n/navigation';
import { PageContainer } from '@/products/clinic-search/layout/PageContainer';
import { getPatientSessionId } from '@/products/clinic-search/visits/patient-session';
import { VisitCard } from '@/products/clinic-search/visits/VisitCard';
import { getButtonClasses } from '@/ui/button-styles';
import { EmptyState } from '@/ui/EmptyState';

export async function generateMetadata(): Promise<Metadata> {
  const translate = await getTranslations('visits');
  return { title: translate('title') };
}

export default async function VisitsPage() {
  const translate = await getTranslations();
  const patientSessionId = await getPatientSessionId();
  const appointments = patientSessionId ? await getPatientAppointments(patientSessionId) : [];
  const visitedClinics = await getClinicsByIds(appointments.map(({ clinicId }) => clinicId));
  const clinicsById = new Map(visitedClinics.map((clinic) => [clinic.id, clinic]));
  const today = getIsraelClock(new Date()).date;

  return (
    <PageContainer title={translate('visits.title')} description={translate('visits.description')}>
      {appointments.length === 0 ? (
        <EmptyState
          title={translate('visits.emptyTitle')}
          description={translate('visits.emptyDescription')}
          action={
            <Link href="/" className={getButtonClasses()}>
              {translate('saved.findClinics')}
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {appointments.map(({ id, clinicId, treatmentId, visitDate, visitTime, status }) => {
            const clinic = clinicsById.get(clinicId);
            if (!clinic) return null;
            const isActive = status === 'new' || status === 'confirmed';
            return (
              <li key={id}>
                <VisitCard
                  appointment={{ id, treatmentId, visitDate, visitTime, status }}
                  clinic={clinic}
                  canCancel={isActive && visitDate >= today}
                />
              </li>
            );
          })}
        </ul>
      )}
    </PageContainer>
  );
}
