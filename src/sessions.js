// Signed-in sessions, kept in memory and named by a random id in the sid cookie.
import { randomBytes } from 'node:crypto';

const COOKIE = 'sid';

function readCookie(req, name) {
  for (const part of (req.headers.cookie || '').split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

export function createSessions() {
  const sessions = new Map();

  return {
    read(req) {
      const id = readCookie(req, COOKIE);
      return (id && sessions.get(id)) || null;
    },

    start(res, userId) {
      const session = { id: randomBytes(24).toString('hex'), userId, flash: null };
      sessions.set(session.id, session);
      res.setHeader('Set-Cookie', `${COOKIE}=${session.id}; Path=/; HttpOnly; SameSite=Lax`);
      return session;
    },

    end(res, session) {
      if (session) sessions.delete(session.id);
      res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
    },
  };
}
