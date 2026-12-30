# oriz-apps: agent instructions

## Commands

Run in `site`; commands come from `site/package.json`.

- Install: `pnpm install --frozen-lockfile` with pnpm 12.28.0.
- dev: `pnpm run dev`.
- build: `pnpm run build`.
- lint: `pnpm run lint`.
- test: `pnpm run test`.
- preview: `pnpm run preview`.

The hub vendors extracted Oriz packages in `site/vendor/`, with transitive dependencies mapped in `site/pnpm-workspace.yaml`. Do not restore serving-Kit links. The full build also runs `site/scripts/postbuild.mjs`, which builds Screen watch; use the installed Astro CLI directly for a hub-only build, then run `node --test test/build.test.mjs test/redirects.test.mjs` from `site/`. Worker-layout checks require the full packaging output.

## Ownership

- This scope is `subs/oriz-apps` inside the ORIZ family.
- Repository knowledge: [okf/index.md](./okf/index.md).
- Family instructions: [oriz-site AGENTS.md](../../AGENTS.md).
- Workspace standards: [C:/ws/AGENTS.md](../../../../../../AGENTS.md).
- Put implementation details and review lessons in the owning repository bundle. Work in the child first, then update parent Git pointers bottom-up.

## Rules

- Commit and push inside an app before you bump its pointer here.
- Commit identity: `76880977+chirag127@users.noreply.github.com`.
- Never force-push or rewrite history.
- New apps go in `subs/oriz-apps-<name>/` and follow the same layout as the existing apps.
- Keep credentials out of tracked files. Preserve existing child work. Do not create CLAUDE.md or log.md.
