import { getTranslations } from 'next-intl/server';
import { getClinicsForPlatform } from '@/core/clinics/clinic-repository';
import { getClinicAccess, requireStaffManager } from '@/products/whatsapp-desk/authentication/clinic-access';
import { getManagedStaff } from '@/products/whatsapp-desk/authentication/staff-repository';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';
import { NewStaffForm } from '@/products/whatsapp-desk/staff/components/NewStaffForm';
import { StaffCard } from '@/products/whatsapp-desk/staff/components/StaffCard';

export default async function StaffPage() {
  const { staff, managedStaff } = await requireStaffManager();
  const translate = await getTranslations('admin');
  const isPlatformAdministrator = managedStaff === 'everybody';
  const [people, clinics, { clinic }] = await Promise.all([
    getManagedStaff(managedStaff),
    isPlatformAdministrator ? getClinicsForPlatform() : undefined,
    getClinicAccess(),
  ]);
  const clinicOptions = clinics?.map(({ id, name }) => ({ id, name }));
  const now = new Date();
  const firstClinicId = clinic?.id ?? clinicOptions?.[0]?.id;

  return (
    <DeskPage
      title={translate('navigation.staff')}
      description={translate(isPlatformAdministrator ? 'staff.platformDescription' : 'staff.clinicDescription')}
    >
      {firstClinicId && <NewStaffForm key={firstClinicId} clinics={clinicOptions} clinicId={firstClinicId} />}
      {people.length === 0 ? (
        <p className="text-muted">{translate('staff.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {people.map((person) => (
            <li key={person.id}>
              <StaffCard
                person={person}
                isTemporaryPasswordExpired={
                  person.temporaryPasswordExpiresAt !== null && person.temporaryPasswordExpiresAt <= now
                }
                isCurrentPerson={person.id === staff.id}
                clinics={clinicOptions}
              />
            </li>
          ))}
        </ul>
      )}
    </DeskPage>
  );
}
