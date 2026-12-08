import { Injectable } from '@angular/core';

/**
 * Internal: the open `speed-dialog` elements, in opening order. While a modal dialog is open the
 * rest of the page is inert, so the toasts follow the topmost one to stay clickable and announced.
 */
@Injectable({ providedIn: 'root' })
export class SpeedModalStack {
  private dialogs: HTMLDialogElement[] = [];
  private readonly listeners = new Set<() => void>();

  /** The dialog opened last and still open, or null. */
  get top(): HTMLDialogElement | null {
    return this.dialogs.at(-1) ?? null;
  }

  add(dialog: HTMLDialogElement): void {
    this.dialogs = [...this.dialogs.filter((d) => d !== dialog), dialog];
    this.notify();
  }

  remove(dialog: HTMLDialogElement): void {
    if (!this.dialogs.includes(dialog)) return;
    this.dialogs = this.dialogs.filter((d) => d !== dialog);
    this.notify();
  }

  /** Calls `listener` after each change, synchronously; returns the unsubscribe function. */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }
}
