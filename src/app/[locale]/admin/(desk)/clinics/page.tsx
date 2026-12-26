import { getTranslations } from 'next-intl/server';
import { getClinicsForPlatform } from '@/core/clinics/clinic-repository';
import { getClinicAccess, requirePlatformAdministrator } from '@/products/whatsapp-desk/authentication/clinic-access';
import { chooseClinic } from '@/products/whatsapp-desk/clinics/clinic-actions';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';
import { Badge } from '@/ui/Badge';

export default async function ClinicsPage() {
  await requirePlatformAdministrator();
  const translate = await getTranslations();
  const [clinics, { clinic: chosenClinic }] = await Promise.all([getClinicsForPlatform(), getClinicAccess()]);

  return (
    <DeskPage title={translate('admin.navigation.clinics')} description={translate('admin.clinics.description')}>
      <form action={chooseClinic}>
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {clinics.map((clinic) => (
            <li key={clinic.id}>
              <button
                type="submit"
                name="clinicId"
                value={clinic.id}
                className="flex min-h-11 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-start hover:bg-brand-soft"
              >
                <bdi className="font-semibold">{clinic.name}</bdi>
                <span className="text-muted">{translate(`cities.${clinic.cityId}`)}</span>
                <span className="ms-auto flex gap-1.5">
                  {clinic.id === chosenClinic?.id && <Badge tone="brand">{translate('admin.clinics.chosen')}</Badge>}
                  {!clinic.isPublished && <Badge tone="warning">{translate('admin.clinics.unpublished')}</Badge>}
                  {clinic.isDemo && <Badge>{translate('common.demoData')}</Badge>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </form>
    </DeskPage>
  );
}
