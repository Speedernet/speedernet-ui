import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  EnvironmentInjector,
  Injectable,
  InjectionToken,
  type Provider,
  ViewEncapsulation,
  createComponent,
  inject,
  signal,
} from '@angular/core';
import { LucideDynamicIcon, LucideX } from '@lucide/angular';
import { SpeedBadge } from '../badge/badge';
import { SpeedModalStack } from '../dialog/modal-stack';
import { messageAppearance, type SpeedMessageType } from '../message/message-appearance';

/** How a toast ended: its action was used, or it was closed or timed out. */
export type SpeedToastResult = 'action' | 'dismissed';

export interface SpeedToastOptions {
  /** Type shown by the badge word, as in `speed-message`; defaults to "success". */
  type?: SpeedMessageType;
  /** Label of an optional action button, for example "Undo". */
  action?: string;
  /** Display time in milliseconds; defaults to 5 s, or 10 s with an action. */
  duration?: number;
}

/** Application-wide toast settings, given with `provideSpeedToasts`. */
export interface SpeedToastConfig {
  /** From tablet, toasts take the whole width of the screen, minus its side margins. */
  fullWidth?: boolean;
}

export const SPEED_TOAST_CONFIG = new InjectionToken<SpeedToastConfig>('SPEED_TOAST_CONFIG', {
  providedIn: 'root',
  factory: () => ({}),
});

/** Sets the toasts of the whole application: `provideSpeedToasts({ fullWidth: true })`. */
export function provideSpeedToasts(config: SpeedToastConfig): Provider {
  return { provide: SPEED_TOAST_CONFIG, useValue: config };
}

export interface SpeedToastRef {
  /** Resolves once, when the toast goes away. */
  readonly result: Promise<SpeedToastResult>;
  /** Removes the toast now. */
  dismiss(): void;
}

interface Toast {
  id: number;
  message: string;
  appearance: ReturnType<typeof messageAppearance>;
  action: string | null;
  remaining: number;
  startedAt: number;
  timer: ReturnType<typeof setTimeout> | null;
  resolve: (result: SpeedToastResult) => void;
}

const DEFAULT_DURATION = 5000;
const ACTION_DURATION = 10000;
const MAX_TOASTS = 3;

let nextId = 0;

/**
 * Stack of toasts at the bottom of the page, created by `SpeedToastService`. Messages are announced
 * through a polite live region; focus never moves to a toast. Timers stop while the pointer is
 * over the stack or focus is inside it. Escape closes the focused toast and focus goes back to
 * where it came from.
 *
 * While toasts are shown, the stack is a popover in the top layer, shown again for each new toast
 * so that it covers modal dialogs, menus and popovers opened before. While a `speed-dialog` is
 * open the rest of the page is inert (no clicks, nothing announced), so the stack moves inside the
 * topmost open dialog and comes back to the body when it closes.
 */
