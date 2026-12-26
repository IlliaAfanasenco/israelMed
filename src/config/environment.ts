import 'server-only';
import { z } from 'zod';

const optionalText = z
  .string()
  .optional()
  .transform((value) => value?.trim() || undefined);

const environmentSchema = z.object({
  SITE_URL: z.url().default('http://localhost:3000'),
  DATABASE_URL: z.string().min(1).default('file:./data/israelmeds.db'),
  DATABASE_AUTH_TOKEN: optionalText,
  /** "true" only behind a proxy that adds the visitor's address to X-Forwarded-For itself. */
  TRUST_PROXY: z.stringbool().default(false),
  WHATSAPP_ACCESS_TOKEN: optionalText,
  WHATSAPP_PHONE_NUMBER_ID: optionalText,
  WHATSAPP_APP_SECRET: optionalText,
  WHATSAPP_WEBHOOK_VERIFY_TOKEN: optionalText,
  WHATSAPP_GRAPH_API_VERSION: z.string().regex(/^v\d+\.\d+$/).default('v26.0'),
  WHATSAPP_TEMPLATE_APPOINTMENT_CONFIRMED: z.string().min(1).default('appointment_confirmed'),
  WHATSAPP_TEMPLATE_APPOINTMENT_DECLINED: z.string().min(1).default('appointment_declined'),
});

/** Server settings, validated once. Never import this file into client components. */
export const environment = environmentSchema.parse(process.env);
