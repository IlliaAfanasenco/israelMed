import 'server-only';
import { environment } from '@/config/environment';

/** Tells which settings shared by all numbers are filled in. The values themselves never leave the server. */
export function getConnectionStatus() {
  return {
    webhookUrl: new URL('/api/whatsapp/webhook', environment.SITE_URL).toString(),
    settings: [
      { name: 'WHATSAPP_APP_SECRET', isFilled: Boolean(environment.WHATSAPP_APP_SECRET) },
      { name: 'WHATSAPP_WEBHOOK_VERIFY_TOKEN', isFilled: Boolean(environment.WHATSAPP_WEBHOOK_VERIFY_TOKEN) },
    ],
  };
}
