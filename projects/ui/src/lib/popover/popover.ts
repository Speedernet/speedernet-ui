import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

let nextId = 0;

// Elements that can take focus with Tab, to focus the first one when the popover opens.
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Panel with any content (text, links, a small form) opened by a `button[speedPopoverTrigger]`,
 * as a non-modal dialog: `<button [speedPopoverTrigger]="popover">…</button>
 * <speed-popover #popover>…</speed-popover>`. It opens in the top layer next to its button, like
 * `speed-menu`, and focuses the element marked `autofocus`, else its first focusable element,
 * else itself. Escape and `button[speedPopoverClose]` close it and give focus back to the
 * button; a click outside or focus leaving it closes it without taking focus back.
 */
@Component({
  selector: 'speed-popover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `<ng-content />`,
  // The panel rule is shared with `speed-menu`: Angular adds identical styles only once.
  styleUrls: ['../menu/menu.scss', './popover.scss'],
  host: {
    class: 'speed-popover',
    role: 'dialog',
    tabindex: '-1',
    '[id]': 'id',
    '[attr.popover]': "popover ? 'manual' : null",
    '[attr.aria-label]': 'label()',
    '[attr.aria-labelledby]': 'label() ? null : (trigger()?.id ?? null)',
    '[hidden]': '!isOpen()',
    '(keydown.escape)': 'onEscape($event)',
    '(focusout)': 'onFocusOut($event)',
    // On the document: Safari and Firefox on macOS do not focus clicked buttons, so focus may
    // be outside the popover while it is open.
    '(document:keydown.escape)': 'onDocumentEscape($event)',
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class SpeedPopover {
  /** Accessible name of the panel; by default, the text of its button. */
  readonly label = input<string | null>(null);
  /** Emitted each time the popover opens. */
  readonly opened = output<void>();
  /** Emitted each time the popover closes. */
  readonly closed = output<void>();

  readonly id = `speed-popover-${nextId++}`;

  // Without the Popover API (old browsers), the panel is only fixed to the viewport: a scrolling
  // parent no longer clips it, a transformed one still would.
  protected readonly popover =
    typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';

  private readonly openState = signal(false);
  /** True while the popover is open. */
  readonly isOpen = this.openState.asReadonly();
  protected readonly trigger = signal<SpeedPopoverTrigger | null>(null);
  // Set when opening: focus moves into the panel once it is rendered open.
  private readonly pendingFocus = signal(false);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    // Same placement as `speed-menu`: top layer, then next to the button.
    afterRenderEffect(() => {
      if (this.isOpen()) {
        if (this.popover && !this.host.matches(':popover-open')) this.host.showPopover();
        this.place();
        window.addEventListener('scroll', this.place, true);
        window.addEventListener('resize', this.place);
      } else {
        if (this.popover && this.host.matches(':popover-open')) this.host.hidePopover();
        this.stopFollowing();
      }
    });
    inject(DestroyRef).onDestroy(() => this.stopFollowing());
    afterRenderEffect(() => {
      if (!this.pendingFocus() || !this.isOpen()) return;
      this.pendingFocus.set(false);
      this.initialFocus().focus();
    });
  }

  /** Called by `speedPopoverTrigger`: the button that opens this popover and names it. */
  attach(trigger: SpeedPopoverTrigger): void {
    this.trigger.set(trigger);
  }

  /** Opens the popover and moves focus into it. */
  open(): void {
    if (this.isOpen()) return;
    this.openState.set(true);
    this.pendingFocus.set(true);
    this.opened.emit();
  }

  /** Closes the popover; with `restoreFocus`, focus goes back to its button. */
  close(restoreFocus = true): void {
    if (!this.isOpen()) return;
    this.openState.set(false);
    this.pendingFocus.set(false);
    if (restoreFocus) this.trigger()?.element.focus();
    this.closed.emit();
  }

  toggle(): void {
    if (this.isOpen()) this.close();
    else this.open();
  }

  /**
   * Right-aligned under the button; left-aligned when that would cross the left edge of the
   * screen, and above the button when there is no room below.
   */
  private readonly place = (): void => {
    const trigger = this.trigger();
    if (!trigger) return;
    const button = trigger.element.getBoundingClientRect();
    const { width, height } = this.host.getBoundingClientRect();
    const gap = 8;
    let left = button.right - width;
    if (left < gap) left = button.left;
    let top = button.bottom + gap;
    if (top + height > window.innerHeight - gap && button.top - gap - height >= gap) {
      top = button.top - gap - height;
    }
    this.host.style.left = `${Math.round(left)}px`;
    this.host.style.top = `${Math.round(top)}px`;
  };

  private stopFollowing(): void {
    window.removeEventListener('scroll', this.place, true);
    window.removeEventListener('resize', this.place);
  }

  private initialFocus(): HTMLElement {
    return (
      this.host.querySelector<HTMLElement>('[autofocus]') ??
      this.host.querySelector<HTMLElement>(FOCUSABLE) ??
      this.host
    );
  }

  protected onEscape(event: Event): void {
    // An element inside, such as an open list, may already have used the key.
    if (!this.isOpen() || event.defaultPrevented) return;
    event.preventDefault();
    // Handled here: the document listener must not close it a second time.
    event.stopPropagation();
    this.close();
  }

  protected onFocusOut(event: FocusEvent): void {
    const to = event.relatedTarget;
    if (this.isOpen() && to instanceof Node && !this.contains(to)) this.close(false);
  }

  protected onDocumentEscape(event: Event): void {
    if (!this.isOpen() || event.defaultPrevented) return;
    event.preventDefault();
    this.close();
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;
    // The path, not the target: a click may remove its target from the panel before it
    // reaches the document.
    const path = event.composedPath();
    const trigger = this.trigger()?.element;
    if (!path.includes(this.host) && !(trigger && path.includes(trigger))) this.close(false);
  }

  /** Inside the panel or its button. */
  private contains(node: Node | null): boolean {
    return this.host.contains(node) || !!this.trigger()?.element.contains(node);
  }
}

/**
 * Turns any button into the opener of an `speed-popover`: `aria-haspopup`, `aria-expanded` and
 * `aria-controls`, and a click toggles the popover. The button keeps its own look and content.
 */
@Directive({
  selector: 'button[speedPopoverTrigger]',
  host: {
    'aria-haspopup': 'dialog',
    '[id]': 'id',
    '[attr.aria-expanded]': 'popover().isOpen()',
    '[attr.aria-controls]': 'popover().id',
    '(click)': 'onClick()',
  },
})
export class SpeedPopoverTrigger {
  readonly popover = input.required<SpeedPopover>({ alias: 'speedPopoverTrigger' });
  readonly element: HTMLButtonElement = inject(ElementRef).nativeElement;
  readonly id = this.element.id || `speed-popover-trigger-${nextId++}`;

  constructor() {
    // Names the popover as soon as both exist.
    effect(() => this.popover().attach(this));
  }

  protected onClick(): void {
    // Attached again here: the first click may come before the effect has run.
    this.popover().attach(this);
    this.popover().toggle();
  }
}

/**
 * Closes the `speed-popover` it is in and gives focus back to its button, for example a
 * "Cancel" button: `<button speedButton speedPopoverClose>Annuler</button>`. The button's own
 * click handler runs first.
 */
@Directive({
  selector: 'button[speedPopoverClose]',
  host: { '(click)': 'popover.close()' },
})
export class SpeedPopoverClose {
  protected readonly popover = inject(SpeedPopover);
}
