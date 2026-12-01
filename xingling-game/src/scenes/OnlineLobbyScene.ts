import Phaser from 'phaser';
import { netClient } from '../net/NetClient';
import { loadSettings } from '../data/SettingsSystem';
import { GamepadInput, type DpadDir } from '../input/GamepadInput';
import { setPvPLaunch } from '../net/pvpSession';

/**
 * OnlineLobbyScene — PvP entry point.
 *
 * 房主 (P1, 主角团): creates a room, gets a room code, waits for opponent.
 * 对手 (P2, 对面): joins by room code, waits for host readiness.
 *
 * Once both sides are ready, the host starts the battle with pvp enabled.
 * Uses rebuild() to regenerate the button list from current state. Room code
 * entry is done via an on-screen keyboard buffer (Phaser has no TextField),
 * with pointer + gamepad support.
 */
export class OnlineLobbyScene extends Phaser.Scene {
  private role: 'host' | 'guest' | null = null;
  private roomCode: string | null = null;
  private side: 'p1' | 'p2' | null = null;
  private opponentReady = false;
  private selfReady = false;

  private gamepad?: GamepadInput;
  private navActions: (() => void)[] = [];
  private navBgs: Phaser.GameObjects.Rectangle[] = [];
  private navColors: number[] = [];
  private focusIndex = 0;

  private statusText?: Phaser.GameObjects.Text;
  private codeLabel?: Phaser.GameObjects.Text;
  private codeDisplay?: Phaser.GameObjects.Text;
  private codeChars: string[] = [];

  // Shared-singleton listeners; cleaned up on shutdown.
  private readonly onJoined = (msg: { room?: string }): void => {
    if (msg.room) this.roomCode = msg.room;
    this.opponentReady = true;
    this.rebuild();
  };
  private readonly onRoom = (msg: { room?: string; side?: 'p1' | 'p2'; reason?: string }): void => {
    if (msg.reason) { this.statusText?.setText(msg.reason); return; }
    if (msg.room) this.roomCode = msg.room;
    if (msg.side) this.side = msg.side;
    this.rebuild();
  };
  private readonly onReady = (): void => {
    this.opponentReady = true;
    this.rebuild();
  };
  private readonly onOpponentLeft = (): void => {
    this.statusText?.setText('对手已离开，请返回标题');
    this.time.delayedCall(1500, () => { netClient.disconnect(); this.scene.start('TitleScreen'); });
  };
  private readonly onError = (msg: { reason?: string }): void => {
    this.statusText?.setText(msg.reason ?? '连接失败');
  };

  constructor() {
    super({ key: 'OnlineLobbyScene' });
  }

  init(): void {
    this.role = null;
    this.roomCode = null;
    this.side = null;
    this.opponentReady = false;
    this.selfReady = false;
    this.navActions = [];
    this.navBgs = [];
    this.navColors = [];
    this.focusIndex = 0;
    this.codeChars = [];
  }