@Component({
  selector: 'speed-toaster',
  imports: [LucideDynamicIcon, SpeedBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="speed-toast-announcer" role="status">
      @for (toast of announced(); track toast.id) {
        <span>{{ toast.appearance.label }} : {{ toast.message }}</span>
      }
    </div>
    <div
      class="speed-toast-stack"
      (mouseenter)="setHovered(true)"
      (mouseleave)="setHovered(false)"
      (focusin)="onFocusIn($event)"
      (focusout)="onFocusOut($event)"
    >
      @for (toast of toasts(); track toast.id) {
        <div
          class="speed-toast"
          [attr.data-toast]="toast.id"
          (keydown.escape)="onEscape($event, toast)"
          (animationend)="settle($event)"
        >
          <speed-badge [tone]="toast.appearance.tone" [icon]="toast.appearance.icon">{{
            toast.appearance.label
          }}</speed-badge>
          <p class="speed-toast-message">{{ toast.message }}</p>
          <div class="speed-toast-buttons">
            @if (toast.action) {
              <button type="button" class="speed-toast-action" (click)="end(toast, 'action')">
                {{ toast.action }}
              </button>
            }
            <button
              type="button"
              class="speed-toast-close"
              [attr.aria-label]="closeLabel"
              (click)="close(toast)"
            >
              <svg [lucideIcon]="closeIcon" [size]="18" aria-hidden="true"></svg>
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styleUrl: './toast.scss',
  host: {
    class: 'speed-toaster',
    '[class.speed-toaster-full-width]': 'fullWidth',
    '[attr.popover]': "popover ? 'manual' : null",
  },
})
export class SpeedToaster {
  protected readonly closeIcon = LucideX.icon;
  protected readonly closeLabel = 'Fermer la notification';
  protected readonly toasts = signal<Toast[]>([]);
  // Only the latest message, in a new element each time so that a repeated message is announced.
  protected readonly announced = signal<Toast[]>([]);
  protected readonly fullWidth = !!inject(SPEED_TOAST_CONFIG).fullWidth;

  // Without the Popover API (old browsers), the stack stays a fixed element under modal dialogs.
  protected readonly popover =
    typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly modals = inject(SpeedModalStack);
  // Whether the stack is shown as a popover; moving the element in the page hides it.
  private shown = false;
  private hovered = false;
  private focused = false;
  private returnFocus: HTMLElement | null = null;

  constructor() {
    const unsubscribe = this.modals.subscribe(() => this.place());
    inject(DestroyRef).onDestroy(unsubscribe);
  }

  /**
   * Puts the stack where it can be used: in the topmost open `speed-dialog`, else in the body; in
   * the top layer while it has toasts, out of it otherwise. The live region moves with it, so it is
   * already in place when a message comes. With `raise`, the stack is shown again to go above
   * whatever entered the top layer since, unless focus is in it (hiding it would lose focus).
   */
  place(raise = false): void {
    const parent = this.modals.top ?? this.document.body;
    if (this.host.parentElement !== parent) {
      parent.appendChild(this.host);
      this.shown = false;
    }
    if (!this.popover) return;
    const wanted = this.toasts().length > 0;
    if (this.shown && (!wanted || (raise && !this.focused))) {
      this.host.hidePopover();
      this.shown = false;
    }
    if (wanted && !this.shown) {
      this.host.showPopover();
      this.shown = true;
    }
  }

  show(message: string, options: SpeedToastOptions = {}): SpeedToastRef {
    let resolve!: (result: SpeedToastResult) => void;
    const result = new Promise<SpeedToastResult>((r) => (resolve = r));
    const toast: Toast = {
      id: nextId++,
      message,
      appearance: messageAppearance(options.type ?? 'success'),
      action: options.action ?? null,
      remaining: options.duration ?? (options.action ? ACTION_DURATION : DEFAULT_DURATION),
      startedAt: 0,
      timer: null,
      resolve,
    };
    const current = this.toasts();
    for (const old of current.slice(0, Math.max(0, current.length - MAX_TOASTS + 1))) {
      this.end(old, 'dismissed');
    }
    this.toasts.update((list) => [...list, toast]);
    this.announced.set([toast]);
    this.place(true);
    if (!this.paused) this.start(toast);
    return { result, dismiss: () => this.end(toast, 'dismissed') };
  }

  protected close(toast: Toast): void {
    this.end(toast, 'dismissed');
  }

  /** Escape closes the toast only, not the dialog that holds the stack. */
  protected onEscape(event: Event, toast: Toast): void {
    event.preventDefault();
    event.stopPropagation();
    this.close(toast);
  }

  /** Once in, a toast keeps still when the stack is shown again or moved. */
  protected settle(event: AnimationEvent): void {
    if (event.target === event.currentTarget) {
      (event.target as HTMLElement).classList.add('speed-toast-entered');
    }
  }

  protected end(toast: Toast, result: SpeedToastResult): void {
    if (!this.toasts().includes(toast)) return;
    this.stop(toast);
    const element = this.host.querySelector(`[data-toast="${toast.id}"]`);
    const hadFocus = !!element?.contains(document.activeElement);
    this.toasts.update((list) => list.filter((t) => t !== toast));
    if (hadFocus) {
      // The element is about to disappear: give focus back to where it came from.
      const target = this.returnFocus;
      this.returnFocus = null;
      this.focused = false;
      if (target?.isConnected) target.focus();
    }
    if (this.toasts().length === 0) {
      this.hovered = false;
      this.place();
    }
    toast.resolve(result);
    if (!this.paused) this.toasts().forEach((t) => this.start(t));
  }

  protected setHovered(hovered: boolean): void {
    this.hovered = hovered;
    this.update();
  }

  protected onFocusIn(event: FocusEvent): void {
    const from = event.relatedTarget;
    if (!this.focused && from instanceof HTMLElement && !this.host.contains(from)) {
      this.returnFocus = from;
    }
    this.focused = true;
    this.update();
  }

  protected onFocusOut(event: FocusEvent): void {
    const to = event.relatedTarget;
    if (to instanceof Node && this.host.contains(to)) return;
    this.focused = false;
    this.returnFocus = null;
    this.update();
  }

  private get paused(): boolean {
    return this.hovered || this.focused;
  }

  private update(): void {
    for (const toast of this.toasts()) {
      if (this.paused) this.stop(toast);
      else this.start(toast);
    }
  }

  private start(toast: Toast): void {
    if (toast.timer !== null) return;
    toast.startedAt = Date.now();
    toast.timer = setTimeout(() => this.end(toast, 'dismissed'), toast.remaining);
  }

  private stop(toast: Toast): void {
    if (toast.timer === null) return;
    clearTimeout(toast.timer);
    toast.timer = null;
    toast.remaining = Math.max(0, toast.remaining - (Date.now() - toast.startedAt));
  }
}

/**
 * Shows short-lived notifications ("Booking deleted") with an optional action ("Undo").
 * Inject it early (in the constructor of the component that will use it): the live region is
 * added to the page then, so that screen readers are ready to announce the first message.
 */
@Injectable({ providedIn: 'root' })
export class SpeedToastService {
  private readonly toaster: ComponentRef<SpeedToaster>;

  constructor() {
    const appRef = inject(ApplicationRef);
    this.toaster = createComponent(SpeedToaster, {
      environmentInjector: inject(EnvironmentInjector),
    });
    appRef.attachView(this.toaster.hostView);
    // In the body, or in the dialog open at that moment.
    this.toaster.instance.place();
    inject(DestroyRef).onDestroy(() => this.toaster.destroy());
  }

  /** Shows a toast; `result` tells whether its action was used. */
  show(message: string, options?: SpeedToastOptions): SpeedToastRef {
    const ref = this.toaster.instance.show(message, options);
    this.toaster.changeDetectorRef.detectChanges();
    return ref;
  }
}
