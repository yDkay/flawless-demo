// Signs a seeded test user in through the app's own sign-in form and returns the session cookie.
import { readFileSync } from 'node:fs';

export const seedUsers = JSON.parse(readFileSync(new URL('../../seed/users.json', import.meta.url), 'utf8'));

export async function signIn(baseURL, email, password = seedUsers.find((u) => u.email === email)?.password) {
  const res = await fetch(`${baseURL}/login`, {
    method: 'POST',
    body: new URLSearchParams({ email, password: password ?? '' }),
    redirect: 'manual',
  });
  if (res.status !== 303) throw new Error(`sign-in as ${email} answered ${res.status}`);
  return res.headers.get('set-cookie').split(';')[0];
}
