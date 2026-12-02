# @speedernet/ui

Speedernet's Angular component library: the design system's components, styles and assets (Mulish font, logos) for the intranet applications.

## Install

The package is published on the private registry. Point the `@speedernet` scope to it in your project's `.npmrc`:

```ini
@speedernet:registry=https://verdaccio.speedernet.io
```

Then install it (Angular 22, with `@angular/common`, `@angular/core` and `@angular/router` as peer dependencies):

```bash
npm install @speedernet/ui
```

## Set up

**Styles**: load the tokens, base styles and utility classes in your global stylesheet:

```scss
@use '@speedernet/ui/styles';
```

Breakpoint mixins are available for your own styles:

```scss
@use '@speedernet/ui/styles/breakpoints' as bp;

.panel {
  @include bp.from(tablet) {
    display: flex;
  }
}
```

**Assets**: serve the library assets under `/speedernet-ui` by adding them to the `assets` of your application in `angular.json`:

```json
{
  "glob": "**/*",
  "input": "node_modules/@speedernet/ui/assets",
  "output": "speedernet-ui"
}
```

If you serve them at another URL, provide `SPEED_ASSETS_BASE` for the logos (the font URLs in the styles stay `/speedernet-ui/fonts`).

## Use

Components are standalone: import the ones you need.

```ts
import { Component } from '@angular/core';
import { SpeedButton, SpeedField, SpeedControl } from '@speedernet/ui';

@Component({
  imports: [SpeedButton, SpeedField, SpeedControl],
  template: `
    <speed-field label="Room">
      <input speedControl />
    </speed-field>
    <button speedButton variant="primary" type="button">Book</button>
  `,
})
export class BookingForm {}
```

Available: buttons, badges, filter tabs, fields, checkbox, radio, switch, select, file input, messages and toasts, loading, empty and error states, card, tooltip, dialogs, menus, app header and logo.

Each native control (`speedControl`) sits in a single component that draws its label, hint and error: `speed-field` for inputs and textareas, `speed-select`, `speed-file-input`, `speed-checkbox`, `speed-radio` and `speed-switch`.

```html
<speed-select label="Room" hint="Rooms on the 3rd floor.">
  <select speedControl>
    <option>Croix-Rousse</option>
  </select>
</speed-select>
```

`speed-file-input` takes the size the application gives it: its drop zone grows to the component's height. With `fill`, it takes the whole width and height of its container, for example a page-high container to drop files anywhere on the page. The CSS variables `--speed-file-input-min-height` and `--speed-file-input-padding`, set on the component or an ancestor, tune the zone.

```html
<main style="height: 100dvh">
  <speed-file-input fill label="Documents">
    <input type="file" speedControl multiple />
  </speed-file-input>
</main>
```

### Widths

Three CSS variables set widths without overriding the library styles. Set them on `:root` for the whole application, or on an element for that element and its descendants.

| Variable                      | Default  | Sets                                                                  |
| ----------------------------- | -------- | --------------------------------------------------------------------- |
| `--speed-dialog-max-width`    | `640px`  | Max width of `speed-dialog` (`speed-confirm-dialog` stays at `480px`) |
| `--speed-toast-max-width`     | `760px`  | Max width of a toast, from the `tablet` breakpoint                    |
| `--speed-container-max-width` | `1200px` | Max width of `.speed-container`, the page and header container        |

Dialogs and toasts stay full width on phone, minus their side margins.

**Dialogs**: the default width holds two columns of fields, `speed-select` included. The two-column layout is up to the application, from the `tablet` breakpoint:

```html
<speed-dialog title="Nouvelle facture" style="--speed-dialog-max-width: 720px">
  <div class="invoice-form">�</div>
</speed-dialog>
```

```scss
.invoice-form {
  display: grid;
  gap: var(--space-3) var(--space-4);

  @include bp.from(tablet) {
    grid-template-columns: 1fr 1fr;
  }
}
```

**Toasts**: to stretch every toast across the screen from the `tablet` breakpoint (the screen's side margins stay), provide the option once:

```ts
bootstrapApplication(App, { providers: [provideSpeedToasts({ fullWidth: true })] });
```

**Pages**: `.speed-container` is 1200px wide at most. For the whole application:

```css
:root {
  --speed-container-max-width: none;
}
```

For one page, add `.speed-container-wide`: on the page's container it widens that page only. On an ancestor shared with `speed-app-header` (for example the application root, depending on the route), it widens the header too, so both stay aligned.

```html
<main class="speed-container speed-container-wide">�</main>
```

Default UI texts (for example `Annuler`, `Se déconnecter`) are in French; most can be changed through the component inputs.

## Changes

See [CHANGELOG.md](./CHANGELOG.md).