  create(): void {
    const cam = this.cameras.main;
    this.add.rectangle(cam.width / 2, cam.height / 2, cam.width, cam.height, 0x080816);

    this.add.text(cam.width / 2, 60, '联机对战', {
      fontSize: '34px',
      fontFamily: '"Noto Serif SC", serif',
      color: '#e0e7ff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.codeLabel = this.add.text(cam.width / 2, cam.height * 0.18, '', {
      fontSize: '24px', fontFamily: 'Arial', color: '#fde047', fontStyle: 'bold',
    }).setOrigin(0.5);

    this.statusText = this.add.text(cam.width / 2, cam.height * 0.36, '', {
      fontSize: '15px',
      fontFamily: '"Noto Serif SC", serif',
      color: '#fbbf24',
      wordWrap: { width: cam.width - 80, useAdvancedWrap: true },
    }).setOrigin(0.5, 0).setAlign('center');

    this.codeDisplay = this.add.text(cam.width / 2, cam.height * 0.46, '', {
      fontSize: '30px', fontFamily: 'Arial', color: '#e0e7ff', fontStyle: 'bold',
    }).setOrigin(0.5).setStroke('#0a0a1e', 4);

    // Room-code entry: keyboard buffer + on-screen keyboard for gamepad.
    this.setupCodeEntry();

    netClient.on('joined', this.onJoined);
    netClient.on('room', this.onRoom);
    netClient.on('ready', this.onReady);
    netClient.on('opponentLeft', this.onOpponentLeft);
    netClient.on('error', this.onError);

    this.rebuild();

    if (loadSettings().gamepadEnabled) this.setupGamepadNav();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      netClient.off('joined', this.onJoined);
      netClient.off('room', this.onRoom);
      netClient.off('ready', this.onReady);
      netClient.off('opponentLeft', this.onOpponentLeft);
      netClient.off('error', this.onError);
    });
  }

  // ---- room-code entry (pointer + keyboard + gamepad) ----

  private setupCodeEntry(): void {
    const cam = this.cameras.main;
    this.codeChars = [];
    const keys = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'.split('');
    const cols = 6;
    const btnW = 36;
    const btnH = 38;
    const gap = 6;
    const startX = cam.width / 2 - (cols * (btnW + gap) - gap) / 2 + btnW / 2;
    const startY = cam.height * 0.54;
    const keyButtons: Phaser.GameObjects.Rectangle[] = [];
    const keyChars: string[] = [];

    keys.forEach((ch, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = startX + col * (btnW + gap);
      const by = startY + row * (btnH + gap);
      const bg = this.add.rectangle(bx, by, btnW, btnH, 0x1e293b, 0.95)
        .setStrokeStyle(1, 0x475569).setInteractive({ useHandCursor: true });
      const label = this.add.text(bx, by, ch, {
        fontSize: '15px', fontFamily: 'Arial', color: '#e2e8f0', fontStyle: 'bold',
      }).setOrigin(0.5);
      bg.on('pointerdown', () => this.pushChar(ch));
      keyButtons.push(bg);
      keyChars.push(ch);
    });

    // Backspace key
    const bkX = startX + (cols * (btnW + gap)) / 2 - btnW / 2;
    const bkY = startY + 4 * (btnH + gap);
    const bkBg = this.add.rectangle(bkX, bkY, btnW * 2 + gap, btnH, 0x7f1d1d, 0.95)
      .setStrokeStyle(1, 0xf87171).setInteractive({ useHandCursor: true });
    const bkLabel = this.add.text(bkX, bkY, '⌫ 删除', {
      fontSize: '13px', fontFamily: '"Noto Serif SC", serif', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5);
    bkBg.on('pointerdown', () => this.popChar());
    keyButtons.push(bkBg);
    keyChars.push('⌫ 删除');

    this.input.keyboard?.on('keydown-BACKSPACE', () => this.popChar());
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const ch = event.key.toUpperCase();
      if (keys.includes(ch)) this.pushChar(ch);
    });

    this.updateCodeDisplay();
    this.keyButtons = keyButtons;
    this.keyChars = keyChars;
  }

  private keyButtons: Phaser.GameObjects.Rectangle[] = [];
  private keyChars: string[] = [];

  private pushChar(ch: string): void {
    if (this.codeChars.length < 5) {
      this.codeChars.push(ch);
      this.updateCodeDisplay();
    }
  }

  private popChar(): void {
    this.codeChars.pop();
    this.updateCodeDisplay();
  }

  private get codeString(): string {
    return this.codeChars.join('');
  }

  private updateCodeDisplay(): void {
    this.codeDisplay?.setText(this.codeChars.map(() => '_').join(' '));
  }

  // ---- rebuild button list from current state ----

  private rebuild(): void {
    this.navActions = [];
    this.navBgs.forEach((b) => b.destroy());
    this.navBgs = [];
    this.navColors = [];
    this.focusIndex = 0;

    const cam = this.cameras.main;
    const cx = cam.width / 2;

    if (this.roomCode) {
      this.codeLabel?.setText(`房间号：${this.roomCode}`);
    } else {
      this.codeLabel?.setText('输入房间号后加入，或创建房间做房主');
    }

    if (this.selfReady && this.opponentReady && this.side) {
      this.statusText?.setText('双方就绪 — 点击「开始对战」进入战斗');
    } else if (this.roomCode) {
      this.statusText?.setText(
        this.role === 'host'
          ? '等待对手加入房间…（对手就绪后准备）'
          : `已加入房间 ${this.roomCode}，点击「准备」`,
      );
    } else {
      this.statusText?.setText('创建房间做房主，或输入房间号加入对战');
    }

    const yAction = cam.height * 0.72;
    const yBack = cam.height * 0.82;

    if (this.roomCode) {
      if (this.selfReady && this.opponentReady && this.side) {
        this.addButton(cx, yAction, '开始对战', 0x059669, () => {
          setPvPLaunch(this.side === 'p2' ? 'p2' : 'p1');
          this.scene.start('BattleScene');
        }, 220, 46);
      } else {
        this.addButton(cx, yAction, '准备', 0x78350f, () => {
          this.selfReady = true;
          netClient.sendReady();
          this.rebuild();
        }, 220, 46);
      }
      this.addButton(cx, yBack, '返回标题', 0x7f1d1d, () => {
        netClient.disconnect();
        this.scene.start('TitleScreen');
      }, 220, 44);
    } else {
      this.addButton(cx, yAction - 58, '创建房间', 0x4338ca, () => {
        this.role = 'host';
        this.selfReady = false;
        netClient.connect();
        netClient.createRoom();
      }, 220, 46);
      this.addButton(cx, yAction, '加入房间', 0x1e3a5f, () => {
        this.role = 'guest';
        const code = this.codeString;
        if (code.length === 0) { this.statusText?.setText('请输入房间号'); return; }
        this.selfReady = false;
        netClient.connect();
        netClient.joinRoom(code);
      }, 220, 46);
      this.addButton(cx, yBack, '返回标题', 0x7f1d1d, () => {
        netClient.disconnect();
        this.scene.start('TitleScreen');
      }, 220, 44);
    }

    this.applyNavFocus();
  }

  private addButton(x: number, y: number, label: string, color: number, action: () => void, width: number, height: number): void {
    const bg = this.add.rectangle(x, y, width, height, color)
      .setStrokeStyle(2, 0x818cf8)
      .setInteractive({ useHandCursor: true });
    this.navBgs.push(bg);
    this.navColors.push(color);
    this.navActions.push(action);
    const text = this.add.text(x, y, label, {
      fontSize: '17px', fontFamily: '"Noto Serif SC", serif',
      color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5);
    text.setInteractive({ useHandCursor: true });
    bg.on('pointerdown', action);
    text.on('pointerdown', action);
  }

  private setupGamepadNav(): void {
    if (this.gamepad) return;
    this.gamepad = new GamepadInput(this);
    this.gamepad.onDirection((dir: DpadDir) => {
      // If no room yet, d-pad navigates the room-code keyboard instead.
      if (!this.roomCode && this.keyButtons.length > 0) {
        this.navKeyFocus(dir);
        return;
      }
      if (this.navActions.length === 0) return;
      let next = this.focusIndex;
      if (dir === 'up' || dir === 'left') next = (this.focusIndex - 1 + this.navActions.length) % this.navActions.length;
      else if (dir === 'down' || dir === 'right') next = (this.focusIndex + 1) % this.navActions.length;
      this.focusIndex = next;
      this.applyNavFocus();
    });
    this.gamepad.onConfirm(() => {
      if (!this.roomCode && this.keyFocusIndex >= 0 && this.keyButtons[this.keyFocusIndex]) {
        const bg = this.keyButtons[this.keyFocusIndex];
        const ch = this.readKeyChar(bg);
        if (ch === '⌫ 删除') this.popChar();
        else this.pushChar(ch);
        return;
      }
      this.navActions[this.focusIndex]?.();
    });
    this.gamepad.onCancel(() => {
      netClient.disconnect();
      this.scene.start('TitleScreen');
    });
    this.keyFocusIndex = 0;
  }

  private keyFocusIndex = 0;

  private navKeyFocus(dir: DpadDir): void {
    const n = this.keyButtons.length;
    if (n === 0) return;
    let next = this.keyFocusIndex;
    if (dir === 'up' || dir === 'left') next = (this.keyFocusIndex - 1 + n) % n;
    else next = (this.keyFocusIndex + 1) % n;
    this.keyFocusIndex = next;
    this.applyKeyFocus();
  }

  private applyKeyFocus(): void {
    this.keyButtons.forEach((bg, i) => {
      bg.setFillStyle(i === this.keyFocusIndex ? 0x4338ca : 0x1e293b, 0.95);
      bg.setStrokeStyle(1, i === this.keyFocusIndex ? 0xfde047 : 0x475569);
    });
  }

  private readKeyChar(bg: Phaser.GameObjects.Rectangle): string {
    const index = this.keyButtons.indexOf(bg);
    return index >= 0 ? this.keyChars[index] : '';
  }

  private applyNavFocus(): void {
    this.navBgs.forEach((bg, index) => {
      bg.setFillStyle(index === this.focusIndex ? 0x6366f1 : this.navColors[index]);
    });
  }
}
