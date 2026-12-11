import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { SpeedModalStack } from './modal-stack';

let nextId = 0;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), ' +
  'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Generic modal dialog built on the native `<dialog>`: a title, free projected content and an
 * actions area (`speedDialogActions`). The page behind is inert while it is open, so focus stays
 * inside. On opening, focus goes to the element marked `autofocus`, else the first focusable
 * element of the content, else the dialog itself, so a long text is read from its start rather
 * than from the actions. Focus returns to the previously focused element on any close.
 * Escape, or a click on the dimmed page around it, closes it and emits `dismissed`.
 */
@Component({
  selector: 'speed-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <dialog
      #dialog
      class="speed-dialog"
      tabindex="-1"
      [attr.aria-labelledby]="titleId"
      (cancel)="onCancel($event)"
      (pointerdown)="onPointerDown($event)"
      (click)="onClick($event)"
      (close)="onNativeClose()"
    >
      <h2 class="speed-dialog-title" [id]="titleId">{{ title() }}</h2>
      <div class="speed-dialog-body"><ng-content /></div>
      <div class="speed-dialog-actions"><ng-content select="[speedDialogActions]" /></div>
    </dialog>
  `,
  styleUrl: './dialog.scss',
})
export class SpeedDialog {
  readonly title = input.required<string>();

  /** Emitted on every close, whatever its cause. */
  readonly closed = output<void>();
  /**
   * Emitted when the user closes the dialog without an action: Escape, a click outside it or a
   * native close.
   */
  readonly dismissed = output<void>();

  protected readonly titleId = `speed-dialog-title-${nextId++}`;

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private previouslyFocused: HTMLElement | null = null;
  // True while a close we initiated is waiting for its `close` event.
  private closingByUs = false;
  // True when the current press started on the backdrop: a text selection dragged from inside
  // the dialog and released outside must not close it.
  private pressedOnBackdrop = false;
  // Lets the toasts follow the topmost open dialog, outside of which the page is inert.
  private readonly modals = inject(SpeedModalStack);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.modals.remove(this.dialog().nativeElement));
  }

  /** True while the dialog is open. */
  get isOpen(): boolean {
    return this.dialog().nativeElement.open;
  }

  /** Opens the dialog and moves focus inside it. */
  open(): void {
    const dialog = this.dialog().nativeElement;
    if (dialog.open) return;
    const active = document.activeElement;
    this.previouslyFocused = active instanceof HTMLElement ? active : null;
    dialog.showModal();
    this.modals.add(dialog);
    const target =
      dialog.querySelector<HTMLElement>('[autofocus]') ??
      dialog.querySelector<HTMLElement>(`.speed-dialog-body :is(${FOCUSABLE})`) ??
      dialog;
    target.focus();
  }

  /** Closes the dialog and returns focus to the element that had it before opening. */
  close(): void {
    const dialog = this.dialog().nativeElement;
    if (!dialog.open) return;
    this.closingByUs = true;
    dialog.close();
    this.finish();
  }

  /** Escape: handle it ourselves instead of letting the browser close silently. */
  protected onCancel(event: Event): void {
    event.preventDefault();
    this.dismiss();
  }

  protected onPointerDown(event: PointerEvent): void {
    this.pressedOnBackdrop = this.isOnBackdrop(event);
  }

  /** A click on the backdrop does what Escape does. */
  protected onClick(event: MouseEvent): void {
    const pressedOnBackdrop = this.pressedOnBackdrop;
    this.pressedOnBackdrop = false;
    if (pressedOnBackdrop && this.isOnBackdrop(event)) this.dismiss();
  }

  /** Safety net: the dialog was closed natively (form method="dialog", repeated Escape...). */
  protected onNativeClose(): void {
    if (this.closingByUs) {
      this.closingByUs = false;
      return;
    }
    this.finish();
    this.dismissed.emit();
  }

  private dismiss(): void {
    if (!this.isOpen) return;
    this.close();
    this.dismissed.emit();
  }

  // The backdrop belongs to the `<dialog>` element: a click there targets the dialog itself,
  // outside its box. A keyboard click (Enter on a button) targets the button, never the dialog.
  private isOnBackdrop(event: MouseEvent): boolean {
    const dialog = this.dialog().nativeElement;
    if (event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    );
  }

  private finish(): void {
    this.modals.remove(this.dialog().nativeElement);
    const element = this.previouslyFocused;
    this.previouslyFocused = null;
    if (element?.isConnected) element.focus();
    this.closed.emit();
  }
}
