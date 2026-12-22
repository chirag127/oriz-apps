---
okf_version: "0.3"
title: Oriz apps umbrella knowledge
description: Layout and rules for the oriz-apps umbrella repository that holds every Oriz tool app as a submodule.
license: "AGPL-3.0-or-later"
---

# Oriz apps umbrella knowledge

## Layout

- This checkout is `subs/oriz-apps` in [oriz-site](../../../okf/index.md).
- `site/` is the Astro apps hub; `.gitmodules` records ten child repositories under `subs/`.
- Each child owns its implementation, commands, and `okf/` bundle. Family routing and shared-package policy belong to oriz-site.
- Current site commands, run in `site/`: `pnpm install`, `pnpm build`, `pnpm test`, `pnpm lint`, and `pnpm preview` (port 4341). The build runs Astro and `scripts/postbuild.mjs`.

## Child bundles

- [Chat](../subs/oriz-apps-chat/okf/index.md)
- [Legacy desktop screen watch](../subs/oriz-apps-desktop-oriz-screen-watch/okf/index.md)
- [Cards](../subs/oriz-apps-oriz-cards/okf/index.md)
- [Design](../subs/oriz-apps-oriz-design/okf/index.md)
- [Developer tools](../subs/oriz-apps-oriz-dev-tools/okf/index.md)
- [Documents](../subs/oriz-apps-oriz-documents/okf/index.md)
- [Images](../subs/oriz-apps-oriz-images/okf/index.md)
- [Text](../subs/oriz-apps-oriz-text/okf/index.md)
- [Native wrappers](../subs/oriz-apps-native/okf/index.md)
- [Screen watch](../subs/oriz-apps-screen-watch/okf/index.md)

## Rules

- Bump an app pointer here only after the app commit is pushed.
- Free services only; follow the umbrella's current portability and Worker-budget decisions rather than the retired blanket ban on server code.
