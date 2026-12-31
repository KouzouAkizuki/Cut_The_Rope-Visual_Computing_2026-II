// Dispatcher de entrada: enrutado de clics y teclas por estado.
import { describe, it, expect, vi, beforeAll } from 'vitest';

let dispatchClick;
let dispatchKey;
let STATE;

beforeAll(async () => {

  vi.stubGlobal('window', { addEventListener () {} });
  ({ dispatchClick, dispatchKey } = await import('../../src/core/state-input.js'));
  ({ STATE } = await import('../../src/data/config.js'));
});

function botones (nombres) {
  const out = {};
  for (const n of nombres) out[n] = { contains: () => false };
  return out;
}

function juego (state, extra = {}) {
  const g = {
    state,
    levels: [{}, {}, {}],
    progress: { isUnlocked: () => false },
    camera: { blocksInput: false, hurry: vi.fn(), toWorld: (p) => ({ ...p }) },
    candyBubble: () => null,
    pauseButton: { contains: () => false },
    restartButton: { contains: () => false },
    pauseMenu: { buttons: botones(['resume', 'restart', 'skip', 'menu']), soundToggle: { contains: () => false } },
    winPanel: { visible: false, buttons: botones(['replay', 'menu', 'next']) },
    title: { buttons: botones(['play', 'credits']), soundToggle: { contains: () => false } },
    credits: { backButton: { contains: () => false } },
    menu: { backButton: { contains: () => false }, levelAt: () => -1 },
    menuSoundToggle: { contains: () => false },
    ropes: [],
    candy: { broken: false },
    togglePause: vi.fn(),
    restart: vi.fn(),
    toggleMute: vi.fn(),
    tapThen: vi.fn((fn) => fn()),
    showMenu: vi.fn(),
    showTitle: vi.fn(),
    showCredits: vi.fn(),
    skipLevel: vi.fn(),
    nextLevel: vi.fn(),
    popBubble: vi.fn(),
    startLevel: vi.fn(),
    ...extra,
  };
  return g;
}

describe('dispatchKey', () => {
  it('PLAYING: "p" y "escape" pausan; "r" reinicia', () => {
    const g = juego(STATE.PLAYING);
    dispatchKey(g, 'p');
    expect(g.togglePause).toHaveBeenCalledTimes(1);
    dispatchKey(g, 'escape');
    expect(g.togglePause).toHaveBeenCalledTimes(2);
    dispatchKey(g, 'r');
    expect(g.restart).toHaveBeenCalledTimes(1);
  });

  it('PAUSED/WIN/LOSE: misma lógica de teclas', () => {
    for (const state of [STATE.PAUSED, STATE.WIN, STATE.LOSE]) {
      const g = juego(state);
      dispatchKey(g, 'p');
      expect(g.togglePause, `estado ${state}`).toHaveBeenCalledTimes(1);
      dispatchKey(g, 'r');
      expect(g.restart, `estado ${state}`).toHaveBeenCalledTimes(1);
    }
  });

  it('TITLE: enter avanza al menú; CREDITS/MENU: escape vuelve al título', () => {
    const g1 = juego(STATE.TITLE);
    dispatchKey(g1, 'enter');
    expect(g1.tapThen).toHaveBeenCalledTimes(1);
    expect(g1.showMenu).toHaveBeenCalledTimes(1);

    const g2 = juego(STATE.CREDITS);
    dispatchKey(g2, 'escape');
    expect(g2.showTitle).toHaveBeenCalledTimes(1);

    const g3 = juego(STATE.MENU);
    dispatchKey(g3, 'escape');
    expect(g3.showTitle).toHaveBeenCalledTimes(1);
  });

  it('tecla desconocida: no lanza', () => {
    const g = juego(STATE.PLAYING);
    expect(() => dispatchKey(g, 'z')).not.toThrow();
  });
});

describe('dispatchClick en PLAYING', () => {
  it('clic en pauseButton: togglePause', () => {
    const g = juego(STATE.PLAYING);
    g.pauseButton.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.togglePause).toHaveBeenCalledTimes(1);
    expect(g.restart).not.toHaveBeenCalled();
  });

  it('clic en restartButton: restart (y sonido tap)', () => {
    const g = juego(STATE.PLAYING);
    g.restartButton.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.restart).toHaveBeenCalledTimes(1);
  });

  it('durante paneo (blocksInput): el clic llama hurry y no corta cuerdas ni estalla burbujas', () => {
    const g = juego(STATE.PLAYING);
    g.camera.blocksInput = true;
    g.candyBubble = () => ({ contains: () => true });
    g.popBubble = vi.fn();
    dispatchClick(g, 100, 100);
    expect(g.camera.hurry).toHaveBeenCalledTimes(1);
    expect(g.popBubble).not.toHaveBeenCalled();
    expect(g.restart).not.toHaveBeenCalled();
  });

  it('clic fuera de botones y burbuja: no hace nada', () => {
    const g = juego(STATE.PLAYING);
    dispatchClick(g, 500, 500);
    expect(g.togglePause).not.toHaveBeenCalled();
    expect(g.restart).not.toHaveBeenCalled();
    expect(g.camera.hurry).not.toHaveBeenCalled();
  });
});

