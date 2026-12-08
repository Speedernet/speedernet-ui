import { ApplicationRef, Component, inject, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SpeedDialog } from '../dialog/dialog';
import { type SpeedToastRef, SpeedToastService, provideSpeedToasts } from './toast';

describe('SpeedToastService', () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  function setup() {
    const opener = document.createElement('button');
    opener.textContent = 'Delete';
    document.body.appendChild(opener);
    opener.focus();
    const service = TestBed.inject(SpeedToastService);
    const toaster = document.body.querySelector<HTMLElement>('speed-toaster')!;
    const appRef = TestBed.inject(ApplicationRef);
    const render = () => appRef.tick();
    const toasts = () => [...toaster.querySelectorAll<HTMLElement>('.speed-toast')];
    const stack = toaster.querySelector<HTMLElement>('.speed-toast-stack')!;
    return { service, toaster, toasts, stack, opener, render };
  }

  it('adds an empty polite live region to the page as soon as it is injected', () => {
    const { toaster } = setup();
    const region = toaster.querySelector('[role="status"]')!;
    expect(region).not.toBeNull();
    expect(region.textContent!.trim()).toBe('');
  });

  it('shows the message, announces it and leaves focus where it was', () => {
    const { service, toaster, toasts, opener } = setup();
    service.show('Booking deleted');
    expect(toasts()).toHaveLength(1);
    expect(toasts()[0].querySelector('.speed-toast-message')!.textContent).toBe('Booking deleted');
    expect(toaster.querySelector('[role="status"]')!.textContent!.trim()).toBe(
      "C'est fait : Booking deleted",
    );
    expect(document.activeElement).toBe(opener);
  });

  it('shows its type with a badge word, success by default', () => {
    const { service, toasts } = setup();
    service.show('Booking deleted');
    service.show('The booking could not be deleted.', { type: 'error' });
    const badges = toasts().map((t) => t.querySelector('speed-badge')!);
    expect(badges[0].textContent!.trim()).toBe("C'est fait");
    expect(badges[0].classList).toContain('speed-badge-solid');
    expect(badges[1].textContent!.trim()).toBe('Erreur');
    expect(badges[1].classList).toContain('speed-badge-brand');
  });

  it('labels the close button and hides its icon', () => {
    const { service, toasts } = setup();
    service.show('Booking deleted');
    const close = toasts()[0].querySelector('.speed-toast-close')!;
    expect(close.getAttribute('aria-label')).toBe('Fermer la notification');
    expect(close.getAttribute('type')).toBe('button');
    expect(close.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('disappears after 5 s and resolves "dismissed"', async () => {
    const { service, toasts, render } = setup();
    const ref = service.show('Booking deleted');
    vi.advanceTimersByTime(4999);
    render();
    expect(toasts()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    render();
    expect(toasts()).toHaveLength(0);
    await expect(ref.result).resolves.toBe('dismissed');
  });

  it('keeps a toast with an action for 10 s and resolves "action" when it is used', async () => {
    const { service, toasts, render } = setup();
    const ref = service.show('Booking deleted', { action: 'Undo' });
    vi.advanceTimersByTime(9000);
    render();
    const action = toasts()[0].querySelector<HTMLButtonElement>('.speed-toast-action')!;
    expect(action.textContent!.trim()).toBe('Undo');
    action.click();
    render();
    expect(toasts()).toHaveLength(0);
    await expect(ref.result).resolves.toBe('action');
  });

  it('honors a custom duration', () => {
    const { service, toasts, render } = setup();
    service.show('Copied', { duration: 1000 });
    vi.advanceTimersByTime(1000);
    render();
    expect(toasts()).toHaveLength(0);
  });

  it('closes with its close button', async () => {
    const { service, toasts, render } = setup();
    const ref = service.show('Booking deleted');
    toasts()[0].querySelector<HTMLButtonElement>('.speed-toast-close')!.click();
    render();
    expect(toasts()).toHaveLength(0);
    await expect(ref.result).resolves.toBe('dismissed');
  });

  it('can be dismissed by code', () => {
    const { service, toasts, render } = setup();
    service.show('Booking deleted').dismiss();
    render();
    expect(toasts()).toHaveLength(0);
  });

  it('pauses while hovered and resumes with the remaining time', () => {
    const { service, toasts, stack, render } = setup();
    service.show('Booking deleted');
    vi.advanceTimersByTime(3000);
    stack.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(60000);
    render();
    expect(toasts()).toHaveLength(1);
    stack.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(1999);
    render();
    expect(toasts()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    render();
    expect(toasts()).toHaveLength(0);
  });

  it('pauses while focus is inside, then Escape closes it and focus goes back', () => {
    const { service, toasts, opener, render } = setup();
    service.show('Booking deleted', { action: 'Undo' });
    const action = toasts()[0].querySelector<HTMLButtonElement>('.speed-toast-action')!;
    action.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget: opener }));
    action.focus();
    vi.advanceTimersByTime(60000);
    render();
    expect(toasts()).toHaveLength(1);
    action.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    render();
    expect(toasts()).toHaveLength(0);
    expect(document.activeElement).toBe(opener);
  });

  it('keeps at most three toasts, removing the oldest', () => {
    const { service, toasts } = setup();
    for (const n of [1, 2, 3, 4]) service.show(`Message ${n}`);
    const messages = toasts().map((t) => t.querySelector('.speed-toast-message')!.textContent);
    expect(messages).toEqual(['Message 2', 'Message 3', 'Message 4']);
  });

  it('keeps centred toasts by default', () => {
    const { toaster } = setup();
    expect(toaster.classList).not.toContain('speed-toaster-full-width');
  });

  it('stretches toasts across the screen with provideSpeedToasts({ fullWidth: true })', () => {
    TestBed.configureTestingModule({ providers: [provideSpeedToasts({ fullWidth: true })] });
    const { service, toaster, render } = setup();
    service.show('Booking deleted');
    render();
    expect(toaster.classList).toContain('speed-toaster-full-width');
  });

  it('stays an ordinary fixed element without the Popover API', () => {
    const { service, toaster } = setup();
    service.show('Booking deleted');
    expect(toaster.hasAttribute('popover')).toBe(false);
    expect(toaster.parentElement).toBe(document.body);
  });
});

@Component({
  imports: [SpeedDialog],
  template: `
    <speed-dialog #edit title="Edit the booking">
      <input id="room" />
      <button speedDialogActions id="save" type="button" (click)="save()">Save</button>
    </speed-dialog>
    <speed-dialog #confirm title="Delete the booking?">
      <button speedDialogActions type="button">Delete</button>
    </speed-dialog>
  `,
})
class DialogHost {
  readonly edit = viewChild.required<SpeedDialog>('edit');
  readonly confirm = viewChild.required<SpeedDialog>('confirm');
  private readonly toast = inject(SpeedToastService);
  ref: SpeedToastRef | null = null;

  save(): void {
    this.ref = this.toast.show('Saving failed.', { type: 'error', action: 'Retry' });
  }
}

describe('SpeedToastService above modal dialogs', () => {
  const element = HTMLElement.prototype as Partial<HTMLElement>;
  const dialogProto = HTMLDialogElement.prototype;
  const original = { showModal: dialogProto.showModal, close: dialogProto.close };
  // Top-layer events, in order: which element entered or left it.
  let log: string[];
  const name = (el: Element) =>
    el.localName === 'dialog' ? `dialog "${el.querySelector('h2')!.textContent}"` : el.localName;

  beforeEach(() => {
    vi.useFakeTimers();
    log = [];
    element.showPopover = function (this: HTMLElement) {
      log.push(`show ${name(this)}`);
    };
    element.hidePopover = function (this: HTMLElement) {
      log.push(`hide ${name(this)}`);
    };
    dialogProto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
      log.push(`show ${name(this)}`);
    };
    dialogProto.close = function (this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      log.push(`hide ${name(this)}`);
      this.dispatchEvent(new Event('close'));
    };
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
    delete element.showPopover;
    delete element.hidePopover;
    dialogProto.showModal = original.showModal;
    dialogProto.close = original.close;
  });

  function setup() {
    const fixture = TestBed.createComponent(DialogHost);
    fixture.detectChanges();
    document.body.appendChild(fixture.nativeElement);
    const host = fixture.componentInstance;
    const service = TestBed.inject(SpeedToastService);
    const toaster = document.querySelector<HTMLElement>('speed-toaster')!;
    const [editDialog, confirmDialog] = [
      ...fixture.nativeElement.querySelectorAll('dialog'),
    ] as HTMLDialogElement[];
    const render = () => TestBed.inject(ApplicationRef).tick();
    return { fixture, host, service, toaster, editDialog, confirmDialog, render };
  }

  it('is a manual popover: no light dismiss, no backdrop', () => {
    const { toaster } = setup();
    expect(toaster.getAttribute('popover')).toBe('manual');
  });

  it('without an open dialog, stays in the body and enters the top layer with the toast', () => {
    const { service, toaster, render } = setup();
    service.show('Booking deleted');
    render();
    expect(toaster.parentElement).toBe(document.body);
    expect(log).toEqual(['show speed-toaster']);
    expect(toaster.querySelectorAll('.speed-toast')).toHaveLength(1);
    vi.advanceTimersByTime(5000);
    render();
    expect(toaster.querySelectorAll('.speed-toast')).toHaveLength(0);
  });

  it('shows a toast above an open speed-dialog, inside it so that it stays usable', async () => {
    const { host, toaster, editDialog, render } = setup();
    host.edit().open();
    // The live region is in the dialog before the message comes.
    expect(toaster.parentElement).toBe(editDialog);
    editDialog.querySelector<HTMLButtonElement>('#save')!.click();
    render();
    // Entered the top layer after the dialog, so it is drawn above it and its backdrop.
    expect(log).toEqual(['show dialog "Edit the booking"', 'show speed-toaster']);
    expect(toaster.querySelector('[role="status"]')!.textContent!.trim()).toBe(
      'Erreur : Saving failed.',
    );
    expect(editDialog.contains(toaster.querySelector('.speed-toast-action'))).toBe(true);
    toaster.querySelector<HTMLButtonElement>('.speed-toast-action')!.click();
    await expect(host.ref!.result).resolves.toBe('action');
    expect(editDialog.open).toBe(true);
  });

  it('shows the stack again for each new toast, to cover what entered the top layer since', () => {
    const { service } = setup();
    service.show('Booking deleted');
    service.show('Booking saved');
    expect(log).toEqual(['show speed-toaster', 'hide speed-toaster', 'show speed-toaster']);
  });

  it('does not hide the stack for a new toast while focus is in it', () => {
    const { service, toaster, render } = setup();
    service.show('Booking deleted', { action: 'Undo' });
    render();
    const action = toaster.querySelector<HTMLButtonElement>('.speed-toast-action')!;
    action.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    service.show('Booking saved');
    expect(log).toEqual(['show speed-toaster']);
  });

  it('leaves the top layer when the last toast goes away', () => {
    const { service, render } = setup();
    const first = service.show('Booking deleted');
    const second = service.show('Booking saved');
    log = [];
    first.dismiss();
    render();
    expect(log).toEqual([]);
    second.dismiss();
    render();
    expect(log).toEqual(['hide speed-toaster']);
  });

  it('follows the topmost dialog, and comes back to the body once they are closed', () => {
    const { host, service, toaster, editDialog, confirmDialog, render } = setup();
    host.edit().open();
    service.show('Booking saved', { duration: 60000 });
    host.confirm().open();
    expect(toaster.parentElement).toBe(confirmDialog);
    host.confirm().close();
    expect(toaster.parentElement).toBe(editDialog);
    host.edit().close();
    render();
    expect(toaster.parentElement).toBe(document.body);
    // A moved popover leaves the top layer: it is shown again above each new place.
    expect(log).toEqual([
      'show dialog "Edit the booking"',
      'show speed-toaster',
      'show dialog "Delete the booking?"',
      'show speed-toaster',
      'hide dialog "Delete the booking?"',
      'show speed-toaster',
      'hide dialog "Edit the booking"',
      'show speed-toaster',
    ]);
  });

  it('comes back to the body when an open dialog is destroyed', () => {
    const { fixture, host, toaster } = setup();
    host.edit().open();
    fixture.destroy();
    expect(toaster.parentElement).toBe(document.body);
  });

  it('closes only the toast with Escape, not the dialog that holds it', () => {
    const { host, toaster, editDialog, render } = setup();
    host.edit().open();
    editDialog.querySelector<HTMLButtonElement>('#save')!.click();
    render();
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    toaster.querySelector('.speed-toast-close')!.dispatchEvent(escape);
    render();
    expect(escape.defaultPrevented).toBe(true);
    expect(toaster.querySelectorAll('.speed-toast')).toHaveLength(0);
    expect(editDialog.open).toBe(true);
  });
});
