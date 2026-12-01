import Phaser from 'phaser';
import { GamepadInput, type DpadDir } from '../input/GamepadInput';

export interface PvPSkillOption {
  id: string;
  label: string;
}

export interface PvPTargetOption {
  id: string;
  label: string;
}

interface RowButton {
  bg: Phaser.GameObjects.Rectangle;
  row: 'skill' | 'target';
  index: number;
}

/**
 * PvPEnemyPanel — P2 control surface for choosing one enemy's action during
 * the PvP enemy phase.
 *
 * Two option rows (skill / target) plus a send button. Gamepad: up/down cycles
 * within the focused row, left/right moves focus between rows, A selects an
 * option (or sends when the send button is focused). Mouse hover/click also
 * works. Emits 'sent' with the chosen {skillId, targetId}.
 */
export class PvPEnemyPanel extends Phaser.GameObjects.Container {
  private skillOptions: PvPSkillOption[] = [];
  private targetOptions: PvPTargetOption[] = [];
  private skillButtons: RowButton[] = [];
  private targetButtons: RowButton[] = [];

  private sendBg!: Phaser.GameObjects.Rectangle;
  private sendLabel!: Phaser.GameObjects.Text;

  private focus: 'skill' | 'target' | 'send' = 'skill';
  private skillIndex = 0;
  private targetIndex = 0;
  private gamepad?: GamepadInput;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);
    this.setDepth(2000);
    this.setVisible(false);
  }

  show(
    enemyLabel: string,
    skillOptions: PvPSkillOption[],
    targetOptions: PvPTargetOption[],
  ): void {
    this.skillOptions = skillOptions;
    this.targetOptions = targetOptions;
    this.skillIndex = 0;
    this.targetIndex = 0;
    this.focus = 'skill';
    this.setVisible(true);
    this.setAlpha(0);

    this.clearContent();

    // Header
    const header = this.scene.add.text(0, -80, enemyLabel, {
      fontSize: '18px', fontFamily: '"Noto Serif SC", serif',
      color: '#fde047', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.add(header);

    // Skill row
    const skillRowLabel = this.scene.add.text(-130, -40, '技能', {
      fontSize: '14px', fontFamily: '"Noto Serif SC", serif', color: '#94a3b8', fontStyle: 'bold',
    }).setOrigin(1, 0.5);
    this.add(skillRowLabel);
    this.skillButtons = this.createButtons(-40, skillOptions, 'skill');
    this.skillButtons.forEach((rb) => this.add(rb.bg));

    // Target row
    const targetRowLabel = this.scene.add.text(-130, 20, '目标', {
      fontSize: '14px', fontFamily: '"Noto Serif SC", serif', color: '#94a3b8', fontStyle: 'bold',
    }).setOrigin(1, 0.5);
    this.add(targetRowLabel);
    this.targetButtons = this.createButtons(20, targetOptions, 'target');
    this.targetButtons.forEach((rb) => this.add(rb.bg));

    // Send button
    const sendW = 160;
    const sendH = 40;
    this.sendBg = this.scene.add.rectangle(0, 70, sendW, sendH, 0x059669)
      .setStrokeStyle(2, 0x818cf8).setInteractive({ useHandCursor: true });
    this.add(this.sendBg);
    this.sendLabel = this.scene.add.text(0, 70, '发送行动', {
      fontSize: '15px', fontFamily: '"Noto Serif SC", serif',
      color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.add(this.sendLabel);
    this.sendBg.on('pointerdown', () => this.emit('sent', this.getSelection()));

    this.scene.tweens.add({ targets: this, alpha: 1, duration: 200 });
    this.applyFocus();
    this.setupGamepad();
  }

  hide(): void {
    this.gamepad?.clear();
    this.gamepad = undefined;
    this.clearContent();
    this.setVisible(false);
  }

  getSelection(): { skillId: string; targetId: string } {
    return {
      skillId: this.skillOptions[this.skillIndex]?.id ?? '',
      targetId: this.targetOptions[this.targetIndex]?.id ?? '',
    };
  }

  private clearContent(): void {
    if (this.skillButtons.length) { this.skillButtons.forEach((rb) => rb.bg.destroy()); this.skillButtons = []; }
    if (this.targetButtons.length) { this.targetButtons.forEach((rb) => rb.bg.destroy()); this.targetButtons = []; }
    if (this.sendBg) { this.sendBg.destroy(); }
    if (this.sendLabel) { this.sendLabel.destroy(); }
  }

  private createButtons(
    y: number,
    options: PvPSkillOption[] | PvPTargetOption[],
    row: 'skill' | 'target',
  ): RowButton[] {
    const btns: RowButton[] = [];
    const btnW = 110;
    const btnH = 34;
    const gap = 8;
    const startX = -((options.length * (btnW + gap) - gap) / 2) + btnW / 2;
    options.forEach((opt, i) => {
      const bx = startX + i * (btnW + gap);
      const bg = this.scene.add.rectangle(bx, y, btnW, btnH, 0x1e293b, 0.95)
        .setStrokeStyle(2, 0x475569).setInteractive({ useHandCursor: true });
      const label = this.scene.add.text(bx, y, opt.label, {
        fontSize: '13px', fontFamily: '"Noto Serif SC", serif',
        color: '#e2e8f0', fontStyle: 'bold',
      }).setOrigin(0.5);
      bg.on('pointerdown', () => {
        if (row === 'skill') { this.skillIndex = i; this.focus = 'skill'; }
        else { this.targetIndex = i; this.focus = 'target'; }
        this.applyFocus();
      });
      this.add(bg);
      this.add(label);
      btns.push({ bg, row, index: i });
    });
    return btns;
  }

  private setupGamepad(): void {
    if (this.gamepad) return;
    this.gamepad = new GamepadInput(this.scene);
    this.gamepad.onDirection((dir: DpadDir) => this.handleDirection(dir));
    this.gamepad.onConfirm(() => this.handleConfirm());
    this.gamepad.onCancel(() => this.emit('cancel'));
  }

  private handleDirection(dir: DpadDir): void {
    if (this.focus === 'skill') {
      const n = this.skillOptions.length;
      if (dir === 'up' || dir === 'left') this.skillIndex = (this.skillIndex - 1 + n) % n;
      else if (dir === 'down' || dir === 'right') this.skillIndex = (this.skillIndex + 1) % n;
    } else if (this.focus === 'target') {
      const n = this.targetOptions.length;
      if (dir === 'up' || dir === 'left') this.targetIndex = (this.targetIndex - 1 + n) % n;
      else if (dir === 'down' || dir === 'right') this.targetIndex = (this.targetIndex + 1) % n;
    } else {
      // send focus
      if (dir === 'up') this.focus = 'target';
      else if (dir === 'down') this.focus = 'skill';
    }
    // Left/right on skill/target rows switch focus
    if (dir === 'left' || dir === 'right') {
      if (this.focus === 'skill') this.focus = 'target';
      else if (this.focus === 'target') this.focus = 'send';
      else if (this.focus === 'send') this.focus = 'target';
    }
    this.applyFocus();
  }

  private handleConfirm(): void {
    if (this.focus === 'send') {
      this.emit('sent', this.getSelection());
    } else if (this.focus === 'skill') {
      this.focus = 'target';
      this.applyFocus();
    } else {
      this.focus = 'send';
      this.applyFocus();
    }
  }

  private applyFocus(): void {
    this.skillButtons.forEach((rb) => {
      const focused = this.focus === 'skill' && rb.index === this.skillIndex;
      rb.bg.setFillStyle(focused ? 0x4338ca : 0x1e293b, 0.95);
      rb.bg.setStrokeStyle(2, focused ? 0xfde047 : 0x475569);
    });
    this.targetButtons.forEach((rb) => {
      const focused = this.focus === 'target' && rb.index === this.targetIndex;
      rb.bg.setFillStyle(focused ? 0x4338ca : 0x1e293b, 0.95);
      rb.bg.setStrokeStyle(2, focused ? 0xfde047 : 0x475569);
    });
    if (this.sendBg) {
      const focused = this.focus === 'send';
      this.sendBg.setFillStyle(focused ? 0x6366f1 : 0x059669);
      this.sendBg.setStrokeStyle(2, focused ? 0xfde047 : 0x818cf8);
    }
  }
}
