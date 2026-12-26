import './load-environment';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { MINIMUM_PASSWORD_LENGTH } from '@/products/whatsapp-desk/authentication/password-hash';
import {
  createPlatformAdministrator,
  emailSchema,
  newPasswordSchema,
  staffNameSchema,
} from '@/products/whatsapp-desk/authentication/staff-repository';

/** Creates a platform administrator. There is no public page for this. */
function stop(message: string): never {
  console.error(message);
  process.exit(1);
}

if (process.argv.length > 2) stop('Команда не принимает аргументов: пароль в истории терминала увидят другие.');
if (!process.stdin.isTTY) stop('Запустите команду в терминале: она спросит пароль скрытым вводом.');

let isInputHidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!isInputHidden) process.stdout.write(chunk);
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
terminal.on('SIGINT', () => stop('\nОтменено.'));

async function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  isInputHidden = true;
  const answer = await terminal.question('');
  isInputHidden = false;
  process.stdout.write('\n');
  return answer;
}

const email = emailSchema.safeParse(await terminal.question('Email: ')).data ?? stop('Неверный email.');
const name = staffNameSchema.safeParse(await terminal.question('Имя: ')).data ?? stop('Имя должно быть длиной от 2 до 80 символов.');
const password =
  newPasswordSchema.safeParse(await askHidden(`Пароль (не короче ${MINIMUM_PASSWORD_LENGTH} символов, ввод не виден): `)).data ??
  stop('Пароль слишком короткий или слишком длинный.');
if ((await askHidden('Повторите пароль: ')) !== password) stop('Пароли не совпали.');

const isCreated = await createPlatformAdministrator({ email, name, password });
if (!isCreated) stop('Учётная запись с таким email уже есть.');

console.log('Администратор платформы создан. Войти можно на странице /admin.');
terminal.close();
