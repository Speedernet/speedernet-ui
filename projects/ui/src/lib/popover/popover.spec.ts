import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpeedPopover, SpeedPopoverClose, SpeedPopoverTrigger } from './popover';

@Component({
  imports: [SpeedPopover, SpeedPopoverTrigger, SpeedPopoverClose],
  template: `
    <button id="note" type="button" [speedPopoverTrigger]="notePopover">Add a note</button>
    <speed-popover #notePopover (opened)="events.push('opened')" (closed)="events.push('closed')">
      <p>Visible to the other participants.</p>
      <textarea id="text"></textarea>
      <button id="cancel" type="button" speedPopoverClose (click)="cancelled.set(true)">
        Cancel
      </button>
      @if (!saved()) {
        <button id="save" type="button" (click)="saved.set(true)">Save</button>
      }
    </speed-popover>

    <button id="help" type="button" [speedPopoverTrigger]="helpPopover">Help</button>
    <speed-popover #helpPopover label="About bookings">
      <p>A booking lasts one hour.</p>
    </speed-popover>

    <button id="focused" type="button" [speedPopoverTrigger]="focusedPopover">Filter</button>
    <speed-popover #focusedPopover>
      <a href="/help">Help</a>
      <input id="search" autofocus />
    </speed-popover>

    <button id="after" type="button">After</button>
  `,
})
class Host {
  readonly events: string[] = [];
  readonly cancelled = signal(false);
  readonly saved = signal(false);
}

function key(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

describe('SpeedPopover', () => {
  let fixture: ComponentFixture<Host>;
  let root: HTMLElement;
  let trigger: HTMLButtonElement;
  let panel: HTMLElement;
  const byId = <T extends HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!;
  const render = () => {
    fixture.detectChanges();
    TestBed.tick();
  };
  const open = () => {
    trigger.click();
    render();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    root = fixture.nativeElement;
    document.body.appendChild(root);
    trigger = byId('note');
    panel = root.querySelector('speed-popover')!;
  });

  afterEach(() => root.remove());

  it('links the button to the closed dialog, named by the button', () => {
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-labelledby')).toBe(trigger.id);
    expect(panel.hasAttribute('aria-label')).toBe(false);
    expect(panel.hidden).toBe(true);
  });

  it('takes its name from label when given', () => {
    const help = root.querySelectorAll('speed-popover')[1];
    expect(help.getAttribute('aria-label')).toBe('About bookings');
    expect(help.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('opens as a popover where supported, so a parent that clips its overflow cannot cut it', () => {
    const proto = HTMLElement.prototype as Partial<HTMLElement>;
    const shown: Element[] = [];
    proto.showPopover = function (this: HTMLElement) {
      shown.push(this);
    };
    proto.hidePopover = () => undefined;
    try {
      const other = TestBed.createComponent(Host);
      other.detectChanges();
      const otherPanel: HTMLElement = other.nativeElement.querySelector('speed-popover');
      expect(otherPanel.getAttribute('popover')).toBe('manual');
      other.nativeElement.querySelector('#note').click();
      other.detectChanges();
      TestBed.tick();
      expect(shown).toEqual([otherPanel]);
    } finally {
      delete proto.showPopover;
      delete proto.hidePopover;
    }
  });

  it('keeps the panel in place without the Popover API', () => {
    expect(panel.hasAttribute('popover')).toBe(false);
  });

  it('places the open panel under its button, aligned on its right edge', () => {
    trigger.getBoundingClientRect = () => new DOMRect(300, 100, 120, 40);
    panel.getBoundingClientRect = () => new DOMRect(0, 0, 280, 150);
    open();
    expect(panel.style.left).toBe('140px');
    expect(panel.style.top).toBe('148px');
  });

  it('aligns on the left edge of its button near the left of the screen', () => {
    trigger.getBoundingClientRect = () => new DOMRect(16, 100, 120, 40);
    panel.getBoundingClientRect = () => new DOMRect(0, 0, 280, 150);
    open();
    expect(panel.style.left).toBe('16px');
  });

  it('opens above its button when there is no room below', () => {
    trigger.getBoundingClientRect = () => new DOMRect(300, window.innerHeight - 60, 120, 40);
    panel.getBoundingClientRect = () => new DOMRect(0, 0, 280, 150);
    open();
    expect(panel.style.top).toBe(`${window.innerHeight - 60 - 8 - 150}px`);
  });

  it('opens on click and focuses its first focusable element', () => {
    open();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(panel.hidden).toBe(false);
    expect(document.activeElement).toBe(byId('text'));
    expect(fixture.componentInstance.events).toEqual(['opened']);
  });

  it('focuses the element marked autofocus first', () => {
    byId<HTMLButtonElement>('focused').click();
    render();
    expect(document.activeElement).toBe(byId('search'));
  });

  it('focuses itself when it holds nothing focusable', () => {
    byId<HTMLButtonElement>('help').click();
    render();
    expect(document.activeElement).toBe(root.querySelectorAll('speed-popover')[1]);
  });

  it('closes on Escape and gives focus back to the button', () => {
    open();
    expect(key(byId('text'), 'Escape').defaultPrevented).toBe(true);
    render();
    expect(panel.hidden).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(fixture.componentInstance.events).toEqual(['opened', 'closed']);
  });

  it('leaves Escape to an element inside that already used it', () => {
    open();
    byId('text').addEventListener('keydown', (event) => event.preventDefault());
    key(byId('text'), 'Escape');
    render();
    expect(panel.hidden).toBe(false);
  });

  it('closes on Escape pressed outside it, as focus may stay on the page', () => {
    open();
    expect(key(document.body, 'Escape').defaultPrevented).toBe(true);
    render();
    expect(panel.hidden).toBe(true);
  });

  it('stays open on a click inside, even when the click removes its target', () => {
    open();
    byId<HTMLButtonElement>('save').click();
    render();
    expect(fixture.componentInstance.saved()).toBe(true);
    expect(panel.hidden).toBe(false);
  });

  it('closes with a speedPopoverClose button, after its own handler, and gives focus back', () => {
    open();
    byId<HTMLButtonElement>('cancel').click();
    render();
    expect(fixture.componentInstance.cancelled()).toBe(true);
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on a click outside without taking focus back', () => {
    open();
    byId<HTMLButtonElement>('after').click();
    render();
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).not.toBe(trigger);
  });

  it('closes when focus leaves it', () => {
    open();
    byId('after').focus();
    render();
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(byId('after'));
  });

  it('closes when the button is clicked again', () => {
    open();
    trigger.click();
    render();
    expect(panel.hidden).toBe(true);
  });

  it('gives each popover its own ids', () => {
    const [first, second] = root.querySelectorAll('speed-popover');
    expect(first.id).not.toBe(second.id);
    expect(byId('help').getAttribute('aria-controls')).toBe(second.id);
  });
});
