'use client';

import { MapPin } from 'lucide-react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, type FormEvent } from 'react';
import type { Clinic } from '@/core/clinics/clinic.types';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Notice } from '@/ui/Notice';
import { BookingContactStep } from './BookingContactStep';
import { BookingVisitStep } from './BookingVisitStep';
import type { BookingForm } from './use-booking-form';

interface BookingFormDialogProps {
  clinic: Clinic;
  form: BookingForm;
  onClose: () => void;
}

export function BookingFormDialog({ clinic, form, onClose }: BookingFormDialogProps) {
  const translate = useTranslations();
  const locale = useLocale();
  const formId = useId();
  const isVisitStep = form.step === 'visit';
  const stepTitleRef = useStepFocus(form.step);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isVisitStep) form.goToStep('contact');
    else form.submit();
  }

  return (
    <Dialog
      title={translate('booking.title')}
      onClose={onClose}
      footer={
        <>
          {form.error && <Notice tone="error">{translate(`booking.errors.${form.error}`)}</Notice>}
          {isVisitStep ? (
            <Button key="next" type="submit" form={formId} disabled={!form.visitTime}>
              {translate('booking.next')}
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="soft" onClick={() => form.goToStep('visit')} disabled={form.isSubmitting}>
                {translate('booking.back')}
              </Button>
              <Button key="send" type="submit" form={formId} disabled={form.isSubmitting} className="flex-1">
                {translate(form.isSubmitting ? 'booking.submitting' : 'booking.submit')}
              </Button>
            </div>
          )}
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <Image src={clinic.photoUrl} alt="" width={88} height={72} className="h-14 w-16 rounded-lg object-cover" />
          <div>
            <h3 className="font-bold">{clinic.name}</h3>
            <p className="flex items-start gap-1 text-sm lg:text-[0.8125rem]">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {clinic.address[locale]}
            </p>
          </div>
        </div>
        <h3 ref={stepTitleRef} tabIndex={-1} className="text-sm text-muted outline-none lg:text-xs">
          {translate('booking.stepProgress', { step: isVisitStep ? 1 : 2 })} ·{' '}
          <strong className="text-ink">{translate(`booking.steps.${form.step}`)}</strong>
        </h3>
        {isVisitStep ? <BookingVisitStep clinic={clinic} form={form} /> : <BookingContactStep form={form} />}
      </form>
    </Dialog>
  );
}

/** Moves the focus to the title of a new step, so keyboard and screen reader users notice the change. */
function useStepFocus(step: BookingForm['step']) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shownStepRef = useRef(step);

  useEffect(() => {
    if (shownStepRef.current === step) return;
    shownStepRef.current = step;
    titleRef.current?.focus();
  }, [step]);

  return titleRef;
}
