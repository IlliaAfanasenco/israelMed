'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { changeAppointmentStatus } from '@/core/appointments/appointment-repository';
import { requireAdministrator } from '../authentication/administrator-session';
import { notifyPatient } from './notify-patient';

const decisionSchema = z.enum(['confirmed', 'declined']);

export type DecisionResult = 'alreadyChanged' | 'notified' | 'notificationFailed' | 'noConsent';

export async function answerAppointmentRequest(
  appointmentId: string,
  decision: z.infer<typeof decisionSchema>,
): Promise<DecisionResult> {
  await requireAdministrator();
  const parsedDecision = decisionSchema.parse(decision);

  const appointment = await changeAppointmentStatus({
    appointmentId: z.string().parse(appointmentId),
    allowedFrom: parsedDecision === 'confirmed' ? ['new'] : ['new', 'confirmed'],
    newStatus: parsedDecision,
  });
  if (!appointment) return 'alreadyChanged';

  const sendResult = await notifyPatient(appointment, parsedDecision);
  revalidatePath('/', 'layout');
  if (!sendResult) return 'noConsent';
  return sendResult.status === 'failed' ? 'notificationFailed' : 'notified';
}
