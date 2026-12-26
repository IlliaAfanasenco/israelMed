'use client';

import type { Clinic } from '@/core/clinics/clinic.types';
import { BookingConfirmation } from './BookingConfirmation';
import { BookingFormDialog } from './BookingFormDialog';
import { useBookingForm } from './use-booking-form';

interface BookingDialogProps {
  clinic: Clinic;
  onClose: () => void;
}

/** Shows the appointment form, and the confirmation after it is sent. */
export function BookingDialog({ clinic, onClose }: BookingDialogProps) {
  const form = useBookingForm(clinic);

  return form.isSaved ? (
    <BookingConfirmation clinic={clinic} form={form} onClose={onClose} />
  ) : (
    <BookingFormDialog clinic={clinic} form={form} onClose={onClose} />
  );
}
