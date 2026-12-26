import './load-environment';
import { forgetSignInAttempts } from '@/products/whatsapp-desk/authentication/sign-in-attempts';
import { emailSchema } from '@/products/whatsapp-desk/authentication/staff-repository';

/** Removes the block after too many failed sign-ins: for the given email, or for everybody. */
const [typedEmail] = process.argv.slice(2);
const email = typedEmail && emailSchema.safeParse(typedEmail).data;

if (typedEmail && !email) {
  console.error('Неверный email.');
  process.exit(1);
}

const attemptCount = await forgetSignInAttempts(email || undefined);
const target = email ? `для ${email}` : 'для всех';
console.log(attemptCount > 0 ? `Блокировка снята ${target}.` : `Неудачных попыток ${target} не найдено, вход открыт.`);
