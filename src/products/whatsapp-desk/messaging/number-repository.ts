import 'server-only';
import { and, eq } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { whatsappNumbers } from '@/core/database/schema';

/** Finds the clinic that owns a WhatsApp number, by the identifier that Meta sends with every webhook. */
export async function findClinicIdByNumber(phoneNumberId: string): Promise<string | undefined> {
  const [number] = await database
    .select({ clinicId: whatsappNumbers.clinicId })
    .from(whatsappNumbers)
    .where(and(eq(whatsappNumbers.phoneNumberId, phoneNumberId), eq(whatsappNumbers.isEnabled, true)));
  return number?.clinicId;
}
