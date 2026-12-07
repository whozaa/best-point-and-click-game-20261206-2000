// shots.js — stage a screenshot scene behind ?shot=cover|play|light|title.
// Each scene is a real game state reached through the game's own state (the same
// flags, inventory and dialogue a player reaches by clicking), so the frame is what
// real play looks like. The cover shows the full checklist: painted scene, character,
// hotspots, a dialogue line, and an inventory strip with two objects.
export function stageShot(name, game) {
  if (name === 'title') return; // title screen over the room, as loaded
  game.restart();
  if (name === 'cover') {
    // Early game: key + oil collected, talking to Tomas. Stage the clock at 4:12
    // for tension, and Mara beside the drawer so the frame shows agency.
    game.flags.hasKey = true;
    game.flags.hasOil = true;
    game.flags.talked = true;
    game.inventory.add('key');
    game.inventory.add('oil');
    game.shipMsLeft = 252000; // 4:12
    game.mara.x = 700;
    game.mara.targetX = 700;
    game.say('Old Tomas', game.dialogue.tomasLines(game.flags));
    // Show the hover label on the lamp, proving the scene answers back.
    game.forceHover = game.puzzle.HOTSPOTS.find((h) => h.id === 'lamp');
    return;
  }
  if (name === 'play') {
    // Mid puzzle: drawer opened, flint + oil in hand, Mara at the lamp.
    game.flags.hasKey = true;
    game.flags.drawerOpen = true;
    game.flags.hasFlint = true;
    game.flags.hasOil = true;
    game.flags.talked = true;
    game.inventory.add('flint');
    game.inventory.add('oil');
    game.mara.x = 512;
    game.mara.targetX = 512;
    game.toast('The drawer stands open. The flint is yours — and the lamp waits.');
    return;
  }
  if (name === 'light') {
    // The lamp lit: beam sweeping, ship saved. Inventory spent.
    game.flags.hasKey = true;
    game.flags.drawerOpen = true;
    game.flags.hasFlint = true;
    game.flags.hasOil = true;
    game.flags.lampOiled = true;
    game.flags.lampLit = true;
    game.flags.talked = true;
    game.mara.x = 512;
    game.mara.targetX = 512;
    return;
  }
  // Unknown name: plain playing state.
}
