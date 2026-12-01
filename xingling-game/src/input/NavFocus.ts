import Phaser from 'phaser';
import type { DpadDir } from './GamepadInput';

export interface NavItem {
  /** Callback fired when this item is confirmed (A button / Enter). */
  onConfirm: () => void;
  /** Optional callback fired when focus moves onto this item. */
  onFocus?: () => void;
}

/**
 * NavFocus — generic "d-pad moves focus, A confirms" manager.
 *
 * Holds an ordered list of focusable items and a current index. Moves cycle
 * within the list. Callers pass the list (and optionally a highlight callback
 * via `onFocus`) so gamepad navigation reuses the same semantics as mouse
 * hover/click without duplicating per-element logic.
 */
export class NavFocus {
  private items: NavItem[] = [];
  private index = 0;

  setItems(items: NavItem[], startIndex = 0): void {
    this.items = items;
    this.index = Math.max(0, Math.min(startIndex, Math.max(0, items.length - 1)));
    items[this.index]?.onFocus?.();
  }

  get count(): number { return this.items.length; }
  get current(): number { return this.index; }

  /** Move focus by a direction; wraps around. Returns true if index changed. */
  move(dir: DpadDir): boolean {
    const n = this.items.length;
    if (n === 0) return false;
    let next = this.index;
    if (dir === 'up' || dir === 'left') next = (this.index - 1 + n) % n;
    else if (dir === 'down' || dir === 'right') next = (this.index + 1) % n;
    if (next === this.index) return false;
    this.index = next;
    this.items[this.index].onFocus?.();
    return true;
  }

  confirm(): void {
    this.items[this.index]?.onConfirm();
  }
}
