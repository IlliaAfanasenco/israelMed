import { getTranslations } from 'next-intl/server';
import { getFutureVisits } from '@/core/appointments/appointment-repository';
import { findVisitConflicts } from '@/core/appointments/visit-conflicts';
import { getIsraelClock } from '@/core/time/israel-time';
import { requireClinicManager } from '@/products/whatsapp-desk/authentication/clinic-access';
import { ClinicPhotoForm } from '@/products/whatsapp-desk/clinic-settings/components/ClinicPhotoForm';
import { ClinicSettingsForm } from '@/products/whatsapp-desk/clinic-settings/components/ClinicSettingsForm';
import { PublicationSwitch } from '@/products/whatsapp-desk/clinic-settings/components/PublicationSwitch';
import { VisitConflictsNotice } from '@/products/whatsapp-desk/clinic-settings/components/VisitConflictsNotice';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';
import { isWhatsAppConnected } from '@/products/whatsapp-desk/messaging/get-whatsapp-messenger';
import { findClinicNumber } from '@/products/whatsapp-desk/messaging/number-repository';
import { Badge } from '@/ui/Badge';

export default async function ClinicSettingsPage() {
  const { staff, clinic } = await requireClinicManager();
  const translate = await getTranslations('admin');
  const [futureVisits, number, isConnected] = await Promise.all([
    getFutureVisits(clinic.id, getIsraelClock(new Date()).date),
    findClinicNumber(clinic.id),
    isWhatsAppConnected(clinic.id),
  ]);

  return (
    <DeskPage title={translate('navigation.clinicSettings')} description={translate('clinicSettings.description')}>
      <VisitConflictsNotice conflicts={findVisitConflicts(clinic, futureVisits)} />
      {/* The keys: another clinic must never get the values typed for this one */}
      <ClinicPhotoForm key={`photo-${clinic.id}`} clinicId={clinic.id} photoUrl={clinic.photoUrl} />
      <ClinicSettingsForm key={`settings-${clinic.id}`} clinic={clinic} />
      <section className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-line px-4 py-3">
        <h2 className="font-bold">WhatsApp</h2>
        {number && <bdi dir="ltr">{number.displayPhone}</bdi>}
        <Badge tone={isConnected ? 'success' : 'warning'}>
          {translate(`clinicSettings.whatsapp.${isConnected ? 'connected' : 'simulated'}`)}
        </Badge>
      </section>
      {staff.role === 'platformAdministrator' && (
        <PublicationSwitch clinicId={clinic.id} isPublished={clinic.isPublished} />
      )}
    </DeskPage>
  );
}
