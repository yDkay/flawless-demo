import { html } from '../layout.js';
import { formatMoney } from '../money.js';
import { STATUS_LABELS } from '../status.js';

const DECISIONS = ['approved', 'rejected'];

function rows(ctx, expenses, last) {
  const person = (id) => ctx.store.getUser(id)?.name ?? 'Unknown';
  return expenses.map((e) => html`
    <tr>
      <td>${e.date}</td>
      <td>${person(e.userId)}</td>
      <td>${e.title}</td>
      <td>${e.category}</td>
      <td class="num">${formatMoney(e.amountCents)}</td>
      <td>${last(e)}</td>
    </tr>`);
}

function decideButtons(e) {
  return html`
    <form method="post" action="/review/decide" class="inline">
      <input type="hidden" name="id" value="${e.id}">
      <button type="submit" name="decision" value="approved" aria-label="Approve ${e.title}">Approve</button>
      <button type="submit" name="decision" value="rejected" class="secondary" aria-label="Reject ${e.title}">Reject</button>
    </form>`;
}

function statusBadge(e) {
  return html`<span class="badge ${e.status}">${STATUS_LABELS[e.status]}</span>`;
}

function section(ctx, title, expenses, lastHeading, last) {
  return html`
    <section>
      <h2>${title}</h2>
      ${expenses.length ? html`
      <table>
        <thead>
          <tr><th>Date</th><th>Person</th><th>Title</th><th>Category</th><th class="num">Amount</th><th>${lastHeading}</th></tr>
        </thead>
        <tbody>${rows(ctx, expenses, last)}</tbody>
      </table>` : html`<p class="empty">Nothing here.</p>`}
    </section>`;
}

export function list(ctx) {
  const all = ctx.store.allExpenses();
  const body = html`
    <h1>Review</h1>
    ${section(ctx, 'Waiting for review', all.filter((e) => e.status === 'pending'), 'Decision', decideButtons)}
    ${section(ctx, 'Decided', all.filter((e) => e.status !== 'pending'), 'Status', statusBadge)}`;
  ctx.render(200, { title: 'Review', body });
}

export function decide(ctx) {
  const expense = ctx.store.getExpense(Number(ctx.form.get('id')));
  const decision = ctx.form.get('decision');
  if (!expense) return ctx.fail(404, 'Expense not found', 'That expense does not exist.');
  if (!DECISIONS.includes(decision)) return ctx.fail(400, 'Unknown decision', 'Approve or reject the expense.');

  if (expense.status !== 'pending') {
    ctx.flash(`"${expense.title}" was already ${STATUS_LABELS[expense.status].toLowerCase()}.`);
  } else {
    ctx.store.setStatus(expense.id, decision);
    ctx.flash(`${STATUS_LABELS[decision]}: "${expense.title}".`);
  }
  ctx.redirect('/review');
}
