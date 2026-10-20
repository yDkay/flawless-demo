import { html } from '../layout.js';
import { formatMoney } from '../money.js';
import { usedCents } from '../limits.js';

const MAX_LIMIT_DOLLARS = 10000;
const LIMIT_ERROR = 'Enter a whole number of dollars from 0 to 10,000.';

function limitForm(user, { input, error }) {
  return html`
    <form method="post" action="/team/limit" class="inline">
      <input type="hidden" name="userId" value="${user.id}">
      <label class="visually-hidden" for="limit-${user.id}">New limit for ${user.name}, in dollars</label>
      <input id="limit-${user.id}" name="limit" inputmode="numeric" size="7" value="${input ?? user.limitCents / 100}">
      <button type="submit" aria-label="Save limit for ${user.name}">Save</button>
    </form>
    ${error ? html`<p class="errors" role="alert">${error}</p>` : ''}`;
}

function view(ctx, { failed = null } = {}) {
  return html`
    <h1>Team</h1>
    <table>
      <thead>
        <tr><th>Name</th><th>Email</th><th>Role</th><th class="num">Used</th><th class="num">Limit</th><th>New limit</th></tr>
      </thead>
      <tbody>
        ${ctx.store.listUsers().map((u) => html`
        <tr>
          <td>${u.name}</td>
          <td>${u.email}</td>
          <td>${u.role}</td>
          <td class="num">${formatMoney(usedCents(ctx.store.expensesFor(u.id)))}</td>
          <td class="num">${formatMoney(u.limitCents)}</td>
          <td>${limitForm(u, failed && failed.userId === u.id ? failed : {})}</td>
        </tr>`)}
      </tbody>
    </table>`;
}

export function list(ctx) {
  ctx.render(200, { title: 'Team', body: view(ctx) });
}

export function setLimit(ctx) {
  const user = ctx.store.getUser(Number(ctx.form.get('userId')));
  if (!user) return ctx.fail(404, 'User not found', 'That user does not exist.');

  const input = (ctx.form.get('limit') ?? '').trim();
  if (!/^\d{1,5}$/.test(input) || Number(input) > MAX_LIMIT_DOLLARS) {
    return ctx.render(422, { title: 'Team', body: view(ctx, { failed: { userId: user.id, input, error: LIMIT_ERROR } }) });
  }

  const updated = ctx.store.setLimit(user.id, Number(input));
  ctx.flash(`The limit for ${updated.name} is now ${formatMoney(updated.limitCents)}.`);
  ctx.redirect('/team');
}
