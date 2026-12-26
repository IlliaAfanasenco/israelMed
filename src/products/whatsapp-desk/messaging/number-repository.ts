import 'server-only';
import { and, asc, eq, ne } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { clinics, conversations, whatsappNumbers } from '@/core/database/schema';

export type WhatsAppNumber = typeof whatsappNumbers.$inferSelect;
export type WhatsAppNumberFields = Pick<WhatsAppNumber, 'phoneNumberId' | 'displayPhone' | 'accessTokenVariable'>;

export async function getNumbersWithClinics() {
  return database
    .select({
      clinicId: whatsappNumbers.clinicId,
      clinicName: clinics.name,
      phoneNumberId: whatsappNumbers.phoneNumberId,
      displayPhone: whatsappNumbers.displayPhone,
      accessTokenVariable: whatsappNumbers.accessTokenVariable,
    })
    .from(whatsappNumbers)
    .innerJoin(clinics, eq(clinics.id, whatsappNumbers.clinicId))
    .orderBy(asc(clinics.sortOrder));
}

export async function findClinicNumber(clinicId: string): Promise<WhatsAppNumber | undefined> {
  const [number] = await database.select().from(whatsappNumbers).where(eq(whatsappNumbers.clinicId, clinicId));
  return number;
}

/** Finds the clinic that owns a WhatsApp number, by the identifier that Meta sends with every webhook. */
export async function findClinicIdByNumber(phoneNumberId: string): Promise<string | undefined> {
  const [number] = await database
    .select({ clinicId: whatsappNumbers.clinicId })
    .from(whatsappNumbers)
    .where(eq(whatsappNumbers.phoneNumberId, phoneNumberId));
  return number?.clinicId;
}

/**
 * Gives a clinic its number. Returns false when another clinic already uses it.
 * WhatsApp counts the 24 hours for each number separately, so after a change the clinic
 * has to wait for a new message from the patient.
 */
export async function assignNumber(clinicId: string, fields: WhatsAppNumberFields): Promise<boolean> {
  return database.transaction(async (transaction) => {
    const [otherOwner] = await transaction
      .select({ id: whatsappNumbers.id })
      .from(whatsappNumbers)
      .where(and(eq(whatsappNumbers.phoneNumberId, fields.phoneNumberId), ne(whatsappNumbers.clinicId, clinicId)));
    if (otherOwner) return false;

    const [currentNumber] = await transaction
      .select()
      .from(whatsappNumbers)
      .where(eq(whatsappNumbers.clinicId, clinicId));
    await transaction
      .insert(whatsappNumbers)
      .values({ ...fields, id: crypto.randomUUID(), clinicId, createdAt: new Date() })
      .onConflictDoUpdate({ target: whatsappNumbers.clinicId, set: fields });

    if (currentNumber?.phoneNumberId !== fields.phoneNumberId) {
      await transaction
        .update(conversations)
        .set({ lastPatientMessageAt: null })
        .where(eq(conversations.clinicId, clinicId));
    }
    return true;
  });
}

/** The conversations stay, but the clinic cannot reply until it gets a number and a new message. */
export async function removeNumber(clinicId: string): Promise<void> {
  await database.transaction(async (transaction) => {
    await transaction.delete(whatsappNumbers).where(eq(whatsappNumbers.clinicId, clinicId));
    await transaction
      .update(conversations)
      .set({ lastPatientMessageAt: null })
      .where(eq(conversations.clinicId, clinicId));
  });
}
