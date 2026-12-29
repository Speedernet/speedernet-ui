import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { styleGuide, styleGuideMarkdown } from '@speedernet/brand';

/**
 * The whole style guide as plain text. AI agents read the same text at /charte/charte.md, which
 * needs no browser.
 */
@Component({
  selector: 'demo-style-guide-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './pages.scss',
  template: `
    <h1>La <span class="speed-highlight">charte graphique</span> en texte</h1>
    <p class="speed-text-muted">
      Version texte de la charte, pour les agents d'IA et les copier-coller. Aperçu visuel :
      <a routerLink="/fondations">les fondations</a>.
    </p>
    <p class="speed-text-muted">
      Fichiers à lire ou à télécharger :
      <a href="charte/charte.md">charte.md</a>, <a href="charte/tokens.css">tokens.css</a>,
      <a href="charte/tokens.json">tokens.json</a>.
    </p>
    <pre class="guide-text" data-testid="style-guide-text">{{ text }}</pre>
  `,
})
export class StyleGuidePage {
  protected readonly text = styleGuideMarkdown(styleGuide);
}
