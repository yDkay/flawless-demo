import { html } from '../layout.js';

function view({ email = '', error = null, notice = null } = {}) {
  return html`
    <section class="card narrow">
      <h1>Sign in</h1>
      ${notice ? html`<p class="flash" role="status">${notice}</p>` : ''}
      ${error ? html`<p class="errors" role="alert">${error}</p>` : ''}
      <form method="post" action="/login" class="stack">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="username" required value="${email}">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required>
        <button type="submit">Sign in</button>
      </form>
      <p class="hint">The test users are listed in the README.</p>
    </section>`;
}

export function show(ctx) {
  if (ctx.user) return ctx.redirect('/');
  const notice = ctx.url.searchParams.has('signed-out') ? 'You are signed out.' : null;
  ctx.render(200, { title: 'Sign in', body: view({ notice }) });
}

export function submit(ctx) {
  const email = ctx.form.get('email') ?? '';
  const user = ctx.store.checkPassword(email, ctx.form.get('password') ?? '');
  if (!user) {
    return ctx.render(401, { title: 'Sign in', body: view({ email, error: 'Email or password is wrong.' }) });
  }
  ctx.sessions.start(ctx.res, user.id);
  ctx.redirect('/');
}

export function signOut(ctx) {
  ctx.sessions.end(ctx.res, ctx.session);
  ctx.redirect('/login?signed-out');
}
