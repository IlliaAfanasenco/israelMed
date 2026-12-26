import { formatPhoneNumber } from '@/core/phone/phone-number';
import type { Conversation } from './conversation.types';

/** The best available name for a patient: profile name, then phone number, then WhatsApp ID. */
export function getPatientLabel(conversation: Conversation): string {
  return conversation.patientName || getPatientContact(conversation);
}

export function getPatientContact({ patientPhone, whatsappUserId }: Conversation): string {
  return patientPhone ? formatPhoneNumber(patientPhone) : (whatsappUserId ?? '');
}
