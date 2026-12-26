'use client';

import { BookingDialog } from '../booking/BookingDialog';
import { ClinicDetailsDialog } from './ClinicDetailsDialog';
import type { ClinicDialogsController } from './use-clinic-dialogs';

export function ClinicDialogs({ dialogs }: { dialogs: ClinicDialogsController }) {
  const { openDialog, openBooking, close } = dialogs;
  if (!openDialog) return null;

  return openDialog.type === 'details' ? (
    <ClinicDetailsDialog
      result={openDialog.result}
      onRequestAppointment={() => openBooking(openDialog.result)}
      onClose={close}
    />
  ) : (
    <BookingDialog clinic={openDialog.result.clinic} onClose={close} />
  );
}
