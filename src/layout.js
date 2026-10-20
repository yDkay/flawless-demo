// HTML helpers. The html tag escapes every value unless it is already HTML.
class Html {
  constructor(text) {
    this.text = text;
  }
}

export function raw(text) {
  return new Html(text);
}

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (c) => entities[c]);
}

function toHtml(value) {
  if (value instanceof Html) return value.text;
  if (Array.isArray(value)) return value.map(toHtml).join('');
  if (value === null || value === undefined || value === false) return '';
  return escapeHtml(value);
}

export function html(strings, ...values) {
  return new Html(strings.reduce((out, s, i) => out + toHtml(values[i - 1]) + s));
}

function nav(user) {
  return html`
    <nav aria-label="Main">
      <a href="/">My expenses</a>
      ${user.role === 'admin' ? html`<a href="/review">Review</a><a href="/team">Team</a>` : ''}
    </nav>
    <div class="who">
      <span>Signed in as ${user.name} (${user.role})</span>
      <form method="post" action="/logout"><button type="submit" class="link">Sign out</button></form>
    </div>`;
}

export function page({ title, user, flash, body }) {
  return html`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | Team Expenses</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="top">
    <a class="brand" href="/">Team Expenses</a>
    ${user ? nav(user) : ''}
  </header>
  <main>
    ${flash ? html`<p class="flash" role="status">${flash}</p>` : ''}
    ${body}
  </main>
</body>
</html>
`.text;
}
