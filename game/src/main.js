// main.js — game loop, state machine, wiring. The Last Light.
// States: title -> playing -> (dialogue overlay) -> victory / gameover.
import { createInput } from './input.js';
import { createInventory } from './inventory.js';
import { createDialogue } from './dialogue.js';
import { createPuzzle } from './puzzle.js';
import { drawScene } from './scene.js';
import { stageShot } from './shots.js';
import { unlockAudio, sfxClick, sfxStep, sfxWin, sfxLose } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const dialogueEl = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const dialogueTextEl = document.getElementById('dialogueText');
const toastEl = document.getElementById('toast');
const titleScreenEl = document.getElementById('titleScreen');
const endScreenEl = document.getElementById('endScreen');
const endTitleEl = document.getElementById('endTitle');
const endStoryEl = document.getElementById('endStory');
const playBtn = document.getElementById('playBtn');
const againBtn = document.getElementById('againBtn');
const shipStateEl = document.getElementById('shipState');

const SHIP_MINUTES = 6; // generous countdown; the ship arrives after this long
const SHIP_TOTAL_MS = SHIP_MINUTES * 60 * 1000;

const game = {
  state: 'title', // title | playing | victory | gameover
  flags: freshFlags(),
  mara: { x: 512, y: 500, targetX: 512, walking: false },
  shipMsLeft: SHIP_TOTAL_MS,
  shipSteps: 0,
  input: null,
  inventory: null,
  dialogue: null,
  puzzle: null,
  toastTimer: 0,
};

function freshFlags() {
  return {
    talked: false,
    hasKey: false,
    hasOil: false,
    hasFlint: false,
    drawerOpen: false,
    lampOiled: false,
    lampLit: false,
  };
}

game.shipLabel = function () {
  if (game.flags.lampLit) return 'The lamp burns — the Meridian Star is saved.';
  const mins = Math.max(0, Math.floor(game.shipMsLeft / 60000));
  const secs = Math.max(0, Math.floor((game.shipMsLeft % 60000) / 1000));
  const near = game.shipSteps >= 2 ? ' — she is close to the rocks!' : '';
  return 'The Meridian Star approaches — ' + mins + ':' + String(secs).padStart(2, '0') + ' to the rocks' + near;
};

game.shipNearer = function () {
  game.shipSteps = Math.min(3, game.shipSteps + 1);
  game.shipMsLeft = Math.max(45000, game.shipMsLeft - 30000);
  shipStateEl.textContent = game.shipSteps >= 2 ? 'The ship is close to the rocks!' : 'The ship draws nearer…';
};

game.toast = function (msg, ms) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  game.toastTimer = ms || 4200;
};

game.say = function (speaker, lines) {
  game.dialogue.say(speaker, lines);
};

game.win = function () {
  game.state = 'victory';
  sfxWin();
  endTitleEl.textContent = 'The Light Lives!';
  endStoryEl.innerHTML = 'The great lamp flares awake. Its beam sweeps the storm —<br>and the Meridian Star turns away from the rocks.<br><br>Mara did it. The night is saved.';
  endScreenEl.classList.remove('hidden');
};

game.lose = function () {
  if (game.state !== 'playing') return;
  game.state = 'gameover';
  sfxLose();
  endTitleEl.textContent = 'Too Late…';
  endStoryEl.innerHTML = 'The Meridian Star strikes the rocks in the dark.<br>The lamp stayed dark this night.<br><br>Try again — the oil, the flint, the lamp.';
  endScreenEl.classList.remove('hidden');
};

game.restart = function () {
  game.flags = freshFlags();
  game.mara = { x: 512, y: 500, targetX: 512, walking: false };
  game.shipMsLeft = SHIP_TOTAL_MS;
  game.shipSteps = 0;
  game.inventory.items = [];
  game.inventory.selected = null;
  game.inventory.render();
  game.dialogue.close();
  toastEl.classList.add('hidden');
  endScreenEl.classList.add('hidden');
  titleScreenEl.classList.add('hidden');
  shipStateEl.textContent = '';
  game.state = 'playing';
};

function onCanvasClick(x, y) {
  if (game.state !== 'playing') return;
  unlockAudio();
  if (game.dialogue.active) {
    game.dialogue.advance();
    return;
  }
  const h = game.puzzle.hotspotAt(x, y);
  if (!h) {
    game.toast('Nothing there. The lamp, Tomas, the desk — the room is full of things to try.');
    return;
  }
  // Mara walks to the hotspot first, then the interaction fires.
  game.mara.targetX = Math.max(90, Math.min(934, h.x + h.w / 2));
  game.mara.walking = true;
  game.pendingHotspot = h;
  sfxClick();
}

function onKey(key) {
  if (key === 'Escape') {
    if (game.dialogue.active) game.dialogue.close();
    game.inventory.clearSelection();
  }
  if (key === 'r' || key === 'R') {
    if (game.state === 'playing' || game.state === 'victory' || game.state === 'gameover') game.restart();
  }
}

game.input = createInput(canvas, onCanvasClick, onKey);
game.inventory = createInventory(document.getElementById('invSlots'), () => {});
game.dialogue = createDialogue(dialogueEl, speakerEl, dialogueTextEl, (active) => {
  if (!active) game.pendingHotspot = null;
});
game.puzzle = createPuzzle(game);

dialogueEl.addEventListener('click', () => game.dialogue.advance());
playBtn.addEventListener('click', () => { unlockAudio(); sfxClick(); game.restart(); });
againBtn.addEventListener('click', () => { unlockAudio(); sfxClick(); game.restart(); });

// Screenshot staging: ?shot=cover|play|light|title renders a real game state.
const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) {
  stageShot(shotName, game);
  if (shotName !== 'title') game.state = 'playing';
}

let lastTime = 0;
let stepSoundAt = 0;
function loop(time) {
  const dt = Math.min(50, time - (lastTime || time));
  lastTime = time;

  if (game.state === 'playing') {
    // Countdown: the ship approaches.
    game.shipMsLeft -= dt;
    if (game.shipMsLeft <= 0) {
      game.shipMsLeft = 0;
      game.lose();
    }
    // Mara walks toward her target, then the pending interaction fires.
    const m = game.mara;
    if (m.walking) {
      const dx = m.targetX - m.x;
      const step = 260 * (dt / 1000);
      if (Math.abs(dx) <= step) {
        m.x = m.targetX;
        m.walking = false;
        if (time - stepSoundAt > 220) { sfxStep(); stepSoundAt = time; }
        if (game.pendingHotspot) {
          const h = game.pendingHotspot;
          game.pendingHotspot = null;
          game.puzzle.useHotspot(h);
        }
      } else {
        m.x += Math.sign(dx) * step;
        if (time - stepSoundAt > 260) { sfxStep(); stepSoundAt = time; }
      }
    }
    // Hover + cursor (a staged shot may force one hotspot's label to show).
    if (game.forceHover) {
      game.input.hover = game.forceHover;
      game.input.verb = game.forceHover.verb || 'Look';
    } else {
      game.input.updateHover(game.puzzle.visibleHotspots());
    }
    // Toast expiry.
    if (game.toastTimer > 0) {
      game.toastTimer -= dt;
      if (game.toastTimer <= 0) toastEl.classList.add('hidden');
    }
  }

  // Render (always, so the title screen shows the room behind it).
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawScene(ctx, game, time);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
