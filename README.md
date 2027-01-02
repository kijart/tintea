# Tintea

[![Version](https://img.shields.io/github/v/release/kijart/tintea?label=version)](https://github.com/kijart/tintea/releases) [![CI](https://img.shields.io/github/actions/workflow/status/kijart/tintea/ci.yml?branch=main&label=CI)](https://github.com/kijart/tintea/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

Web app that helps painters choose colours that work together, mapped to real paints. It works offline and is available in English and Spanish.

**[Open Tintea](https://kijart.github.io/tintea/)**

Status: early development.

## Installation

Tintea runs in the browser, and can also be installed like an app from the address above:

- **Android (Chrome):** menu, then "Add to home screen" or "Install app".
- **iPhone and iPad (Safari):** share button, then "Add to Home Screen".
- **Computer (Chrome or Edge):** install icon in the address bar.

New versions are offered inside the app. The installed version is shown in Settings, under About.

## Features

- **Combine:** starts from a paint, a hex code or a colour picker, and suggests complementary, split complementary, analogous, triad, tetrad and monochromatic combinations.
- **Transition:** mixes two colours like paint, in 3 to 9 steps. When the middle would turn muddy, it suggests a paint to go through.
- **Shade and light:** shadows and highlights that also shift the hue, rather than only adding black or white.
- **Greys:** transitions, shades and highlights can be viewed in greys to compare how light or dark each step is.
- **Real paints:** lists the closest paints for every colour, from more than 11,000 paints of 34 brands, with an optional brand filter.
- **My paints:** a list of the paints at hand, added from the catalogue. Suggestions can be limited to them.
- **Equivalents:** the closest paints in other brands for any opaque paint.
- **Palette of the day:** a new combination every day, and random ones on demand.
- **Installable:** once loaded, everything works without a connection.

Combinations use a painter's colour wheel, where red opposes green and blue opposes orange, rather than the wheel used for light on screens.

## Privacy

There are no accounts, cookies, analytics or third-party requests. Preferences and owned paints stay in the browser.

The published site is hosted on GitHub Pages, and [GitHub logs the IP addresses of visitors](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

Clearing the browser data also deletes the list of owned paints. Browsers store data per domain, so this includes clearing the data of any other site under `kijart.github.io`. Settings can export it to a file, which works as a backup and moves the list to another device.

## Limitations

- Colours on screen are approximate. Paint finish, lighting and screen calibration all change the result, so testing on a spare surface is recommended.
- Mixes and their proportions are estimates based on the screen colour of each paint, not recipes. Real pigments differ in strength and opacity.
- Catalogue colours come from a community project and may contain errors. Entries that look wrong are never suggested, but can still be found by searching.
- Metallic and transparent paints are left out of suggestions, because a flat swatch does not represent them. They are recognised by their name and range, so a few may be missed.

## Development

Requires Node.js 24 or later.

```bash
npm install
npm run dev
```

| Script                     | Purpose                                                |
| -------------------------- | ------------------------------------------------------ |
| `npm run dev`              | Start the development server                           |
| `npm run build`            | Create the static site in `build/`                     |
| `npm run verify`           | Run linting, type checks, unit tests and browser tests |
| `npm run format`           | Format the code                                        |
| `npm run catalogue:import` | Regenerate the paint catalogue                         |
| `npm run icons`            | Regenerate the app icons from `static/icon.svg`        |

See [CONTRIBUTING.md](CONTRIBUTING.md) for languages, paint corrections, conventions and releases. Security problems are reported as described in [SECURITY.md](SECURITY.md).

## Credits

Paint data comes from [miniature-paints](https://github.com/Arcturus5404/miniature-paints). Licences of all bundled work are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Brand and product names belong to their owners. Tintea is not affiliated with any paint manufacturer.

## Licence

[MIT](LICENSE)
