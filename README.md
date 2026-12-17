# oriz-apps

Umbrella repository for the Oriz tool apps.

Each app is its own Git repository. This repository holds them as Git submodules.

This repository is the `apps/` submodule of the top umbrella `chirag127/oriz-root` (the oriz.in home site,
with `guides/` = oriz-guides and `kit/` = oriz-kit). Clone everything with
`git clone --recurse-submodules https://github.com/chirag127/oriz-root.git`.

## Layout

| Path | What it is |
| --- | --- |
| `apps/oriz-<name>/` | One app. The folder name is the repository name. |
| `okf/` | Shared knowledge for all apps (OKF v0.3). |

Apps: oriz-cards, oriz-design, oriz-dev-tools, oriz-documents, oriz-images,
oriz-learning, oriz-markets, oriz-money, oriz-play, oriz-text.

Each app has its own build and deploy. See the `AGENTS.md` and `okf/index.md`
inside each app.

## Clone

```sh
git clone --recurse-submodules https://github.com/chirag127/oriz-apps.git
```

To fetch one app only:

```sh
git submodule update --init apps/oriz-text
```

## Update an app pointer

Commit and push inside the app first. Then in this repository:

```sh
git add apps/oriz-<name>
git commit -m "chore(apps): bump oriz-<name>"
```

## Free tier rule

Nothing here may use up a free-tier limit: no new Cloudflare Workers, routes or
cron jobs, and no service that can bill.

## License

AGPL-3.0-or-later
