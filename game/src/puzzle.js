// puzzle.js — the lamp-room puzzle: hotspots, item use, story responses, win/lose.
// The puzzle is solved from the story (oil first, then the spark), not by combining
// everything with everything. Wrong uses get story-appropriate answers.
import { sfxPickup, sfxOpen, sfxError, sfxTalk, sfxLight } from './audio.js';

export function createPuzzle(game) {
  // Hotspot rects in canvas coords (1024x640). Verbs are shown on hover.
  const HOTSPOTS = [
    { id: 'lamp', x: 442, y: 96, w: 140, h: 150, label: 'The Great Lamp', verb: 'Use' },
    { id: 'tomas', x: 128, y: 300, w: 130, h: 170, label: 'Old Tomas', verb: 'Talk' },
    { id: 'key', x: 30, y: 240, w: 52, h: 70, label: 'Brass Key', verb: 'Take' },
    { id: 'oil', x: 292, y: 150, w: 70, h: 62, label: 'Oil Can', verb: 'Take' },
    { id: 'drawer', x: 748, y: 372, w: 120, h: 62, label: 'Locked Drawer', verb: 'Open' },
    { id: 'logbook', x: 770, y: 330, w: 96, h: 44, label: 'Logbook', verb: 'Read' },
    { id: 'telescope', x: 880, y: 150, w: 80, h: 130, label: 'Telescope', verb: 'Look' },
    { id: 'door', x: 20, y: 340, w: 64, h: 130, label: 'Stair Door', verb: 'Look' },
  ];

  function hotspotAt(x, y) {
    for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
      const h = HOTSPOTS[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function visibleHotspots() {
    return HOTSPOTS.filter((h) => {
      if (h.id === 'key' && game.flags.hasKey) return false;
      if (h.id === 'oil' && game.flags.hasOil) return false;
      return true;
    });
  }

  // Returns a toast/dialogue action for a click on a hotspot, honouring a selected item.
  function useHotspot(h) {
    const f = game.flags;
    const inv = game.inventory;
    const selected = inv.selected;

    // Using an inventory item on a hotspot.
    if (selected) {
      if (h.id === 'drawer' && selected === 'key') {
        inv.remove('key');
        f.drawerOpen = true;
        f.hasFlint = true;
        inv.add('flint');
        sfxOpen();
        game.toast('The drawer clicks open. Inside: a sharp flint stone. You take it.');
        inv.clearSelection();
        return;
      }
      if (h.id === 'lamp' && selected === 'oil') {
        inv.remove('oil');
        f.lampOiled = true;
        sfxOpen();
        game.toast('You pour the oil into the lamp. It glistens, ready. Now it needs a spark.');
        inv.clearSelection();
        return;
      }
      if (h.id === 'lamp' && selected === 'flint') {
        if (!f.lampOiled) {
          sfxError();
          game.say('Mara', ['The flint sparks — but the lamp is dry. It needs oil first.']);
          inv.clearSelection();
          return;
        }
        f.lampLit = true;
        sfxLight();
        game.win();
        inv.clearSelection();
        return;
      }
      if (h.id === 'lamp' && selected === 'key') {
        sfxError();
        game.toast('The key does not fit the lamp. The lamp needs oil — and then a spark.');
        inv.clearSelection();
        return;
      }
      sfxError();
      game.toast('That does not work here.');
      inv.clearSelection();
      return;
    }

    // Plain clicks (no item selected).
    switch (h.id) {
      case 'lamp':
        if (f.lampLit) { game.toast('The lamp burns bright. Its beam sweeps the storm.'); return; }
        if (f.lampOiled) {
          game.say('Mara', ['The lamp is oiled and waiting. It needs a spark — the flint.']);
          return;
        }
        game.say('Mara', ['The great lamp. Dark and cold. It needs oil — and then a spark.']);
        return;
      case 'tomas': {
        sfxTalk();
        f.talked = true;
        const lines = game.dialogue.tomasLines(f);
        game.say('Old Tomas', lines);
        return;
      }
      case 'key':
        f.hasKey = true;
        inv.add('key');
        sfxPickup();
        game.toast('You take the brass key from its hook by the door.');
        return;
      case 'oil':
        f.hasOil = true;
        inv.add('oil');
        sfxPickup();
        game.toast('You take the oil can from the shelf. It is still half full.');
        return;
      case 'drawer':
        if (f.drawerOpen) {
          game.toast('The drawer stands open and empty. The flint is already in your pocket.');
          return;
        }
        sfxError();
        game.say('Old Tomas', game.dialogue.line('drawerLocked'));
        return;
      case 'logbook':
        game.say('Old Tomas', game.dialogue.line('logbook'));
        return;
      case 'telescope':
        game.say('Old Tomas', game.dialogue.line('telescope'));
        game.shipNearer();
        return;
      case 'door':
        game.toast('The stair door. Below: the spiral stairs, the stores, the storm. The lamp is up here.');
        return;
      default:
        return;
    }
  }

  return { HOTSPOTS, hotspotAt, visibleHotspots, useHotspot };
}
