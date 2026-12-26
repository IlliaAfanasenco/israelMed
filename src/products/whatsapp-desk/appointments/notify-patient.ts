import 'server-only';
import { createFormatter, createTranslator } from 'next-intl';
import { environment } from '@/config/environment';
import type { Appointment } from '@/core/appointments/appointment.types';
import { getClinicsByIds } from '@/core/clinics/clinic-repository';
import { calendarDateToUtc } from '@/core/time/israel-time';
import type { Locale } from '@/i18n/routing';
import { findOrCreateConversation, saveOutgoingMessage } from '../conversations/conversation-repository';
import { getWhatsAppMessenger } from '../messaging/get-whatsapp-messenger';
import type { SendResult } from '../messaging/whatsapp-messenger';

type NotificationKind = 'confirmed' | 'declined';

const templateNames: Record<NotificationKind, string> = {
  confirmed: environment.WHATSAPP_TEMPLATE_APPOINTMENT_CONFIRMED,
  declined: environment.WHATSAPP_TEMPLATE_APPOINTMENT_DECLINED,
};

/**
 * Tells the patient about the clinic's decision. A template is used because the patient may not have
 * written to us in the last 24 hours. Returns null when the patient has not agreed to messages.
 */
export async function notifyPatient(appointment: Appointment, kind: NotificationKind): Promise<SendResult | null> {
  if (!appointment.hasWhatsappConsent) return null;

  const [clinic] = await getClinicsByIds([appointment.clinicId]);
  if (!clinic) throw new Error(`Clinic ${appointment.clinicId} does not exist`);

  const locale = appointment.patientLocale;
  const visitDate = createFormatter({ locale }).dateTime(calendarDateToUtc(appointment.visitDate), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  const details = {
    name: appointment.patientName,
    clinic: clinic.name,
    date: visitDate,
    time: appointment.visitTime,
  };

  const { conversation } = await findOrCreateConversation({
    clinicId: appointment.clinicId,
    phoneNumber: appointment.patientPhone,
    whatsappUserId: null,
    name: appointment.patientName,
    language: locale,
  });
  const messenger = await getWhatsAppMessenger(appointment.clinicId);
  const sendResult = await messenger.sendTemplate(
    { phoneNumber: appointment.patientPhone, whatsappUserId: conversation.whatsappUserId },
    {
      name: templateNames[kind],
      language: locale,
      // The order must match {{1}}, {{2}}, {{3}}, {{4}} in the approved template
      bodyParameters: [details.name, details.clinic, details.date, details.time],
    },
  );

  await saveOutgoingMessage({
    conversation,
    author: 'assistant',
    text: await renderNotificationText(locale, kind, details),
    phoneNumberId: messenger.phoneNumberId,
    sendResult,
  });
  return sendResult;
}

/** The same text as in the template, so that the operator sees what the patient has received. */
async function renderNotificationText(
  locale: Locale,
  kind: NotificationKind,
  details: Record<'name' | 'clinic' | 'date' | 'time', string>,
): Promise<string> {
  const messages = (await import(`@/messages/${locale}.json`)).default;
  const translate = createTranslator({ locale, messages, namespace: 'notifications' });
  return translate(kind, details);
}
