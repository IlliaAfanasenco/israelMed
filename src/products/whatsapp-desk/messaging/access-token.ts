import 'server-only';

/** Only these variables may be named in the admin panel, so nobody can make the site send another secret to Meta. */
export const ACCESS_TOKEN_VARIABLE_PATTERN = /^WHATSAPP_ACCESS_TOKEN(_[A-Z0-9_]+)?$/;

/** Tokens live only in the environment. The database keeps the name of the variable. */
export function readAccessToken(variableName: string): string | undefined {
  if (!ACCESS_TOKEN_VARIABLE_PATTERN.test(variableName)) return undefined;
  return process.env[variableName]?.trim() || undefined;
}
