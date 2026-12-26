import './load-environment';
import { getBookableDays } from '@/core/appointments/appointment-slots';
import { createAppointment } from '@/core/appointments/appointment-repository';
import { findPublishedClinic } from '@/core/clinics/clinic-repository';
import { database } from '@/core/database/client';
import { appointments, autoReplyRules, conversations } from '@/core/database/schema';
import { defaultAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/default-auto-reply-rules';
import { handleIncomingMessage } from '@/products/whatsapp-desk/conversations/handle-incoming-message';
import { isWhatsAppConnected } from '@/products/whatsapp-desk/messaging/get-whatsapp-messenger';

const demoClinicId = 'palm-dental-center';

/** Placeholder numbers. Remove the demo database before connecting real WhatsApp. */
const demoMessages = [
  { phoneNumber: '972500000001', senderName: 'Noa (demo)', text: 'שלום, אפשר לקבוע תור לניקוי שיניים?' },
  { phoneNumber: '972500000002', senderName: 'Марина (демо)', text: 'Здравствуйте! Сколько стоит имплант в Хайфе?' },
  { phoneNumber: '972500000003', senderName: 'David (demo)', text: 'Hi, do you work with Maccabi?' },
];

async function seedAutoReplies() {
  if ((await database.$count(autoReplyRules)) > 0) return;
  await database.insert(autoReplyRules).values(defaultAutoReplyRules);
  console.log('Added the default auto-replies.');
}

async function seedDemoConversations() {
  // Demo patients must never receive real messages
  if ((await isWhatsAppConnected(demoClinicId)) || (await database.$count(conversations)) > 0) return;
  for (const message of demoMessages) {
    await handleIncomingMessage(demoClinicId, {
      ...message,
      whatsappMessageId: `demo-${message.phoneNumber}`,
      whatsappUserId: null,
      phoneNumberId: null,
      sentAt: new Date(),
    });
  }
  console.log('Added demo conversations.');
}

async function seedDemoAppointment() {
  if ((await isWhatsAppConnected(demoClinicId)) || (await database.$count(appointments)) > 0) return;
  const clinic = await findPublishedClinic(demoClinicId);
  const firstDay = clinic && getBookableDays(clinic.weeklyHours, [], new Date())[0];
  if (!firstDay) return;

  await createAppointment({
    clinicId: clinic.id,
    patientSessionId: 'demo',
    patientName: 'Noa (demo)',
    patientPhone: '972500000001',
    patientLocale: 'he',
    treatmentId: 'cleaning',
    visitDate: firstDay.date,
    visitTime: '10:00',
    hasWhatsappConsent: true,
  });
  console.log('Added a demo appointment request.');
}

await seedAutoReplies();
await seedDemoConversations();
await seedDemoAppointment();
