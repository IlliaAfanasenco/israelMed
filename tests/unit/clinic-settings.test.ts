import type { Client } from '@libsql/client';
import { eq } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/libsql/migrator';
import sharp from 'sharp';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeRequest } from './fake-request';
import { addStaff, clinicA, clinicB, signInAs } from './staff-fixtures';
import { GET } from '@/app/api/clinic-photos/[photoId]/route';
import { createAppointment, getAppointmentsByStatus, getFutureVisits } from '@/core/appointments/appointment-repository';
import { findVisitConflicts } from '@/core/appointments/visit-conflicts';
import { getClinicsByIds, getPublishedClinics } from '@/core/clinics/clinic-repository';
import type { WeeklyHours } from '@/core/clinics/clinic.types';
import { createWeeklyHours } from '@/core/clinics/opening-hours';
import { database } from '@/core/database/client';
import { appointments, clinicPhotos, clinics } from '@/core/database/schema';
import {
  changeClinicPublication,
  saveClinicSettings,
  uploadClinicPhoto,
  type ClinicSettings,
} from '@/products/whatsapp-desk/clinic-settings/clinic-settings-actions';

const settings: ClinicSettings = {
  weeklyHours: createWeeklyHours({ sundayToThursday: { opensAt: '10:00', closesAt: '16:00' } }),
  treatments: ['cleaning', 'implants'],
  healthFunds: ['leumit'],
  languages: ['hebrew', 'arabic'],
};

const readClinic = async (clinicId: string) =>
  (await database.select().from(clinics).where(eq(clinics.id, clinicId)))[0]!;
const readPhotos = (clinicId: string) => database.select().from(clinicPhotos).where(eq(clinicPhotos.clinicId, clinicId));

const createPicture = () => sharp({ create: { width: 40, height: 20, channels: 3, background: 'red' } });

function createForm(content: Uint8Array, name = 'photo.jpg', type = 'image/jpeg') {
  const formData = new FormData();
  formData.set('photo', new File([new Uint8Array(content)], name, { type }));
  return formData;
}

beforeAll(async () => {
  await migrate(database, { migrationsFolder: './drizzle' });
  await addStaff();
});

beforeEach(() => signInAs('administratorA'));

describe('clinic settings', () => {
  it('are saved and shown in the search', async () => {
    expect(await saveClinicSettings(clinicA, settings)).toBe(true);
    const clinic = (await getPublishedClinics()).find(({ id }) => id === clinicA);
    expect(clinic).toMatchObject({ weeklyHours: settings.weeklyHours, healthFunds: ['leumit'] });
    expect([...clinic!.treatments].sort()).toEqual(['cleaning', 'implants']);
  });

  it.each<[string, object]>([
    ['no working days', { weeklyHours: Object.fromEntries(Object.keys(settings.weeklyHours).map((day) => [day, null])) }],
    ['closing before opening', { weeklyHours: { ...settings.weeklyHours, friday: { opensAt: '14:00', closesAt: '09:00' } } }],
    ['a time that is not a half hour', { weeklyHours: { ...settings.weeklyHours, friday: { opensAt: '09:15', closesAt: '13:00' } } }],
    ['no treatments', { treatments: [] }],
    ['an unknown treatment', { treatments: ['surgery'] }],
  ])('refuse %s', async (_name, changes) => {
    const before = await readClinic(clinicA);
    expect(await saveClinicSettings(clinicA, { ...settings, ...changes } as ClinicSettings)).toBe(false);
    expect(await readClinic(clinicA)).toEqual(before);
  });

  it('cannot smuggle other fields of the clinic', async () => {
    const forged = { ...settings, rating: 5, isPublished: false, name: 'Hacked' } as ClinicSettings;
    const before = await readClinic(clinicA);
    await saveClinicSettings(clinicA, forged);
    expect(await readClinic(clinicA)).toMatchObject({ rating: before.rating, isPublished: true, name: before.name });
  });
});

describe('visits booked before the settings changed', () => {
  const book = (visitDate: string, visitTime: string, treatmentId: 'cleaning' | 'veneers') =>
    createAppointment({
      clinicId: clinicA, patientSessionId: 'patient', patientName: 'Dana', patientPhone: '972500000001',
      patientLocale: 'he', treatmentId, visitDate, visitTime, hasWhatsappConsent: true,
    });

  it('stay, and the clinic is warned about the ones that no longer fit', async () => {
    // 27 December 2026 is a Sunday, 1 January 2027 is a Friday
    await book('2026-12-27', '10:00', 'cleaning');
    await book('2026-12-27', '15:30', 'cleaning');
    await book('2026-12-27', '16:00', 'cleaning');
    await book('2026-12-28', '10:00', 'veneers');
    await book('2027-01-01', '10:00', 'cleaning');
    await book('2026-12-20', '08:00', 'cleaning');
    const before = await database.select().from(appointments);

    expect(await saveClinicSettings(clinicA, settings)).toBe(true);
    expect(await database.select().from(appointments)).toEqual(before);
    expect(await getAppointmentsByStatus(clinicA)).toHaveLength(6);

    const [clinic] = await getClinicsByIds([clinicA]);
    const conflicts = findVisitConflicts(clinic!, await getFutureVisits(clinicA, '2026-12-26'));
    expect(conflicts.map(({ appointment, reason }) => [appointment.visitDate, appointment.visitTime, reason])).toEqual([
      ['2026-12-27', '16:00', 'outsideHours'],
      ['2026-12-28', '10:00', 'treatmentRemoved'],
      ['2027-01-01', '10:00', 'outsideHours'],
    ]);
  });
});

