// inventory.js — the player's carried items and the inventory strip (HTML).
const ITEMS = {
  key: { id: 'key', name: 'Brass Key', icon: '\u{1F511}', blurb: 'A heavy brass key, warm from Tomas\u2019s pocket.' },
  oil: { id: 'oil', name: 'Oil Can', icon: '\u{1F6E2}', blurb: 'A dented oil can, still half full of lamp oil.' },
  flint: { id: 'flint', name: 'Flint', icon: '\u{1FAA8}', blurb: 'A sharp flint stone. It throws a good spark.' },
};

export function createInventory(slotsEl, onSelect) {
  const inv = {
    items: [],
    selected: null,
  };

  inv.has = function (id) { return inv.items.includes(id); };

  inv.add = function (id) {
    if (!inv.has(id)) inv.items.push(id);
    inv.render();
  };

  inv.remove = function (id) {
    inv.items = inv.items.filter((x) => x !== id);
    if (inv.selected === id) inv.selected = null;
    inv.render();
  };

  inv.select = function (id) {
    inv.selected = inv.selected === id ? null : id;
    inv.render();
  };

  inv.clearSelection = function () {
    inv.selected = null;
    inv.render();
  };

  inv.render = function () {
    slotsEl.innerHTML = '';
    // Show only what is carried — no placeholder slots.
    if (inv.items.length === 0) {
      const none = document.createElement('span');
      none.className = 'invEmpty';
      none.textContent = 'Empty — the room holds what you need.';
      slotsEl.appendChild(none);
      return;
    }
    for (const id of inv.items) {
      const item = ITEMS[id];
      const slot = document.createElement('div');
      slot.className = 'invSlot' + (inv.selected === id ? ' selected' : '');
      slot.textContent = item.icon + ' ' + item.name;
      slot.title = item.blurb;
      slot.addEventListener('click', () => { inv.select(id); onSelect(id); });
      slotsEl.appendChild(slot);
    }
  };

  inv.describe = function (id) { return ITEMS[id] ? ITEMS[id].name : id; };
  inv.render();
  return inv;
}
