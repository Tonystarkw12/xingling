import Phaser from 'phaser';

// Standard gamepad button indices (SDL2 mapping, used by Phaser's GamepadManager)
const BTN = {
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  LB: 4,
  RB: 5,
  BACK: 8,
  START: 9,
  DPAD_UP: 12,
  DPAD_DOWN: 13,
  DPAD_LEFT: 14,
  DPAD_RIGHT: 15,
} as const;

export type DpadDir = 'up' | 'down' | 'left' | 'right';

type ConfirmCb = () => void;
type CancelCb = () => void;
type ActionCb = () => void;
type DirectionCb = (dir: DpadDir) => void;

/**
 * GamepadInput — thin wrapper over Phaser's GamepadManager.
 *
 * Tracks the first connected pad and translates its button presses into
 * semantic actions (confirm/cancel/action/back/direction). Scenes subscribe
 * via the `on*` helpers and call the *existing* action functions, so
 * mouse/keyboard and gamepad share one logic path.
 *
 * Direction comes from the D-pad buttons. Face buttons A/B/X/Y, Back and
 * Start are exposed directly.
 */
export class GamepadInput {
  private scene: Phaser.Scene;

  private confirmCbs = new Set<ConfirmCb>();
  private cancelCbs = new Set<CancelCb>();
  private actionCbs = new Set<ActionCb>();
  private directionCbs = new Set<DirectionCb>();

  private readonly onDown = (pad: Phaser.Input.Gamepad.Gamepad, button: Phaser.Input.Gamepad.Button): void => {
    this.dispatch(button);
  };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const gm = scene.input.gamepad;
    gm?.on(Phaser.Input.Gamepad.Events.GAMEPAD_BUTTON_DOWN, this.onDown);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gm?.off(Phaser.Input.Gamepad.Events.GAMEPAD_BUTTON_DOWN, this.onDown);
    });
  }

  /** True when at least one pad is connected. */
  get hasPad(): boolean {
    return (this.scene.input.gamepad?.gamepads?.length ?? 0) > 0;
  }

  private dispatch(button: Phaser.Input.Gamepad.Button): void {
    switch (button.index) {
      case BTN.A: this.confirmCbs.forEach((cb) => cb()); break;
      case BTN.B: this.cancelCbs.forEach((cb) => cb()); break;
      case BTN.X: this.actionCbs.forEach((cb) => cb()); break;
      case BTN.BACK: this.cancelCbs.forEach((cb) => cb()); break;
      case BTN.START: this.actionCbs.forEach((cb) => cb()); break;
      case BTN.DPAD_UP: this.directionCbs.forEach((cb) => cb('up')); break;
      case BTN.DPAD_DOWN: this.directionCbs.forEach((cb) => cb('down')); break;
      case BTN.DPAD_LEFT: this.directionCbs.forEach((cb) => cb('left')); break;
      case BTN.DPAD_RIGHT: this.directionCbs.forEach((cb) => cb('right')); break;
      default: break;
    }
  }

  // ---- subscription helpers ----
  onConfirm(cb: ConfirmCb): void { this.confirmCbs.add(cb); }
  onCancel(cb: CancelCb): void { this.cancelCbs.add(cb); }
  onAction(cb: ActionCb): void { this.actionCbs.add(cb); }
  onDirection(cb: DirectionCb): void { this.directionCbs.add(cb); }

  clear(): void {
    this.confirmCbs.clear();
    this.cancelCbs.clear();
    this.actionCbs.clear();
    this.directionCbs.clear();
  }
}
