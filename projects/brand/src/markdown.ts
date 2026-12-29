// The style guide in Markdown, for people and AI agents: principles, every color with its token
// and hex value, contrasts, typography, spacing, radii, shadows and the full :root block.
import { cssRoot } from './css.ts';
import { type ColorToken, frenchNumber, type StyleGuide } from './guide.ts';

export function styleGuideMarkdown(guide: StyleGuide): string {
  const lines: string[] = [];
  const add = (...text: string[]) => lines.push(...text);

  add(
    '# Charte graphique Speedernet',
    '',
    `Tu conçois ou développes une interface pour Speedernet. Applique strictement la charte graphique ci-dessous (version ${guide.version}). Les valeurs viennent de la source unique de la charte, le paquet \`@speedernet/brand\` ; la bibliothèque Angular \`@speedernet/ui\` les applique.`,
    '',
    '## Règles générales',
    '',
    '- Utilise uniquement les tokens (variables CSS) ci-dessous, jamais de couleur, taille ou espacement en dur : `color: var(--color-text)`, pas `#313131`.',
    `- Police unique : ${guide.fontFamily}. Graisses utilisées : 400 (texte), 700 (titres 2 et 3, liens, libellés), 800 (titre 1, en-têtes de tableau).`,
    '- Fond de page `--color-background`, contenus posés sur des surfaces blanches `--color-surface` (cartes, tableaux, champs, boîtes de dialogue).',
    '- Chaque page a un seul titre 1, dont un ou deux mots sont surlignés en jaune avec la classe `.speed-highlight`.',
    '- Contraste WCAG 2.1 AA au minimum : 4,5:1 pour le texte, 3:1 pour le gros texte et les éléments graphiques (contours de champs, icônes). Le cyan primaire et le jaune ne portent jamais de texte blanc.',
    `- Approche « mobile d’abord » : styles pour petit écran, élargis par des requêtes \`min-width\` à partir de ${guide.breakpoints.map((b) => `${b} px`).join(', ')}.`,
    '- Les composants, directives, services et classes CSS de la bibliothèque portent le préfixe `speed` (`SpeedButton`, `<speed-field>`, `.speed-container`).',
    '- Textes de l’interface en français.',
    '',
  );

  add('## Couleurs de la marque', '', ...colorTable(guide.brand), '');
  add('## Couleurs d’interface', '', ...colorTable(guide.interface), '');
  add(
    '## Teintes',
    '',
    'Fonds et bordures pleins (sans transparence) des messages, badges et bandeaux.',
    '',
    ...colorTable(guide.tints),
    '',
  );

  add(
    '## Échelles de couleurs',
    '',
    'Échelles OKLCH de 50 (le plus clair) à 950 (le plus foncé). Le pas marqué « marque » est la couleur de marque de l’échelle. « clair » ou « foncé » indique la couleur de texte lisible sur le pas.',
    '',
  );
  for (const scale of guide.scales) {
    add(`### ${scale.label} (\`--${scale.name}-*\`)`, '');
    add('| Pas | Token | Hexa | OKLCH | Texte lisible |', '| --- | --- | --- | --- | --- |');
    for (const s of scale.steps) {
      const anchor = s.step === scale.anchor ? ' (marque)' : '';
      const text = `${s.text === 'dark' ? 'foncé' : 'clair'} ${frenchNumber(s.ratio)}:1`;
      add(
        `| ${s.step}${anchor} | \`${s.token.name}\` | ${s.token.hex} | \`${s.token.value}\` | ${text} |`,
      );
    }
    add('');
  }

  add(
    '## Associations de couleurs autorisées',
    '',
    'Contrastes calculés à partir des tokens actuels.',
    '',
    '| Premier plan | Arrière-plan | Contraste | Niveau | Usage |',
    '| --- | --- | --- | --- | --- |',
    ...guide.contrasts.map(
      (p) =>
        `| \`${p.foreground.name}\` (${p.foreground.hex}) | \`${p.background.name}\` (${p.background.hex}) | ${frenchNumber(p.ratio)}:1 | ${p.level} | ${p.usage} |`,
    ),
    '',
  );

  add('## Typographie', '', `Police : \`${guide.fontFamily}\` (\`--font-family-base\`).`, '');
  add('| Élément | Écran | Taille | Interligne | Graisse |', '| --- | --- | --- | --- | --- |');
  for (const t of guide.typography) {
    const screen = t.media
      ? `à partir de ${t.media.replace(/[()]/g, '').replace('min-width: ', '')}`
      : 'tous';
    add(
      `| ${t.label} (\`${t.selector}\`) | ${screen} | ${t.fontSize} | ${t.lineHeight} | ${t.fontWeight} |`,
    );
  }
  const highlight = Object.entries(guide.highlight)
    .map(([k, v]) => `${k}: ${v};`)
    .join(' ');
  add('', `Surlignage des titres, classe \`.speed-highlight\` : \`${highlight}\``, '');

  add(
    '## Espacements',
    '',
    '| Token | Valeur | Pixels |',
    '| --- | --- | --- |',
    ...guide.spacing.map((s) => `| \`${s.name}\` | ${s.value} | ${s.px} px |`),
    '',
    '## Arrondis',
    '',
    '| Token | Valeur | Usage |',
    '| --- | --- | --- |',
    ...guide.radii.map((r) => `| \`${r.name}\` | ${r.value} | ${r.label} |`),
    '',
    '## Ombres et effets',
    '',
    ...guide.shadows.map((s) => `- \`${s.name}\` : \`${s.value}\``),
    '',
  );
  add(
    '## Variables CSS complètes',
    '',
    'À reprendre telles quelles si la bibliothèque `@speedernet/ui` n’est pas disponible.',
    '',
    '```css',
    cssRoot(guide.cssTokens),
    '```',
  );
  return lines.join('\n') + '\n';
}

function colorTable(colors: ColorToken[]): string[] {
  return [
    '| Nom | Token | Hexa | Valeur | Usage |',
    '| --- | --- | --- | --- | --- |',
    ...colors.map((c) => {
      const value = c.reference ? `\`var(${c.reference})\`` : `\`${c.value}\``;
      return `| ${c.label} | \`${c.name}\` | ${c.hex} | ${value} | ${c.role} |`;
    }),
  ];
}
