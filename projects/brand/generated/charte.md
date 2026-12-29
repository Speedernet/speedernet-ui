# Charte graphique Speedernet

Tu conçois ou développes une interface pour Speedernet. Applique strictement la charte graphique ci-dessous (version 0.1.0). Les valeurs viennent de la source unique de la charte, le paquet `@speedernet/brand` ; la bibliothèque Angular `@speedernet/ui` les applique.

## Règles générales

- Utilise uniquement les tokens (variables CSS) ci-dessous, jamais de couleur, taille ou espacement en dur : `color: var(--color-text)`, pas `#313131`.
- Police unique : 'Mulish', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif. Graisses utilisées : 400 (texte), 700 (titres 2 et 3, liens, libellés), 800 (titre 1, en-têtes de tableau).
- Fond de page `--color-background`, contenus posés sur des surfaces blanches `--color-surface` (cartes, tableaux, champs, boîtes de dialogue).
- Chaque page a un seul titre 1, dont un ou deux mots sont surlignés en jaune avec la classe `.speed-highlight`.
- Contraste WCAG 2.1 AA au minimum : 4,5:1 pour le texte, 3:1 pour le gros texte et les éléments graphiques (contours de champs, icônes). Le cyan primaire et le jaune ne portent jamais de texte blanc.
- Approche « mobile d’abord » : styles pour petit écran, élargis par des requêtes `min-width` à partir de 600 px, 960 px, 1280 px.
- Les composants, directives, services et classes CSS de la bibliothèque portent le préfixe `speed` (`SpeedButton`, `<speed-field>`, `.speed-container`).
- Textes de l’interface en français.

## Couleurs de la marque

| Nom | Token | Hexa | Valeur | Usage |
| --- | --- | --- | --- | --- |
| Texte | `--color-text` | #313131 | `var(--gray-900)` | Texte courant, titres, fond des boutons principaux et des en-têtes de tableau |
| Nuit | `--color-night` | #1A1C22 | `var(--night-950)` | Fonds sombres, survol des boutons principaux |
| Primaire | `--color-primary` | #0DC8D9 | `var(--cyan-500)` | Cyan de la marque : éléments graphiques, barres, illustrations (pas de texte) |
| Accent | `--color-accent` | #FFE44B | `var(--yellow-500)` | Jaune de la marque : surlignage des titres, badges |
| Marque | `--color-brand` | #F7343A | `var(--red-500)` | Rouge de la marque : touches graphiques |

## Couleurs d’interface

| Nom | Token | Hexa | Valeur | Usage |
| --- | --- | --- | --- | --- |
| Fond de page | `--color-background` | #F9F9F9 | `oklch(98.2% 0 0)` | Arrière-plan de toutes les pages |
| Surface | `--color-surface` | #FFFFFF | `oklch(100% 0 0)` | Cartes, champs, tableaux, boîtes de dialogue |
| Sur fond sombre | `--color-on-dark` | #FFFFFF | `oklch(100% 0 0)` | Texte et icônes sur les fonds sombres |
| Texte secondaire | `--color-text-muted` | #5E5E5E | `oklch(48.2% 0 0)` | Aides, mentions, textes désactivés |
| Bordure | `--color-border` | #E5E5E5 | `oklch(92.2% 0 0)` | Séparateurs, contours des cartes et tableaux |
| Bordure forte | `--color-border-strong` | #8B8B8B | `var(--gray-600)` | Contour des champs et des boutons secondaires |
| Danger | `--color-danger` | #D1232C | `var(--red-600)` | Erreurs, bouton de suppression |
| Désactivé | `--color-disabled` | #E5E5E5 | `var(--color-border)` | Fond des éléments désactivés |
| Voile | `--color-backdrop` | #1A1C22 | `rgb(26 28 34 / 60%)` | Arrière-plan des boîtes de dialogue modales |

## Teintes

Fonds et bordures pleins (sans transparence) des messages, badges et bandeaux.

