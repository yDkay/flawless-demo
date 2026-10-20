import { html, raw } from '../layout.js';
import { formatMoney, parseAmount, MAX_EXPENSE_CENTS } from '../money.js';
import { STATUS_LABELS } from '../status.js';
import { usedCents, leftCents, fitsLimit } from '../limits.js';

export const CATEGORIES = ['Travel', 'Meals', 'Supplies', 'Other'];

function table(expenses) {
  return html`
    <table>
      <thead>
        <tr><th>Date</th><th>Title</th><th>Category</th><th class="num">Amount</th><th>Status</th></tr>
      </thead>
      <tbody>
        ${expenses.map((e) => html`
        <tr>
          <td>${e.date}</td>
          <td>${e.title}</td>
          <td>${e.category}</td>
          <td class="num">${formatMoney(e.amountCents)}</td>
          <td><span class="badge ${e.status}">${STATUS_LABELS[e.status]}</span></td>
        </tr>`)}
      </tbody>
    </table>`;
}

function usage(user, expenses) {
  return html`
    <section class="usage" aria-label="Spending limit">
      <dl>
        <div><dt>Used</dt><dd>${formatMoney(usedCents(expenses))}</dd></div>
        <div><dt>Limit</dt><dd>${formatMoney(user.limitCents)}</dd></div>
        <div><dt>Left</dt><dd>${formatMoney(leftCents(user, expenses))}</dd></div>
      </dl>
      <p class="hint">Used counts your pending and approved expenses.</p>
    </section>`;
}

function view(ctx, { input = {}, errors = [] } = {}) {
  const expenses = ctx.store.expensesFor(ctx.user.id);
  return html`
    <h1>My expenses</h1>
    ${usage(ctx.user, expenses)}
    <section class="card">
      <h2>New expense</h2>
      ${errors.length ? html`<ul class="errors" role="alert">${errors.map((e) => html`<li>${e}</li>`)}</ul>` : ''}
      <form method="post" action="/expenses" class="row-form">
        <div class="field">
          <label for="title">Title</label>
          <input id="title" name="title" value="${input.title ?? ''}">
        </div>
        <div class="field">
          <label for="amount">Amount</label>
          <input id="amount" name="amount" inputmode="decimal" placeholder="12.50" value="${input.amount ?? ''}">
        </div>
        <div class="field">
          <label for="category">Category</label>
          <select id="category" name="category">
            <option value="">Choose one</option>
            ${CATEGORIES.map((c) => html`<option${c === input.category ? raw(' selected') : ''}>${c}</option>`)}
          </select>
        </div>
        <button type="submit">Add expense</button>
      </form>
    </section>
    <section>
      <h2>Submitted</h2>
      ${expenses.length ? table(expenses) : html`<p class="empty">No expenses yet.</p>`}
    </section>`;
}

export function list(ctx) {
  ctx.render(200, { title: 'My expenses', body: view(ctx) });
}

export function create(ctx) {
  const input = {
    title: (ctx.form.get('title') ?? '').trim(),
    amount: (ctx.form.get('amount') ?? '').trim(),
    category: ctx.form.get('category') ?? '',
  };
  const amountCents = parseAmount(input.amount);

  const errors = [];
  if (!input.title) errors.push('Add a title.');
  else if (input.title.length > 80) errors.push('Keep the title to 80 characters or fewer.');
  if (amountCents === null) errors.push('Enter an amount like 12.50.');
  else if (amountCents === 0) errors.push('The amount must be more than $0.00.');
  else if (amountCents > MAX_EXPENSE_CENTS) errors.push(`The amount can be at most ${formatMoney(MAX_EXPENSE_CENTS)}.`);
  if (!CATEGORIES.includes(input.category)) errors.push('Pick a category.');
  if (!errors.length && !fitsLimit(ctx.user, ctx.store.expensesFor(ctx.user.id), amountCents)) {
    errors.push(`This expense would take you over your limit of ${formatMoney(ctx.user.limitCents)}.`);
  }

  if (errors.length) return ctx.render(422, { title: 'My expenses', body: view(ctx, { input, errors }) });

  const expense = ctx.store.addExpense({ userId: ctx.user.id, title: input.title, category: input.category, amountCents });
  ctx.flash(`Added "${expense.title}" for ${formatMoney(expense.amountCents)}.`);
  ctx.redirect('/');
}
