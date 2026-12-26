import { readPhoto } from '@/core/clinics/clinic-photo-storage';

/** Photos are public, like the clinic pages. */
export async function GET(_request: Request, { params }: RouteContext<'/api/clinic-photos/[photoId]'>) {
  const photo = await readPhoto((await params).photoId);
  if (!photo) return new Response('Not found', { status: 404 });

  return new Response(new Uint8Array(photo.content), {
    headers: { 'Content-Type': photo.contentType, 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