| Nom | Token | Hexa | Valeur | Usage |
| --- | --- | --- | --- | --- |
| Teinte primaire | `--tint-primary` | #98F3FF | `var(--cyan-100)` | Fond des messages et badges d’information |
| Bordure teinte primaire | `--tint-primary-border` | #0CE3F6 | `var(--cyan-300)` | Bordure des messages d’information, halo de focus des champs |
| Teinte primaire légère | `--tint-primary-subtle` | #C8F9FF | `var(--cyan-50)` | Zone de dépôt de fichier survolée |
| Teinte accent | `--tint-accent` | #FFF0A1 | `var(--yellow-50)` | Fond des messages d’avertissement |
| Bordure teinte accent | `--tint-accent-border` | #FFEB83 | `var(--yellow-200)` | Bordure des messages d’avertissement |
| Teinte marque | `--tint-brand` | #FCCDC8 | `var(--red-100)` | Fond des messages d’erreur |
| Bordure teinte marque | `--tint-brand-border` | #FBAFA8 | `var(--red-200)` | Bordure des messages d’erreur |
| Teinte neutre | `--tint-neutral` | #EEEEEE | `var(--gray-100)` | Fond des badges neutres |
| Bordure teinte neutre | `--tint-neutral-border` | #CACACA | `var(--gray-300)` | Bordure des badges neutres |
| Survol | `--tint-highlight` | #EEEEEE | `var(--tint-neutral)` | Survol des liens, menus et boutons-icônes |

## Échelles de couleurs

Échelles OKLCH de 50 (le plus clair) à 950 (le plus foncé). Le pas marqué « marque » est la couleur de marque de l’échelle. « clair » ou « foncé » indique la couleur de texte lisible sur le pas.

### Cyan (`--cyan-*`)

| Pas | Token | Hexa | OKLCH | Texte lisible |
| --- | --- | --- | --- | --- |
| 50 | `--cyan-50` | #C8F9FF | `oklch(95% 0.05 205.728)` | foncé 11,4:1 |
| 100 | `--cyan-100` | #98F3FF | `oklch(91.2% 0.089 205.728)` | foncé 10,2:1 |
| 200 | `--cyan-200` | #53EEFF | `oklch(87.4% 0.129 205.728)` | foncé 9,3:1 |
| 300 | `--cyan-300` | #0CE3F6 | `oklch(83.6% 0.142 205.728)` | foncé 8,2:1 |
| 400 | `--cyan-400` | #11D5E7 | `oklch(79.9% 0.135 205.728)` | foncé 7,2:1 |
| 500 (marque) | `--cyan-500` | #0DC8D9 | `oklch(76.1% 0.129 205.728)` | foncé 6,3:1 |
| 600 | `--cyan-600` | #0CACBB | `oklch(68.1% 0.115 205.728)` | foncé 4,7:1 |
| 700 | `--cyan-700` | #05919E | `oklch(60.1% 0.102 205.728)` | clair 3,7:1 |
| 800 | `--cyan-800` | #057782 | `oklch(52.1% 0.088 205.728)` | clair 5,2:1 |
| 900 | `--cyan-900` | #015E67 | `oklch(44.1% 0.075 205.728)` | clair 7,5:1 |
| 950 | `--cyan-950` | #02464D | `oklch(36.1% 0.061 205.728)` | clair 10,5:1 |

### Jaune (`--yellow-*`)

| Pas | Token | Hexa | OKLCH | Texte lisible |
| --- | --- | --- | --- | --- |
| 50 | `--yellow-50` | #FFF0A1 | `oklch(95% 0.1 98.959)` | foncé 11,2:1 |
| 100 | `--yellow-100` | #FFEE93 | `oklch(94.3% 0.113 98.959)` | foncé 11,0:1 |
| 200 | `--yellow-200` | #FFEB83 | `oklch(93.6% 0.127 98.959)` | foncé 10,8:1 |
| 300 | `--yellow-300` | #FFE973 | `oklch(92.9% 0.14 98.959)` | foncé 10,6:1 |
| 400 | `--yellow-400` | #FFE661 | `oklch(92.2% 0.153 98.959)` | foncé 10,3:1 |
| 500 (marque) | `--yellow-500` | #FFE44B | `oklch(91.5% 0.166 98.959)` | foncé 10,1:1 |
| 600 | `--yellow-600` | #E6C900 | `oklch(83.5% 0.173 98.959)` | foncé 7,8:1 |
| 700 | `--yellow-700` | #C9B003 | `oklch(75.5% 0.156 98.959)` | foncé 6,0:1 |
| 800 | `--yellow-800` | #AD9705 | `oklch(67.5% 0.139 98.959)` | foncé 4,4:1 |
| 900 | `--yellow-900` | #917F01 | `oklch(59.5% 0.123 98.959)` | clair 4,0:1 |
| 950 | `--yellow-950` | #776802 | `oklch(51.5% 0.106 98.959)` | clair 5,5:1 |

### Rouge (`--red-*`)

