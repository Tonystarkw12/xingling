/**
 * Holds the PvP session configuration between the lobby and the battle scene.
 *
 * The lobby sets the side before launching 'BattleScene'; the battle scene
 * reads and clears it on startup. Avoids threading config through Phaser's
 * scene.start().
 */
export interface PvPLaunch {
  pvp: true;
  side: 'p1' | 'p2';
}

let launch: PvPLaunch | null = null;

export function setPvPLaunch(side: 'p1' | 'p2'): void {
  launch = { pvp: true, side };
}

export function consumePvPLaunch(): PvPLaunch | null {
  const l = launch;
  launch = null;
  return l;
}
