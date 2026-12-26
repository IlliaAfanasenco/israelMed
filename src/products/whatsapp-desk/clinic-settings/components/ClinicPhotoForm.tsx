'use client';

import { ImageUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef, useState, useTransition } from 'react';
import { Button } from '@/ui/Button';
import { uploadClinicPhoto, type PhotoResult } from '../clinic-settings-actions';
import { MAXIMUM_PHOTO_SIZE_IN_BYTES, MAXIMUM_PHOTO_SIZE_IN_MB, PHOTO_TYPES } from '../photo-limits';

export function ClinicPhotoForm({ clinicId, photoUrl }: { clinicId: string; photoUrl: string }) {
  const translate = useTranslations('admin.clinicSettings');
  const inputRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<PhotoResult | null>(null);
  const [isPending, startUploading] = useTransition();

  function upload(file: File | undefined) {
    if (!file) return;
    if (file.size > MAXIMUM_PHOTO_SIZE_IN_BYTES) return setResult('tooLarge');

    const formData = new FormData();
    formData.set('photo', file);
    startUploading(async () => setResult(await uploadClinicPhoto(clinicId, formData)));
  }

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-xl border border-line p-4">
      <Image src={photoUrl} alt="" width={192} height={144} className="h-27 w-36 rounded-lg object-cover" />
      <div className="flex min-w-0 flex-1 basis-56 flex-col items-start gap-2">
        <h2 className="font-bold">{translate('photo')}</h2>
        <p className="text-sm text-muted">{translate('photoHint', { size: MAXIMUM_PHOTO_SIZE_IN_MB })}</p>
        <input
          ref={inputRef}
          type="file"
          accept={PHOTO_TYPES}
          aria-label={translate('photo')}
          onChange={(event) => {
            upload(event.target.files?.[0]);
            // Lets the person choose the same file again
            event.target.value = '';
          }}
          className="sr-only"
          tabIndex={-1}
        />
        <Button variant="soft" disabled={isPending} onClick={() => inputRef.current?.click()}>
          <ImageUp className="size-4.5" aria-hidden="true" />
          {translate(isPending ? 'uploading' : 'choosePhoto')}
        </Button>
        {result && (
          <p role="status" className={result === 'saved' ? 'text-success' : 'text-danger'}>
            {translate(`photoResults.${result}`, { size: MAXIMUM_PHOTO_SIZE_IN_MB })}
          </p>
        )}
      </div>
    </section>
  );
}