| Pas | Token | Hexa | OKLCH | Texte lisible |
| --- | --- | --- | --- | --- |
| 50 | `--red-50` | #FEE9E7 | `oklch(95% 0.023 25.283)` | foncé 11,1:1 |
| 100 | `--red-100` | #FCCDC8 | `oklch(88.7% 0.054 25.283)` | foncé 9,1:1 |
| 200 | `--red-200` | #FBAFA8 | `oklch(82.4% 0.09 25.283)` | foncé 7,3:1 |
| 300 | `--red-300` | #F98F87 | `oklch(76.1% 0.13 25.283)` | foncé 5,7:1 |
| 400 | `--red-400` | #F86A63 | `oklch(69.8% 0.176 25.283)` | foncé 4,4:1 |
| 500 (marque) | `--red-500` | #F7343A | `oklch(63.6% 0.229 25.283)` | clair 3,8:1 |
| 600 | `--red-600` | #D1232C | `oklch(55.6% 0.207 25.283)` | clair 5,2:1 |
| 700 | `--red-700` | #AA1A22 | `oklch(47.6% 0.177 25.283)` | clair 7,2:1 |
| 800 | `--red-800` | #841218 | `oklch(39.6% 0.147 25.283)` | clair 10,0:1 |
| 900 | `--red-900` | #600B0F | `oklch(31.6% 0.117 25.283)` | clair 13,5:1 |
| 950 | `--red-950` | #3F0406 | `oklch(23.6% 0.088 25.283)` | clair 17,0:1 |

### Nuit (`--night-*`)

| Pas | Token | Hexa | OKLCH | Texte lisible |
| --- | --- | --- | --- | --- |
| 50 | `--night-50` | #F6F7F9 | `oklch(97.5% 0.003 270.8)` | foncé 12,1:1 |
| 100 | `--night-100` | #EDEEF2 | `oklch(95% 0.005 270.8)` | foncé 11,2:1 |
| 200 | `--night-200` | #E1E3E8 | `oklch(91.5% 0.008 270.8)` | foncé 10,1:1 |
| 300 | `--night-300` | #C8CAD2 | `oklch(84% 0.011 270.8)` | foncé 7,9:1 |
| 400 | `--night-400` | #AEB1B9 | `oklch(76.1% 0.012 270.8)` | foncé 6,0:1 |
| 500 | `--night-500` | #9B9EA6 | `oklch(69.9% 0.012 270.8)` | foncé 4,8:1 |
| 600 | `--night-600` | #888B92 | `oklch(63.6% 0.012 270.8)` | foncé 3,8:1 |
| 700 | `--night-700` | #696B72 | `oklch(52.8% 0.011 270.8)` | clair 5,3:1 |
| 800 | `--night-800` | #4B4D53 | `oklch(42% 0.01 270.8)` | clair 8,4:1 |
| 900 | `--night-900` | #303135 | `oklch(31.3% 0.007 270.8)` | clair 12,9:1 |
| 950 (marque) | `--night-950` | #1A1C22 | `oklch(22.7% 0.012 270.8)` | clair 17,0:1 |

### Gris (`--gray-*`)

| Pas | Token | Hexa | OKLCH | Texte lisible |
| --- | --- | --- | --- | --- |
| 50 | `--gray-50` | #F7F7F7 | `oklch(97.5% 0 0)` | foncé 12,1:1 |
| 100 | `--gray-100` | #EEEEEE | `oklch(95% 0 0)` | foncé 11,2:1 |
| 200 | `--gray-200` | #E3E3E3 | `oklch(91.5% 0 0)` | foncé 10,1:1 |
| 300 | `--gray-300` | #CACACA | `oklch(84% 0 0)` | foncé 7,9:1 |
| 400 | `--gray-400` | #B1B1B1 | `oklch(76.1% 0 0)` | foncé 6,0:1 |
| 500 | `--gray-500` | #9E9E9E | `oklch(69.9% 0 0)` | foncé 4,8:1 |
| 600 | `--gray-600` | #8B8B8B | `oklch(63.6% 0 0)` | foncé 3,8:1 |
| 700 | `--gray-700` | #6B6B6B | `oklch(52.8% 0 0)` | clair 5,3:1 |
| 800 | `--gray-800` | #4D4D4D | `oklch(42% 0 0)` | clair 8,4:1 |
| 900 (marque) | `--gray-900` | #313131 | `oklch(31.3% 0 0)` | clair 13,0:1 |
| 950 | `--gray-950` | #1C1C1C | `oklch(22.7% 0 0)` | clair 17,0:1 |

## Associations de couleurs autorisées

Contrastes calculés à partir des tokens actuels.

