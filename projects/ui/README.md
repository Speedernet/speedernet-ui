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

**Assets**: nothing to configure. Your application build emits the Mulish font from the styles, and the logos are inline SVGs in the components. This also works when `node_modules` is outside the Angular workspace (monorepos).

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

**Dialogs**: Escape and a click on the dimmed page around the dialog both close it and emit `dismissed` (`cancelled` for `speed-confirm-dialog`). The default width holds two columns of fields, `speed-select` included. The two-column layout is up to the application, from the `tablet` breakpoint:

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

Toasts show above everything else, open `speed-dialog`, `speed-confirm-dialog`, `speed-menu` and `speed-popover` included (they use the browser's top layer). While a dialog is open, the toasts are placed inside it, so their buttons stay usable and screen readers still announce them, and focus stays in the dialog. Nothing needs to be set up for this.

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

## Density

The library is airy by default. For management screens that show a lot of data, one factor, `--speed-density` (1 by default), scales spacing (`--space-*` and component padding), control heights (fields, selects, buttons, `speed-action-menu`, menus, badges, cards, dialogs, `.speed-table` cells) and font sizes (body text, headings, table cells and headers, labels, hints, badges, toasts) at once. Sizes stay in `rem`, so the browser zoom and text size still apply. Under density 1, `.speed-table` tightens faster: at the minimum density its cell padding is halved, its line height drops to 1.25 and its cell text goes down to 12px (14px for the rest of the body text); the column headers keep a little more vertical padding and their uppercase text goes down to 11px.

For the whole application:

```scss
:root {
  --speed-density: 0.85;
}
```

For one area, put a density class on its container: a custom property is computed where it is declared, so the container must declare the sizes again, which these classes do.

```html
<!-- Named levels: 0.85 and 0.75 -->
<section class="speed-density-compact">…</section>
<section class="speed-density-dense">…</section>

<!-- Any factor -->
<section class="speed-density" style="--speed-density: 0.9">…</section>
```

Safeguards (WCAG 2.1 AA):

- The factor is bounded to 0.75–1.25.
- No text goes under 12px (0.75rem), body text under 14px (0.875rem); table cells go down to 12px and table headers to 11px; line heights keep their proportions.
- On a touch screen (`pointer: coarse`), buttons, fields, menu items and other targets stay at least 44px high, whatever the factor (with a mouse, the smallest is 30px).
- Colors, contrasts and focus outlines do not change.
- `speed-app-header` and `speed-tooltip` keep their size.

Without `--speed-density`, nothing changes: the default factor is 1 and body text keeps inheriting its size.

For your own styles, `@use '@speedernet/ui/styles/density'` gives `density.size(2rem)` (a length scaled by the factor) and `density.font(0.875rem)` (a font size scaled by the factor, never under 12px), and the tokens `--speed-control-height` (48px at density 1), `--speed-control-height-sm` (40px) and `--speed-item-height` (44px) follow the density and the touch-screen minimum.

## Table with a sticky actions column

Add `speed-table-sticky-actions` to a `.speed-table` placed in a `.speed-table-wrapper`: its last column (the actions) stays visible while the table scrolls horizontally. The header cell keeps the dark header background; a line separates the column, and a shadow marks it while content is hidden under it (browsers supporting scroll-state container queries, such as Chrome and Edge).

```html
<div class="speed-table-wrapper">
  <table class="speed-table speed-table-sticky-actions">
    <thead>
      <tr>
        <th scope="col">Invoice</th>
        …
        <th scope="col">Actions</th>
      </tr>
    </thead>
    <tbody>
      <tr [style.background]="invoice.overdue ? 'var(--tint-accent)' : null">
        <td>FA-2026-0414</td>
        …
        <td><speed-action-menu label="Actions">…</speed-action-menu></td>
      </tr>
    </tbody>
  </table>
</div>
```

The sticky cells take the background of their row, darkened on hover, and a color your application sets on the `<tr>` (inline style or class), as in the example above. Rows without a color get `--speed-table-row-background` (`--color-surface` by default); set it on the table to change it. Color the `<tr>` rather than its cells, or also color the last cell. `--speed-table-sticky-shadow` sets the shadow.

## Changes

See [CHANGELOG.md](./CHANGELOG.md).