describe('dispatchClick en PAUSED', () => {
  it('resume: togglePause', () => {
    const g = juego(STATE.PAUSED);
    g.pauseMenu.buttons.resume.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.togglePause).toHaveBeenCalledTimes(1);
  });

  it('soundToggle: toggleMute', () => {
    const g = juego(STATE.PAUSED);
    g.pauseMenu.soundToggle.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.toggleMute).toHaveBeenCalledTimes(1);
  });

  it('restart: tapThen(restart)', () => {
    const g = juego(STATE.PAUSED);
    g.pauseMenu.buttons.restart.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.tapThen).toHaveBeenCalledTimes(1);
    expect(g.restart).toHaveBeenCalledTimes(1);
  });

  it('skip: tapThen(skipLevel)', () => {
    const g = juego(STATE.PAUSED);
    g.pauseMenu.buttons.skip.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.tapThen).toHaveBeenCalledTimes(1);
    expect(g.skipLevel).toHaveBeenCalledTimes(1);
  });

  it('menu: tapThen(showMenu)', () => {
    const g = juego(STATE.PAUSED);
    g.pauseMenu.buttons.menu.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.tapThen).toHaveBeenCalledTimes(1);
    expect(g.showMenu).toHaveBeenCalledTimes(1);
  });
});

describe('dispatchClick en WIN', () => {
  it('con winPanel oculto: ningún botón responde', () => {
    const g = juego(STATE.WIN);
    g.winPanel.visible = false;
    g.winPanel.buttons.replay.contains = () => true;
    g.winPanel.buttons.menu.contains = () => true;
    g.winPanel.buttons.next.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.tapThen).not.toHaveBeenCalled();
    expect(g.restart).not.toHaveBeenCalled();
    expect(g.showMenu).not.toHaveBeenCalled();
    expect(g.nextLevel).not.toHaveBeenCalled();
  });

  it('con winPanel visible: replay/menu/next llaman al método correcto', () => {
    const g = juego(STATE.WIN);
    g.winPanel.visible = true;
    g.winPanel.buttons.replay.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.restart).toHaveBeenCalledTimes(1);

    const g2 = juego(STATE.WIN);
    g2.winPanel.visible = true;
    g2.winPanel.buttons.menu.contains = () => true;
    dispatchClick(g2, 10, 10);
    expect(g2.showMenu).toHaveBeenCalledTimes(1);

    const g3 = juego(STATE.WIN);
    g3.winPanel.visible = true;
    g3.winPanel.buttons.next.contains = () => true;
    dispatchClick(g3, 10, 10);
    expect(g3.nextLevel).toHaveBeenCalledTimes(1);
  });
});

describe('dispatchClick en LOSE', () => {
  it('cualquier clic reinicia', () => {
    const g = juego(STATE.LOSE);
    dispatchClick(g, 10, 10);
    expect(g.restart).toHaveBeenCalledTimes(1);

    const g2 = juego(STATE.LOSE);
    dispatchClick(g2, 999, 999);
    expect(g2.restart).toHaveBeenCalledTimes(1);
  });
});

describe('dispatchClick en TITLE / MENU / CREDITS', () => {
  it('TITLE: play y credits avanzan; soundToggle silencia', () => {
    const g = juego(STATE.TITLE);
    g.title.buttons.play.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.tapThen).toHaveBeenCalledTimes(1);
    expect(g.showMenu).toHaveBeenCalledTimes(1);

    const g2 = juego(STATE.TITLE);
    g2.title.buttons.credits.contains = () => true;
    dispatchClick(g2, 10, 10);
    expect(g2.showCredits).toHaveBeenCalledTimes(1);

    const g3 = juego(STATE.TITLE);
    g3.title.soundToggle.contains = () => true;
    dispatchClick(g3, 10, 10);
    expect(g3.toggleMute).toHaveBeenCalledTimes(1);
  });

  it('CREDITS: back vuelve al título', () => {
    const g = juego(STATE.CREDITS);
    g.credits.backButton.contains = () => true;
    dispatchClick(g, 10, 10);
    expect(g.tapThen).toHaveBeenCalledTimes(1);
    expect(g.showTitle).toHaveBeenCalledTimes(1);
  });

  it('MENU: nivel desbloqueado arranca; nivel bloqueado no arranca', () => {
    const g = juego(STATE.MENU);
    g.menu.levelAt = () => 1;
    g.progress.isUnlocked = () => true;
    dispatchClick(g, 10, 10);
    expect(g.startLevel).toHaveBeenCalledWith(1);

    const g2 = juego(STATE.MENU);
    g2.menu.levelAt = () => 2;
    g2.progress.isUnlocked = () => false;
    dispatchClick(g2, 10, 10);
    expect(g2.startLevel).not.toHaveBeenCalled();
  });

  it('MENU: fuera de niveles y del botón back no hace nada', () => {
    const g = juego(STATE.MENU);
    g.menu.levelAt = () => -1;
    dispatchClick(g, 10, 10);
    expect(g.startLevel).not.toHaveBeenCalled();
    expect(g.showTitle).not.toHaveBeenCalled();
  });
});