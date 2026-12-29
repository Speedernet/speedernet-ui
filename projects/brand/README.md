# @speedernet/brand

Speedernet's brand as data: the single source of truth for colors, typography, spacing, radii, shadows, color rules, fonts and logos. It has no dependency and runs anywhere (Node, browser).

`@speedernet/ui` builds its styles on it: an application using the library doesn't need this package.

## Use

| Import                          | Content                                                                             |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| `@speedernet/brand`             | `tokens`, `styleGuide` (sections, contrasts), `styleGuideMarkdown()`, color helpers |
| `@speedernet/brand/tokens.json` | The tokens, in the [W3C Design Tokens format](https://www.designtokens.org/)        |
| `@speedernet/brand/tokens.css`  | The tokens as CSS custom properties                                                 |
| `@speedernet/brand/charte.md`   | The style guide in French Markdown, for people and AI agents                        |
| `@speedernet/brand/assets/*`    | Mulish font (`fonts/`) and logos (`logos/`)                                         |

The demo application serves the three text files under `/charte/`.

## Change the brand

1. Edit the source:
   - `src/tokens.json`: values, with their French name and role in `$extensions`;
   - `src/guidelines.json`: allowed color associations and title highlight;
   - `assets/`: fonts and logos.
2. Run `npm run generate:brand` and commit the generated files: `generated/`, `src/version.ts`, and in the library `styles/_brand.scss` and `assets/`. Never edit those by hand; `npm test` fails when they are out of date.
3. Add a changeset for `@speedernet/brand`, and for `@speedernet/ui` when the applications will see the change.

A changed value is a `minor` version; a removed or renamed token is a `major` one.

## Color scales

Colors are in OKLCH. `hex` gives the official value of a brand color, which the rounding of its OKLCH value can miss by one level per channel.

- Cyan, yellow and red come from a scale generator: each one is centred on its brand color at step 500, with lighter steps up to L 95 % at 50 and darker steps down to 950. A given step therefore has a different lightness from one of these scales to another.
- Night and gray share a lightness grid (50 = L 97.5 %, 100 = 95, 200 = 91.5, 300 = 84, 400 = 76.1, 500 = 69.9, 600 = 63.6, 700 = 52.8, 800 = 42, 900 = 31.3, 950 = 22.7) that holds the text gray at gray-900 and the night brand color at night-950.
