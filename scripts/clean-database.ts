import './load-environment';
import { deleteExpiredUnroutedMessages } from '@/products/whatsapp-desk/webhook/unrouted-messages';

/** For a daily schedule on the server. The site also does this by itself when it is used. */
console.log(`Удалено старых сообщений на неизвестные номера: ${await deleteExpiredUnroutedMessages()}.`);
