// The prompt the foundations page copies for an AI agent: the user's request, then an instruction
// to read the style guide.

/** Addresses of the demo an agent can read, relative to its base URL. */
const AGENT_PAGES = {
  // Static files of the brand package (see the assets in angular.json).
  guide: 'charte/charte.md',
  css: 'charte/tokens.css',
  // Pages rendered in JavaScript.
  foundations: 'fondations',
  components: 'composants',
  screen: 'ecran-type',
};

/**
 * The user's request first, then an instruction to read the up-to-date style guide on the demo
 * application rather than carrying the whole guide, so the agent always gets the current tokens.
 */
export function creationPrompt(request: string, baseUrl: string): string {
  const url = (path: string) => new URL(path, baseUrl).href;
  return [
    request.trim(),
    '',
    '---',
    '',
    'Pour réaliser cette demande, applique strictement la charte graphique Speedernet. Avant de commencer, consulte-la dans sa version à jour :',
    '',
    `1. Lis ${url(AGENT_PAGES.guide)} : la charte complète en Markdown (règles générales, couleurs avec leur token et leur valeur hexa, échelles, associations de couleurs et contrastes, typographie, espacements, arrondis, ombres et bloc complet des variables CSS). C’est la source de vérité. Une simple requête HTTP suffit. Les variables CSS seules sont dans ${url(AGENT_PAGES.css)}.`,
    `2. Si besoin, complète avec l’application de démonstration de la bibliothèque Angular \`@speedernet/ui\` : ${url(AGENT_PAGES.foundations)} (aperçu visuel des couleurs, de la typographie et des logos), ${url(AGENT_PAGES.components)} (composants disponibles, variantes et usages) et ${url(AGENT_PAGES.screen)} (exemple d’écran complet). Ces pages sont rendues en JavaScript : ouvre-les avec un outil de navigateur, une simple requête HTTP ne renvoie qu’une page vide.`,
    '',
    'N’utilise que les couleurs, la police, les espacements et les arrondis de la charte, et respecte ses associations de couleurs. Pour une interface web, utilise les tokens (variables CSS) et les composants `speed` de la bibliothèque, jamais de valeur en dur. Si tu ne peux pas lire la charte, dis-le-moi au lieu d’inventer des valeurs.',
    '',
  ].join('\n');
}
