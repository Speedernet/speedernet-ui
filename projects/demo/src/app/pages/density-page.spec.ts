import { TestBed } from '@angular/core/testing';
import { DensityPage } from './density-page';

describe('DensityPage', () => {
  async function setup() {
    const fixture = TestBed.createComponent(DensityPage);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const zone = root.querySelector<HTMLElement>('.density-zone')!;
    const tab = (text: string) =>
      [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find((b) =>
        b.textContent!.includes(text),
      )!;
    return { fixture, root, zone, tab };
  }

  it('shows the zone at density 1, then at the chosen density', async () => {
    const { fixture, zone, tab } = await setup();
    expect(zone.classList).toContain('speed-density');
    expect(zone.style.getPropertyValue('--speed-density')).toBe('1');
    tab('Compacte (0,85)').click();
    await fixture.whenStable();
    expect(zone.style.getPropertyValue('--speed-density')).toBe('0.85');
    tab('Dense (0,75)').click();
    await fixture.whenStable();
    expect(zone.style.getPropertyValue('--speed-density')).toBe('0.75');
  });

  it('shows a 14-column invoice table whose actions column stays visible', async () => {
    const { root } = await setup();
    const table = root.querySelector('table')!;
    expect(table.classList).toContain('speed-table-sticky-actions');
    expect(table.querySelectorAll('thead th')).toHaveLength(14);
    expect(table.querySelectorAll('tbody tr:first-child speed-action-menu')).toHaveLength(1);
  });

  it('highlights the overdue invoice in yellow', async () => {
    const { root } = await setup();
    const rows = [...root.querySelectorAll<HTMLTableRowElement>('tbody tr')];
    const overdue = rows.filter((r) => r.style.background);
    expect(overdue).toHaveLength(1);
    expect(overdue[0].textContent).toContain('FA-2026-0414');
    expect(overdue[0].style.background).toContain('--tint-accent');
  });
});
