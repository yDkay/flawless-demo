import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createStore } from './store.js';
import { createSessions } from './sessions.js';
import { html, page } from './layout.js';
import * as login from './pages/login.js';
import * as expenses from './pages/expenses.js';
import * as review from './pages/review.js';
import * as team from './pages/team.js';

const MAX_BODY_BYTES = 10_000;

// Who may open each route: 'public' (anyone), 'user' (signed in), 'admin' (signed-in admins).
const routes = {
  'GET /login': [login.show, 'public'],
  'POST /login': [login.submit, 'public'],
  'POST /logout': [login.signOut, 'user'],
  'GET /': [expenses.list, 'user'],
  'POST /expenses': [expenses.create, 'user'],
  'GET /review': [review.list, 'admin'],
  'POST /review/decide': [review.decide, 'admin'],
  'GET /team': [team.list, 'admin'],
  'POST /team/limit': [team.setLimit, 'admin'],
  'GET /api/me': [me, 'user'],
  'GET /health': [health, 'public'],
};

const publicDir = new URL('../public/', import.meta.url);
const staticFiles = { '/style.css': 'text/css; charset=utf-8' };

function me(ctx) {
  const { id, email, name, role } = ctx.user;
  ctx.json(200, { id, email, name, role });
}

function health(ctx) {
  ctx.json(200, { ok: true });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > MAX_BODY_BYTES) reject(Object.assign(new Error('body too large'), { status: 413 }));
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function makeContext(req, res, { store, sessions }) {
  const url = new URL(req.url, 'http://localhost');
  const session = sessions.read(req);
  const user = session ? store.getUser(session.userId) : null;

  const ctx = {
    req, res, url, store, sessions, session, user,
    form: new URLSearchParams(),

    html(status, text) {
      send(res, status, 'text/html; charset=utf-8', text);
    },
    json(status, value) {
      send(res, status, 'application/json; charset=utf-8', JSON.stringify(value));
    },
    redirect(location) {
      res.writeHead(303, { Location: location });
      res.end();
    },
    flash(message) {
      if (session) session.flash = message;
    },
    render(status, { title, body }) {
      const flash = session ? session.flash : null;
      if (session) session.flash = null;
      ctx.html(status, page({ title, user, flash, body }));
    },
    fail(status, title, message) {
      ctx.render(status, { title, body: html`<h1>${title}</h1><p>${message}</p><p><a href="/">Back to My expenses</a></p>` });
    },
  };
  return ctx;
}

async function handle(req, res, deps) {
  const ctx = makeContext(req, res, deps);
  const { pathname } = ctx.url;

  if (req.method === 'GET' && staticFiles[pathname]) {
    return send(res, 200, staticFiles[pathname], await readFile(new URL(`.${pathname}`, publicDir)));
  }

  const route = routes[`${req.method} ${pathname}`];
  if (!route) return ctx.fail(404, 'Page not found', 'There is no page at this address.');

  const [handler, access] = route;
  if (access !== 'public' && !ctx.user) {
    return pathname.startsWith('/api/') ? ctx.json(401, { error: 'not signed in' }) : ctx.redirect('/login');
  }
  if (access === 'admin' && ctx.user.role !== 'admin') {
    return ctx.fail(403, 'Admins only', 'Only an admin can open this page.');
  }

  if (req.method === 'POST') ctx.form = new URLSearchParams(await readBody(req));
  await handler(ctx);
}

export function createApp() {
  const deps = { store: createStore(), sessions: createSessions() };

  return http.createServer(async (req, res) => {
    try {
      await handle(req, res, deps);
    } catch (err) {
      if (err.status !== 413) console.error(err);
      if (!res.headersSent) send(res, err.status || 500, 'text/plain; charset=utf-8', 'Something went wrong.');
    }
  });
}
