// All data lives in memory. Every start loads a fresh copy of the seed files.
import { readFileSync } from 'node:fs';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const seedDir = new URL('../seed/', import.meta.url);

function readSeed(name) {
  return JSON.parse(readFileSync(new URL(name, seedDir), 'utf8'));
}

function hashPassword(password, salt) {
  return scryptSync(password, salt, 32);
}

function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function createStore() {
  const users = readSeed('users.json').map(({ password, ...user }) => {
    const salt = randomBytes(16);
    return { ...user, salt, passwordHash: hashPassword(password, salt) };
  });
  const expenses = readSeed('expenses.json');
  let nextExpenseId = Math.max(0, ...expenses.map((e) => e.id)) + 1;

  const newestFirst = (list) => [...list].sort((a, b) => b.id - a.id);

  return {
    checkPassword(email, password) {
      const user = users.find((u) => u.email === email.trim().toLowerCase());
      if (!user) return null;
      return timingSafeEqual(hashPassword(password, user.salt), user.passwordHash) ? user : null;
    },

    getUser(id) {
      return users.find((u) => u.id === id) || null;
    },

    listUsers() {
      return [...users];
    },

    expensesFor(userId) {
      return newestFirst(expenses.filter((e) => e.userId === userId));
    },

    allExpenses() {
      return newestFirst(expenses);
    },

    getExpense(id) {
      return expenses.find((e) => e.id === id) || null;
    },

    addExpense({ userId, title, category, amountCents }) {
      const expense = { id: nextExpenseId++, userId, title, category, amountCents, date: today(), status: 'pending' };
      expenses.push(expense);
      return expense;
    },

    setStatus(id, status) {
      const expense = this.getExpense(id);
      if (expense) expense.status = status;
      return expense;
    },

    setLimit(id, limitCents) {
      const user = this.getUser(id);
      if (user) user.limitCents = limitCents;
      return user;
    },
  };
}