| Premier plan | Arrière-plan | Contraste | Niveau | Usage |
| --- | --- | --- | --- | --- |
| `--color-text` (#313131) | `--color-surface` (#FFFFFF) | 13,0:1 | AAA | Texte courant |
| `--color-text` (#313131) | `--color-background` (#F9F9F9) | 12,3:1 | AAA | Texte sur le fond de page |
| `--color-text-muted` (#5E5E5E) | `--color-surface` (#FFFFFF) | 6,4:1 | AA | Aides, mentions |
| `--color-text-muted` (#5E5E5E) | `--color-background` (#F9F9F9) | 6,1:1 | AA | Mentions sur le fond de page |
| `--color-on-dark` (#FFFFFF) | `--color-text` (#313131) | 13,0:1 | AAA | Bouton principal, en-têtes de tableau |
| `--color-on-dark` (#FFFFFF) | `--color-night` (#1A1C22) | 17,0:1 | AAA | Bouton principal au survol, fonds sombres |
| `--color-on-dark` (#FFFFFF) | `--color-danger` (#D1232C) | 5,2:1 | AA | Bouton de suppression |
| `--color-text` (#313131) | `--color-accent` (#FFE44B) | 10,1:1 | AAA | Surlignage des titres, badges jaunes |
| `--color-text` (#313131) | `--tint-primary` (#98F3FF) | 10,2:1 | AAA | Messages et badges d’information |
| `--color-text` (#313131) | `--tint-accent` (#FFF0A1) | 11,2:1 | AAA | Messages d’avertissement |
| `--color-text` (#313131) | `--tint-brand` (#FCCDC8) | 9,1:1 | AAA | Messages d’erreur |
| `--color-text` (#313131) | `--tint-neutral` (#EEEEEE) | 11,2:1 | AAA | Badges neutres |
| `--color-border-strong` (#8B8B8B) | `--color-surface` (#FFFFFF) | 3,4:1 | AA élément graphique | Contour des champs (élément graphique) |
| `--color-danger` (#D1232C) | `--color-surface` (#FFFFFF) | 5,2:1 | AA | Texte et bordure d’erreur |

## Typographie

Police : `'Mulish', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` (`--font-family-base`).

| Élément | Écran | Taille | Interligne | Graisse |
| --- | --- | --- | --- | --- |
| Titre 1 (`h1`) | tous | 1.625rem | 2rem | 800 |
| Titre 1 (`h1`) | à partir de 960px | 2rem | 2.5rem | 800 |
| Titre 2 (`h2`) | tous | 1.5rem | 2rem | 700 |
| Titre 3 (`h3`) | tous | 1.25rem | 1.75rem | 700 |
| Texte courant (`body`) | tous | 1rem | 1.625 | 400 |

Surlignage des titres, classe `.speed-highlight` : `padding-inline: var(--space-1); background: linear-gradient(transparent 60%, var(--color-accent) 60%);`

## Espacements

| Token | Valeur | Pixels |
| --- | --- | --- |
| `--space-1` | 0.25rem | 4 px |
| `--space-2` | 0.5rem | 8 px |
| `--space-3` | 1rem | 16 px |
| `--space-4` | 1.5rem | 24 px |
| `--space-5` | 2rem | 32 px |
| `--space-6` | 3rem | 48 px |

## Arrondis

| Token | Valeur | Usage |
| --- | --- | --- |
| `--radius` | 10px | Arrondi standard (champs, cartes, messages) |
| `--radius-lg` | 30px | Grand arrondi (tableaux, grandes surfaces) |
| `--radius-pill` | 999px | Pilule (boutons, badges) |

## Ombres et effets

- `--shadow-button` : `10px 10px 20px #c0cfe3`
- `--shadow-button-hover` : `0 1rem 2.5rem rgb(49 49 49 / 22%)`
- `--shadow-message` : `10px 10px 20px #e3eaf3`
- `--sheen-button` : `linear-gradient(115deg, transparent 25%, rgb(255 255 255 / 20%) 50%, transparent 75%)`

## Variables CSS complètes

À reprendre telles quelles si la bibliothèque `@speedernet/ui` n’est pas disponible.

```css
:root {
  --cyan-50: oklch(95% 0.05 205.728);
  --cyan-100: oklch(91.2% 0.089 205.728);
  --cyan-200: oklch(87.4% 0.129 205.728);
  --cyan-300: oklch(83.6% 0.142 205.728);
  --cyan-400: oklch(79.9% 0.135 205.728);
  --cyan-500: oklch(76.1% 0.129 205.728);
  --cyan-600: oklch(68.1% 0.115 205.728);
  --cyan-700: oklch(60.1% 0.102 205.728);
  --cyan-800: oklch(52.1% 0.088 205.728);
  --cyan-900: oklch(44.1% 0.075 205.728);
  --cyan-950: oklch(36.1% 0.061 205.728);
  --yellow-50: oklch(95% 0.1 98.959);
  --yellow-100: oklch(94.3% 0.113 98.959);
  --yellow-200: oklch(93.6% 0.127 98.959);
  --yellow-300: oklch(92.9% 0.14 98.959);
  --yellow-400: oklch(92.2% 0.153 98.959);
  --yellow-500: oklch(91.5% 0.166 98.959);
  --yellow-600: oklch(83.5% 0.173 98.959);
  --yellow-700: oklch(75.5% 0.156 98.959);
  --yellow-800: oklch(67.5% 0.139 98.959);
  --yellow-900: oklch(59.5% 0.123 98.959);
  --yellow-950: oklch(51.5% 0.106 98.959);
  --red-50: oklch(95% 0.023 25.283);
  --red-100: oklch(88.7% 0.054 25.283);
  --red-200: oklch(82.4% 0.09 25.283);
  --red-300: oklch(76.1% 0.13 25.283);
  --red-400: oklch(69.8% 0.176 25.283);
  --red-500: oklch(63.6% 0.229 25.283);
  --red-600: oklch(55.6% 0.207 25.283);
  --red-700: oklch(47.6% 0.177 25.283);
  --red-800: oklch(39.6% 0.147 25.283);
  --red-900: oklch(31.6% 0.117 25.283);
  --red-950: oklch(23.6% 0.088 25.283);
  --night-50: oklch(97.5% 0.003 270.8);
  --night-100: oklch(95% 0.005 270.8);
  --night-200: oklch(91.5% 0.008 270.8);
  --night-300: oklch(84% 0.011 270.8);
  --night-400: oklch(76.1% 0.012 270.8);
  --night-500: oklch(69.9% 0.012 270.8);
  --night-600: oklch(63.6% 0.012 270.8);
  --night-700: oklch(52.8% 0.011 270.8);
  --night-800: oklch(42% 0.01 270.8);
  --night-900: oklch(31.3% 0.007 270.8);
  --night-950: oklch(22.7% 0.012 270.8);
  --gray-50: oklch(97.5% 0 0);
  --gray-100: oklch(95% 0 0);
  --gray-200: oklch(91.5% 0 0);
  --gray-300: oklch(84% 0 0);
  --gray-400: oklch(76.1% 0 0);
  --gray-500: oklch(69.9% 0 0);
  --gray-600: oklch(63.6% 0 0);
  --gray-700: oklch(52.8% 0 0);
  --gray-800: oklch(42% 0 0);
  --gray-900: oklch(31.3% 0 0);
  --gray-950: oklch(22.7% 0 0);
  --color-text: var(--gray-900);
  --color-night: var(--night-950);
  --color-primary: var(--cyan-500);
  --color-accent: var(--yellow-500);
  --color-brand: var(--red-500);
  --color-background: oklch(98.2% 0 0);
  --color-surface: oklch(100% 0 0);
  --color-on-dark: oklch(100% 0 0);
  --color-text-muted: oklch(48.2% 0 0);
  --color-border: oklch(92.2% 0 0);
  --color-border-strong: var(--gray-600);
  --color-danger: var(--red-600);
  --color-disabled: var(--color-border);
  --color-backdrop: rgb(26 28 34 / 60%);
  --tint-primary: var(--cyan-100);
  --tint-primary-border: var(--cyan-300);
  --tint-primary-subtle: var(--cyan-50);
  --tint-accent: var(--yellow-50);
  --tint-accent-border: var(--yellow-200);
  --tint-brand: var(--red-100);
  --tint-brand-border: var(--red-200);
  --tint-neutral: var(--gray-100);
  --tint-neutral-border: var(--gray-300);
  --tint-highlight: var(--tint-neutral);
  --font-family-base: 'Mulish', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --radius: 10px;
  --radius-lg: 30px;
  --radius-pill: 999px;
  --shadow-button: 10px 10px 20px #c0cfe3;
  --shadow-button-hover: 0 1rem 2.5rem rgb(49 49 49 / 22%);
  --shadow-message: 10px 10px 20px #e3eaf3;
  --sheen-button: linear-gradient(115deg, transparent 25%, rgb(255 255 255 / 20%) 50%, transparent 75%);
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 1rem;
  --space-4: 1.5rem;
  --space-5: 2rem;
  --space-6: 3rem;
}
```
