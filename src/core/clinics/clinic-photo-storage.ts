import 'server-only';
import { and, eq, ne } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { clinicPhotos } from '@/core/database/schema';

/**
 * The only place that knows where the photos are kept. To move them to a cloud storage,
 * replace these functions: the rest of the project works only with the photo address.
 */
export interface StoredPhoto {
  content: Buffer;
  contentType: string;
}

/** Returns the public address of the photo. A new photo always gets a new address, so browsers may cache it forever. */
export async function savePhoto(clinicId: string, { content, contentType }: StoredPhoto): Promise<string> {
  const id = crypto.randomUUID();
  await database.insert(clinicPhotos).values({ id, clinicId, content, contentType, createdAt: new Date() });
  return `/api/clinic-photos/${id}`;
}

export async function readPhoto(photoId: string): Promise<StoredPhoto | undefined> {
  const [photo] = await database
    .select({ content: clinicPhotos.content, contentType: clinicPhotos.contentType })
    .from(clinicPhotos)
    .where(eq(clinicPhotos.id, photoId));
  return photo;
}

export async function deleteOtherPhotos(clinicId: string, currentPhotoUrl: string): Promise<void> {
  const currentPhotoId = currentPhotoUrl.split('/').at(-1)!;
  await database
    .delete(clinicPhotos)
    .where(and(eq(clinicPhotos.clinicId, clinicId), ne(clinicPhotos.id, currentPhotoId)));
}
