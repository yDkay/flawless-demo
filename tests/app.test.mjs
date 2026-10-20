import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { signIn, seedUsers } from './helpers/sign-in.mjs';

let server;
let baseURL;

before(async () => {
  server = createApp();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseURL = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const get = (path, cookie) => fetch(`${baseURL}${path}`, { headers: { cookie }, redirect: 'manual' });
const post = (path, cookie, fields) =>
  fetch(`${baseURL}${path}`, { method: 'POST', headers: { cookie }, body: new URLSearchParams(fields), redirect: 'manual' });

test('every seeded user can sign in and sees My expenses', async () => {
  for (const user of seedUsers) {
    const cookie = await signIn(baseURL, user.email);
    const res = await get('/', cookie);
    assert.equal(res.status, 200);
    const body = await res.text();
    assert.match(body, /<h1>My expenses<\/h1>/);
    assert.match(body, new RegExp(`Signed in as ${user.name}`));
    const me = await (await get('/api/me', cookie)).json();
    assert.equal(me.email, user.email);
  }
});

test('a wrong password is refused', async () => {
  const res = await post('/login', '', { email: 'member@example.com', password: 'wrong' });
  assert.equal(res.status, 401);
  assert.match(await res.text(), /Email or password is wrong\./);
});

test('signed-out visitors go to the sign-in page', async () => {
  const res = await get('/', '');
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/login');
});

test('a member cannot open Review', async () => {
  const cookie = await signIn(baseURL, 'member@example.com');
  const res = await get('/review', cookie);
  assert.equal(res.status, 403);
  assert.match(await res.text(), /Admins only/);
});

test('a new expense is saved and an admin can approve it', async () => {
  const member = await signIn(baseURL, 'newcomer@example.com');
  const created = await post('/expenses', member, { title: 'Bus fare', amount: '3.20', category: 'Travel' });
  assert.equal(created.status, 303);
  assert.match(await (await get('/', member)).text(), /Bus fare[\s\S]*\$3\.20[\s\S]*Pending/);

  const admin = await signIn(baseURL, 'admin@example.com');
  const reviewPage = await (await get('/review', admin)).text();
  const id = /name="id" value="(\d+)">\s*<button[^>]*aria-label="Approve Bus fare"/.exec(reviewPage)?.[1];
  assert.ok(id, 'Bus fare is waiting for review');
  await post('/review/decide', admin, { id, decision: 'approved' });
  assert.match(await (await get('/', member)).text(), /Bus fare[\s\S]*Approved/);
});

test('an amount that is not money is refused', async () => {
  const cookie = await signIn(baseURL, 'newcomer@example.com');
  const res = await post('/expenses', cookie, { title: 'Snacks', amount: 'ten', category: 'Meals' });
  assert.equal(res.status, 422);
  assert.match(await res.text(), /Enter an amount like 12\.50\./);
});
