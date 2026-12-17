---
okf_version: "0.3"
title: Oriz apps umbrella knowledge
description: Layout and rules for the oriz-apps umbrella repository that holds every Oriz tool app as a submodule.
license: "AGPL-3.0-or-later"
---

# Oriz apps umbrella knowledge

## Layout

- Apps live at `apps/oriz-<name>/`, one Git submodule per app. The folder name is the repository name.
- Each app keeps its own `okf/index.md` with its rules and commands.
- This repo is the `apps/` submodule of the top umbrella `chirag127/oriz-root` (home site, `guides/` = oriz-guides, `kit/` = oriz-kit).
- Kit tarballs come from `chirag127/oriz-kit` `.tarballs/` (the `kit/` submodule of oriz-root, so `../kit/.tarballs/` from this repo).
- Apps: oriz-cards, oriz-design, oriz-dev-tools, oriz-documents, oriz-images, oriz-learning, oriz-markets, oriz-money, oriz-play, oriz-text.

## Rules

- Bump an app pointer here only after the app commit is pushed.
- No new Cloudflare Workers, routes, cron jobs or billable services.
