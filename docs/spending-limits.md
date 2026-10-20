# Spending limits

## Goal

Admins give each person a spending limit. People see how much of it they have used before they add an expense, and the app stops an expense that would take them over their limit.

## Acceptance criteria

### Team page (admins)

1. An admin sees Team in the menu. The Team page lists every user with their role, Used and Limit.
2. An admin can set a new limit for any user: a whole number of dollars from 0 to 10,000, then Save. The Team page then shows the new limit for that user, and no other user's limit changes.
3. A limit that is not a whole number of dollars from 0 to 10,000 shows "Enter a whole number of dollars from 0 to 10,000." and the old limit stays.
4. Members do not see Team in the menu, and opening `/team` as a member shows "Admins only".

### My expenses (everyone)

5. Every user sees Used, Limit and Left at the top of My expenses. Used is the total of their Pending and Approved expenses. Rejected expenses do not count. Left is Limit minus Used, and never below $0.00.
6. A new expense that would take Used over the limit is refused with "This expense would take you over your limit of $<limit>." and is not saved. An expense that brings Used exactly to the limit is saved.
7. A new limit applies at once: after an admin changes a user's limit, that user's My expenses shows the new limit on the next page load, and the check in 6 uses it.

## Out of scope

- Limits do not reset each month.
- Nobody is notified when a limit changes.
