import 'server-only';
import { environment } from '@/config/environment';
import { isWhatsAppConnected } from '../messaging/get-whatsapp-messenger';

/** Tells which settings are filled in. The values themselves never leave the server. */
export function getConnectionStatus() {
  return {
    isConnected: isWhatsAppConnected(),
    webhookUrl: new URL('/api/whatsapp/webhook', environment.SITE_URL).toString(),
    settings: [
      { name: 'WHATSAPP_ACCESS_TOKEN', isFilled: Boolean(environment.WHATSAPP_ACCESS_TOKEN) },
      { name: 'WHATSAPP_PHONE_NUMBER_ID', isFilled: Boolean(environment.WHATSAPP_PHONE_NUMBER_ID) },
      { name: 'WHATSAPP_APP_SECRET', isFilled: Boolean(environment.WHATSAPP_APP_SECRET) },
      { name: 'WHATSAPP_WEBHOOK_VERIFY_TOKEN', isFilled: Boolean(environment.WHATSAPP_WEBHOOK_VERIFY_TOKEN) },
    ],
  };
}
