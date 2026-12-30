# Contributing

Issues and pull requests are welcome.

## Setup

Requires Node.js 24 or later.

```bash
npm install
npm run dev
```

`npm run verify` runs every check and must pass before a pull request. The first run downloads the browser used by the tests.

The app is served from the root of the domain by default. `BASE_PATH`, read when building and testing, sets another path without a trailing slash. The workflows use `BASE_PATH=/tintea`, as on GitHub Pages.

## Project layout

| Path                 | Contents                                                                   |
| -------------------- | -------------------------------------------------------------------------- |
| `src/lib/colour/`    | Colour conversion, painter's wheel, harmonies and palettes, without any UI |
| `src/lib/catalogue/` | Paint loading, matching and search                                         |
| `src/lib/inventory/` | Owned paints: storage and backup files                                     |
| `src/lib/components` | Interface components. Those in `ui/` are copied from shadcn-svelte         |
| `scripts/`           | Catalogue import and its rules                                             |
| `messages/`          | One file of texts per language                                             |

## Adding a language

1. Copy `messages/en.json` to `messages/<locale>.json` and translate the values.
2. Add the locale to `locales` in `project.inlang/settings.json`.
3. Add its name to the language options in `src/routes/settings/+page.svelte`.
4. Import the file in `src/lib/messages.test.ts`, which checks that no text is missing.

## Correcting a paint

`static/catalogue.json` is generated and must not be edited by hand.

1. Add an entry to `scripts/overrides.json`, keyed by the paint identifier (`brand/range/code/name`). A paint without a code has an empty segment:

   ```json
   "citadel-colour/base//leadbelcher": { "kind": "metallic" }
   ```

   | Field      | Effect                                                            |
   | ---------- | ----------------------------------------------------------------- |
   | `kind`     | Sets the kind: `opaque`, `transparent` or `metallic`              |
   | `hex`      | Replaces the colour, for example `"#1f3a2b"`                      |
   | `exclude`  | `true` leaves the entry out, for varnishes, thinners and the like |
   | `reviewed` | `true` accepts a colour that the import reports as suspicious     |

2. Run `npm run catalogue:import`.
3. Commit both files, and mention the source of the correction in the pull request.

Paint identifiers are permanent, so changes to their format are not accepted.

## Conventions

- Code, documentation and commits are written in English, with British spelling (`colour`, `grey`). Names set by CSS or a library, such as `color`, keep theirs.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/) with a single-line message.
- Changes in behaviour include a test.
- One change per branch and pull request.

## Releases and dependencies

- [release-please](https://github.com/googleapis/release-please) keeps a release pull request open with the next version and its changelog, worked out from the commit types: `feat` raises the minor version, `fix` and `perf` the patch, and a `!` the major. Until `1.0.0`, a `!` raises the minor version.
- Merging that pull request tags the version and publishes a GitHub release. The tag starts the Pages workflow, which builds the site and deploys it to <https://kijart.github.io/tintea/>. It does not repeat the tests, so the release pull request is merged only once CI passes. Other changes in `main` stay unpublished until the next release.
- The Pages workflow can also be run by hand on a tag, to repeat a failed deployment or go back to an earlier version. Run on a branch, it publishes nothing.
- release-please runs as a GitHub App, set in the repository variable `RELEASE_APP_CLIENT_ID` and the secret `RELEASE_APP_PRIVATE_KEY`, with write access to contents and pull requests. Pull requests and tags created with the default token would not start the other workflows.
- Dependabot opens weekly pull requests for GitHub Actions and npm packages. Minor and patch updates are grouped, and majors come one by one. Types other than `feat`, `fix`, `perf` and `revert` do not open a release, so a security update that has to reach the site is merged with a `fix` title.
