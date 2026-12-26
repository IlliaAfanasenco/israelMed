const REPLY_WINDOW_IN_MS = 24 * 60 * 60 * 1000;

/** WhatsApp allows free-form replies only within 24 hours after the patient's last message. */
export function isReplyWindowOpen(lastPatientMessageAt: Date | null, moment: Date): boolean {
  return lastPatientMessageAt !== null && moment.getTime() - lastPatientMessageAt.getTime() < REPLY_WINDOW_IN_MS;
}
