# Team Expenses: a demo app for Flawless

Team Expenses is a small web app to try Flawless, the Claude Code QA plugin, on. People add their expenses. An admin approves or rejects them.

It runs on your machine only. It needs Node 20 or newer and nothing else: no dependencies, no database, no Docker, no accounts, and no network calls.

## Start it

```bash
npm start
```

Then open http://localhost:3100 and sign in as one of the test users below.

- There is no install step, since the app has no dependencies. `npm install` is harmless.
- All data lives in memory. Every start loads a fresh copy of the seed files in `seed/`.
- The server reloads when a source file changes (Node's watch mode), and a reload resets the data to the seed.
- To use another port, run `PORT=4000 npm start`.

## Test users

These are test values for this local app only. They are seeded from `seed/users.json` on every start.

| Email | Password | Role | Limit | Seeded data |
|---|---|---|---|---|
| `admin@example.com` | `demo-admin-pass` | admin | $500 | One approved expense. Can open Review and Team. |
| `member@example.com` | `demo-member-pass` | member | $200 | Four expenses: one approved, two pending, one rejected. |
| `newcomer@example.com` | `demo-newcomer-pass` | member | $100 | No expenses yet. |

## Screens

- **Sign in** (`/login`): email and password.
- **My expenses** (`/`): your spending limit (Used, Limit, Left), a form to add an expense (title, amount, category) and the list of your own expenses with their status.
- **Review** (`/review`, admins only): every expense waiting for review, with Approve and Reject, and the ones already decided.
- **Team** (`/team`, admins only): every user with what they have used and their limit, and a form to change each limit.

`GET /health` answers `{"ok":true}` and `GET /api/me` answers the signed-in user, for scripts.

## Branches

- `main`: the app above. It is the base branch.
- `feature/spending-limits`: adds spending limits. Its goal and acceptance criteria are in its commit message and in `docs/spending-limits.md` on that branch.

## Tests

```bash
npm test
```

## License

MIT, see `LICENSE`.
