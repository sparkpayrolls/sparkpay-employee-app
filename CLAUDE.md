# CLAUDE.md: sparkpay-employee-app

`sparkpay-employee-app` is the employee app. It is a Vite 6 and React 19 single-page app with react-router 7, zustand, formik and yup, deployed on Vercel (`vercel.json` rewrites), and calls the `sparkPayBackend` API. It started in Google AI Studio and is being grown into an installable app (PWA) rather than rewritten.

## Planning docs

Planning docs live in ../sparkpay-planning/. Read BUILD-PLAN.md and CODEBASE-MAP.md there before any task. After finishing a task, update ../sparkpay-planning/PROGRESS.md and push that repo.

## Hard rules for every task

1. **Protected code is read-only:** `src/payroll/**`, `src/shared/payroll-processor/**`, `src/authentication/**`, `src/payment/**`, `src/payout/**`, `src/company-wallet/**`, `src/statutory/**`, and `UserService.updateUserProfile`. Read from them; do not change them. The only exceptions are tasks marked **Protected change**, which state the exact change. A protected change gets a fresh-session review (section 9) that confirms only the named lines changed, and has tests covering both the new behaviour and the old behaviour it must keep, before Ope merges it.
2. **Pay changes only through `PayInputService`** (after F-07 lands). No module writes `salaryaddons` directly.
3. **Every query is scoped**: company for employer endpoints, company plus the employee's own record for employee endpoints. Every endpoint gets a test that swaps an ID and expects 404.
4. **No personal data in logs or Slack.** IDs only.
5. **Emails, notifications and webhooks to third parties are sent asynchronously** and failures are logged, never thrown to the user.
6. **No framework upgrades, no new email providers, no new dependency or third-party service without asking.**
7. **Secrets only from environment variables.**
8. **No em dashes** in user-facing copy or docs.

## Branches and commits

Branch names and commit messages start with the task ID, for example p0-01-block-bank-change.

Work that matches no plan task uses the prefix chore-.
