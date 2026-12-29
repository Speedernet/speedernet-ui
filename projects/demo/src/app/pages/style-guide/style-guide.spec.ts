import { styleGuide } from '@speedernet/brand';
import { creationPrompt } from './creation-prompt';
import { firstFamily } from './pdf-fonts';
import { encodeWinAnsi, PdfWriter } from './pdf-writer';
import { styleGuidePdf } from './style-guide-pdf';
import { parseTrueType } from './ttf';

/** Reads a font of the demo from disk (tests run from the repository root, in Node). */
async function readFont(style: string): Promise<ArrayBuffer> {
  const fs = await import(/* @vite-ignore */ 'node:' + 'fs');
  const data: Uint8Array = fs.readFileSync(`projects/demo/public/fonts/Mulish-${style}.ttf`);
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
}

describe('style guide', () => {
  it('writes a prompt with the request first that sends the agent to the static guide', () => {
    const prompt = creationPrompt(
      '  Je veux faire des slides sur la rentrée.\n',
      'http://localhost:4200/fondations',
    );
    expect(prompt.startsWith('Je veux faire des slides sur la rentrée.\n')).toBe(true);
    expect(prompt).toContain('http://localhost:4200/charte/charte.md');
    expect(prompt).toContain('http://localhost:4200/composants');
    expect(prompt).not.toContain('#313131');
  });

  it('writes a valid PDF', () => {
    const bytes = styleGuidePdf(styleGuide);
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
    expect(text).toContain('(Charte graphique) Tj');
    expect(text).toContain(`version ${styleGuide.version}`);
    // Every xref offset points at its object.
    const xref = text.slice(text.lastIndexOf('xref\n'));
    const offsets = [...xref.matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
    offsets.forEach((offset, i) => expect(text.startsWith(`${i + 1} 0 obj`, offset)).toBe(true));
  });
});

describe('PDF writer', () => {
  it('encodes French text in WinAnsi', () => {
    expect(encodeWinAnsi('Échelle œuvre ≥ 3 — ok')).toBe('\xc9chelle \x9cuvre >= 3 \x97 ok');
  });

  it('wraps text to a width', () => {
    expect(new PdfWriter().wrap('un deux trois quatre', 40, 10)).toEqual([
      'un deux',
      'trois',
      'quatre',
    ]);
  });

  it('escapes parentheses and backslashes in text', () => {
    const pdf = new PdfWriter();
    pdf.text(0, 0, 'a (b) \\ c');
    expect(new TextDecoder('latin1').decode(pdf.toBytes())).toContain('(a \\(b\\) \\\\ c) Tj');
  });

  it('embeds TrueType fonts with their widths', async () => {
    const regular = parseTrueType(await readFont('Regular'));
    const bold = parseTrueType(await readFont('ExtraBold'));
    expect(regular.postScriptName).toBe('Mulish-Regular');
    expect(regular.widths['M'.charCodeAt(0)]).toBeGreaterThan(regular.widths['i'.charCodeAt(0)]);
    expect(regular.widths[0xe9]).toBeGreaterThan(0); // é
    expect(regular.widths[0x9c]).toBeGreaterThan(0); // œ, a Windows-1252 extra
    expect(bold.widths['a'.charCodeAt(0)]).toBeGreaterThan(regular.widths['a'.charCodeAt(0)]);

    const pdf = new PdfWriter('Test', { 400: regular, 800: bold });
    pdf.text(0, 0, 'Titre', { weight: 800 });
    pdf.text(0, 20, 'Texte', { weight: 700 });
    const text = new TextDecoder('latin1').decode(pdf.toBytes());
    expect(text).toContain('/BaseFont /Mulish-Regular');
    expect(text).toContain('/BaseFont /Mulish-ExtraBold');
    expect(text).toContain('/FontFile2');
    expect(text).not.toContain('Helvetica');
    // 700 is missing: it takes the closest loaded weight, 800.
    expect(text).toMatch(/\/F700 (\d+) 0 R \/F800 \1 0 R/);
  });
});

describe('PDF fonts', () => {
  it('takes the first family of a font stack', () => {
    expect(firstFamily(`"Mulish", system-ui, sans-serif`)).toBe('Mulish');
    expect(firstFamily(`'Segoe UI', Roboto`)).toBe('Segoe UI');
  });
});
