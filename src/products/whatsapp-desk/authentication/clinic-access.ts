import 'server-only';
import { getLocale } from 'next-intl/server';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getClinicsByIds } from '@/core/clinics/clinic-repository';
import type { Clinic } from '@/core/clinics/clinic.types';
import { redirect } from '@/i18n/navigation';
import type { ManagedStaff } from './staff-repository';
import type { StaffMember } from './staff.types';
import { requireStaff } from './staff-session';

const COOKIE_NAME = 'desk_clinic';

/**
 * The clinic whose data this person may see now. Staff always get the clinic of their account.
 * The cookie is read only for platform administrators, who may open any clinic.
 */
export const getClinicAccess = cache(async (): Promise<{ staff: StaffMember; clinic: Clinic | undefined }> => {
  const staff = await requireStaff();
  const clinicId =
    staff.role === 'platformAdministrator' ? (await cookies()).get(COOKIE_NAME)?.value : staff.clinicId;
  const [clinic] = clinicId ? await getClinicsByIds([clinicId]) : [];
  return { staff, clinic };
});

/** Call it at the start of every page and action with data of a clinic, and pass `clinic.id` to every query. */
export async function requireClinicAccess(): Promise<{ staff: StaffMember; clinic: Clinic }> {
  const { staff, clinic } = await getClinicAccess();
  if (clinic) return { staff, clinic };
  if (staff.role !== 'platformAdministrator') notFound();
  return redirect({ href: '/admin/clinics', locale: await getLocale() });
}

/**
 * For the settings of a clinic: operators see "Page not found".
 * Actions also pass the clinic their form was opened for. It must be the current one, so a forged id does nothing,
 * and a platform administrator with two tabs cannot save the settings of one clinic into another.
 */
export async function requireClinicManager(formClinicId?: string): Promise<{ staff: StaffMember; clinic: Clinic }> {
  const access = await requireClinicAccess();
  if (access.staff.role === 'operator') notFound();
  if (formClinicId !== undefined && formClinicId !== access.clinic.id) notFound();
  return access;
}

/** For the accounts of other people. `managedStaff` must be passed to every query. */
export async function requireStaffManager(): Promise<{ staff: StaffMember; managedStaff: ManagedStaff }> {
  const staff = await requireStaff();
  if (staff.role === 'platformAdministrator') return { staff, managedStaff: 'everybody' };
  if (staff.role !== 'clinicAdministrator' || !staff.clinicId) notFound();
  return { staff, managedStaff: { operatorsOfClinicId: staff.clinicId } };
}

/** For pages and actions that concern all clinics. Other people see "Page not found". */
export async function requirePlatformAdministrator(): Promise<StaffMember> {
  const staff = await requireStaff();
  if (staff.role !== 'platformAdministrator') notFound();
  return staff;
}

export async function rememberChosenClinic(clinicId: string): Promise<void> {
  (await cookies()).set(COOKIE_NAME, clinicId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

export async function forgetChosenClinic(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}