describe('clinic photos', () => {
  it.each(['jpeg', 'png', 'webp'] as const)('accept %s, delete the metadata and keep only the latest file', async (format) => {
    const withMetadata = await createPicture()
      .withExif({ IFD0: { Copyright: 'Secret owner' }, IFD3: { GPSLatitudeRef: 'N' } })
      .toFormat(format)
      .toBuffer();
    expect((await sharp(withMetadata).metadata()).exif).toBeDefined();

    expect(await uploadClinicPhoto(clinicA, createForm(withMetadata))).toBe('saved');
    const photos = await readPhotos(clinicA);
    expect(photos).toHaveLength(1);
    const metadata = await sharp(photos[0]!.content).metadata();
    expect(metadata).toMatchObject({ format: 'webp', width: 40, height: 20 });
    expect([metadata.exif, metadata.xmp, metadata.iptc]).toEqual([undefined, undefined, undefined]);
    expect(photos[0]!.content.includes('Secret owner')).toBe(false);

    const photoUrl = (await readClinic(clinicA)).photoUrl;
    expect(photoUrl).toBe(`/api/clinic-photos/${photos[0]!.id}`);
    const response = await GET(new Request('http://localhost'), { params: Promise.resolve({ photoId: photos[0]!.id }) });
    expect(response.headers.get('content-type')).toBe('image/webp');
    expect(Buffer.from(await response.arrayBuffer())).toEqual(photos[0]!.content);
  });

  it('refuse other files, whatever their name and type say', async () => {
    const before = await readClinic(clinicA);
    const jpegStart = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    const files = [
      Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
      Buffer.from('<html></html>'),
      await createPicture().gif().toBuffer(),
      Buffer.concat([jpegStart, Buffer.from('this is not a picture')]),
      Buffer.alloc(0),
    ];
    for (const file of files) expect(await uploadClinicPhoto(clinicA, createForm(file))).toBe('wrongType');
    expect(await uploadClinicPhoto(clinicA, new FormData())).toBe('wrongType');
    expect(await uploadClinicPhoto(clinicA, createForm(Buffer.alloc(5 * 1024 * 1024 + 1)))).toBe('tooLarge');
    expect(await readClinic(clinicA)).toEqual(before);
  });

  it('are not loaded with the list of clinics', async () => {
    const { $client } = database as unknown as { $client: Client };
    const query = vi.spyOn($client, 'execute');
    await getPublishedClinics();
    const statements = query.mock.calls.map(([statement]) => JSON.stringify(statement));
    query.mockRestore();
    expect(statements.length).toBeGreaterThan(0);
    expect(statements.join()).not.toContain('clinic_photos');
  });
});

describe('clinic A against clinic B: settings and photo', () => {
  it.each(['administratorA', 'operatorA'])('%s cannot change B, even with a forged clinic id and cookie', async (account) => {
    const photo = await createPicture().jpeg().toBuffer();
    await signInAs('administratorB');
    await uploadClinicPhoto(clinicB, createForm(photo));
    const before = { clinic: await readClinic(clinicB), photos: await readPhotos(clinicB) };

    await signInAs(account, clinicB);
    await expect(saveClinicSettings(clinicB, settings)).rejects.toThrow(/404/);
    await expect(uploadClinicPhoto(clinicB, createForm(photo))).rejects.toThrow(/404/);
    await expect(changeClinicPublication(clinicB, false)).rejects.toThrow(/404/);
    // The same answer as for a clinic that does not exist
    await expect(saveClinicSettings('no-such-clinic', settings)).rejects.toThrow(/404/);
    expect({ clinic: await readClinic(clinicB), photos: await readPhotos(clinicB) }).toEqual(before);
  });

  it('uploading a photo for A does not delete the photo of B', async () => {
    const before = await readPhotos(clinicB);
    expect(before).toHaveLength(1);
    expect(await uploadClinicPhoto(clinicA, createForm(await createPicture().png().toBuffer()))).toBe('saved');
    expect(await readPhotos(clinicB)).toEqual(before);
  });

  it('an operator cannot change the settings of the own clinic', async () => {
    await signInAs('operatorA');
    const before = await readClinic(clinicA);
    await expect(saveClinicSettings(clinicA, settings)).rejects.toThrow(/404/);
    await expect(uploadClinicPhoto(clinicA, new FormData())).rejects.toThrow(/404/);
    expect(await readClinic(clinicA)).toEqual(before);
  });

  it('an administrator of A cannot unpublish even the own clinic', async () => {
    await expect(changeClinicPublication(clinicA, false)).rejects.toThrow(/404/);
  });

  it('a platform administrator changes only the chosen clinic, and can unpublish it', async () => {
    await signInAs('platform', clinicA);
    const before = await readClinic(clinicB);
    const weeklyHours: WeeklyHours = { ...settings.weeklyHours, sunday: null };
    await expect(saveClinicSettings(clinicB, { ...settings, weeklyHours })).rejects.toThrow(/404/);
    expect(await readClinic(clinicB)).toEqual(before);

    await changeClinicPublication(clinicA, false);
    expect((await getPublishedClinics()).some(({ id }) => id === clinicA)).toBe(false);
    await changeClinicPublication(clinicA, true);
  });

  it('nobody can do it without signing in', async () => {
    fakeRequest.cookies.clear();
    await expect(saveClinicSettings(clinicA, settings)).rejects.toThrow('/admin/sign-in');
    await expect(uploadClinicPhoto(clinicA, new FormData())).rejects.toThrow('/admin/sign-in');
  });
});
