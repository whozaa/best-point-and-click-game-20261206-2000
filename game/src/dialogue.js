// dialogue.js — Old Tomas talks, and he remembers what you have done.
// Lines are chosen by game flags, so the NPC's memory is visible in what he says.
const LINES = {
  first: [
    'The lamp\u2019s gone dark, Mara. Out there, past the rain, the Meridian Star is coming — and she cannot see the rocks.',
    'A lamp wants two things, child. Oil, and a spark. The oil can is on the shelf. The flint sleeps in my desk drawer.',
    'The brass key hangs by the door. Take it. And hurry — the sea does not wait for keepers.',
  ],
  hasKey: [
    'You found my brass key, then. Quick now — the drawer, Mara. What is inside has waited forty years to be struck.',
  ],
  hasFlint: [
    'The flint! Old hands remember flint. Now — the oil can, from the shelf. Oil first. A spark in a dry lamp is only a pretty light.',
  ],
  hasOil: [
    'She\u2019s dry, Mara. The Meridian Star\u2019s own lantern went dark an hour past. Oil her, then wake her. The rocks are close now.',
  ],
  oiled: [
    'She is oiled and waiting! Strike the flint, Mara — light her! LIGHT HER!',
  ],
  lampOnly: [
    'The lamp is dry as bone. Oil first, Mara. A spark in a dry lamp is just a pretty light.',
  ],
  drawerLocked: [
    'That drawer holds my flint. It is locked — the key hangs by the door, child.',
  ],
  telescope: [
    'Aye, look through the glass. That is the Meridian Star, and she is coming straight for the rocks.',
  ],
  logbook: [
    'My logbook. Forty years of storms in it. The last page says: "Oil first. Then the spark. Never the other way."',
  ],
};

export function createDialogue(dialogueEl, speakerEl, textEl, onAdvance) {
  const dlg = {
    queue: [],
    active: false,
    speaker: 'Old Tomas',
  };

  dlg.say = function (speaker, lines) {
    dlg.queue = lines.slice();
    dlg.speaker = speaker;
    dlg.active = true;
    dialogueEl.classList.remove('hidden');
    dlg.showNext();
  };

  dlg.showNext = function () {
    if (dlg.queue.length === 0) {
      dlg.close();
      return;
    }
    const line = dlg.queue.shift();
    speakerEl.textContent = dlg.speaker;
    textEl.textContent = line;
  };

  dlg.advance = function () {
    if (!dlg.active) return false;
    dlg.showNext();
    if (onAdvance) onAdvance(dlg.active);
    return true;
  };

  dlg.close = function () {
    dlg.active = false;
    dlg.queue = [];
    dialogueEl.classList.add('hidden');
    if (onAdvance) onAdvance(false);
  };

  // Pick Tomas's lines for the current game state.
  dlg.tomasLines = function (flags) {
    if (flags.lampLit) return LINES.oiled;
    if (flags.lampOiled) return LINES.oiled;
    if (flags.hasFlint) return LINES.hasFlint;
    if (flags.hasOil) return LINES.hasOil;
    if (flags.hasKey) return LINES.hasKey;
    if (flags.talked) return LINES.first.slice(1);
    return LINES.first;
  };

  dlg.line = function (key) { return LINES[key] || []; };

  return dlg;
}
