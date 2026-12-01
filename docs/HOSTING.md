# Hosting and deployment

Plan limits were checked on 1 December 2026. Recheck before setup.

## Services
| Need | Service | Free plan limits that matter |
| --- | --- | --- |
| Web app | Vercel Hobby | Personal, non-commercial use only; Vercel cron runs once a day at most |
| Database, auth, files, scheduler | Supabase Free | 2 projects, 500 MB database, 1 GB files, pauses after a week idle, no automatic backups |
| Email | Resend Free | 3,000 a month, 100 a day |
| Code and CI | GitHub | Private repository, Actions |
| Domain | Any registrar | The only expected cost |

Scheduling uses Supabase pg_cron, not Vercel cron, because timers run every minute.

## Environments
| Environment | App | Database | Data |
| --- | --- | --- | --- |
| Local | `pnpm dev` | `supabase start` | seed with demo organisations |
| Staging | Vercel preview | Supabase project `staging` | demo only |
| Production | Vercel production (`main`) | Supabase project `production` | real; no demo seed |

Preview deployments must never point at production.

## Owner tasks (the implementer asks, never creates)
- [ ] Create the GitHub repository and authenticate `gh`
- [ ] Create Vercel and Supabase accounts and both Supabase projects (EU region)
- [ ] Buy a domain and add the DNS records for Vercel and Resend
- [ ] Create the Resend key and verify the sending domain
- [ ] Add secrets in Vercel and GitHub (never in chat or files in the repository)
- [ ] Protect `main`: require pull requests and passing checks
- [ ] In repository settings, set squash merge message to the pull request title only

## Setup steps
1. Link Vercel to the repository; set environment variables per environment.
2. Enable `postgis`, `pg_cron`, `pg_net` through migrations.
3. Set Supabase Auth site URL, redirect URLs and custom SMTP through Resend. Auth mail counts against the daily email cap.
4. Store `JOB_SECRET` and the site URL in Supabase Vault. Create cron jobs by migration, reading from Vault.
5. Preview protection must not block the job route on staging.

## CI and release
- Pull request: `pnpm check` and Playwright against a local Supabase.
- Merge to `main`: apply migrations to staging, run smoke tests.
- Production: manually triggered workflow that backs up, applies migrations, then promotes the deployment. Production deploys do not happen automatically.
- Migrations are forward only and backwards compatible with the running app.

## Backups and monitoring
- Nightly `supabase db dump` of production through a scheduled workflow, encrypted, stored outside the repository; keep 14. Test a restore before launch.
- Storage files need a separate copy.
- `/api/health` checks database access and the age of the last timer run and unsent email. A scheduled workflow calls it and fails loudly.
- Weekly check of database, storage, egress and email usage.

## When to pay
Move to paid plans if the app becomes commercial or run by an organisation (Vercel terms), pausing or backups become a risk, or any limit passes 70%.
