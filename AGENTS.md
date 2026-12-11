# oriz-apps: agent instructions

Umbrella repository for the Oriz tool apps. Read `okf/index.md` first.

## Layout

- `apps/oriz-<name>/` holds each app as a Git submodule. The folder name is the repository name.
- Each app keeps its own `AGENTS.md`, `okf/`, build and deploy. Work inside the app for app changes.
- This repository only records which app commit is current, plus shared knowledge in `okf/`.

## Rules

- Commit and push inside an app before you bump its pointer here.
- Commit identity: `76880977+chirag127@users.noreply.github.com`.
- Never force-push or rewrite history.
- Do not add anything that uses up free-tier limits: no new Cloudflare Worker, no new route,
  no cron job, nothing that can bill.
- New apps go in `apps/oriz-<name>/` and follow the same layout as the existing apps.
