// input.js — mouse + keyboard input, hotspot hit-testing, cursor and verb label.
export function createInput(canvas, onClick, onKey) {
  const input = {
    mouseX: -1,
    mouseY: -1,
    hover: null,
    verb: '',
  };

  function toGameCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGameCoords(e);
    input.mouseX = p.x;
    input.mouseY = p.y;
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouseX = -1;
    input.mouseY = -1;
    input.hover = null;
    input.verb = '';
  });
  canvas.addEventListener('click', (e) => {
    const p = toGameCoords(e);
    onClick(p.x, p.y);
  });
  window.addEventListener('keydown', (e) => {
    onKey(e.key);
  });

  // Find the topmost hotspot under the mouse. Hotspots are {x, y, w, h, id, label, verb}.
  input.updateHover = function (hotspots) {
    input.hover = null;
    input.verb = '';
    if (input.mouseX < 0) return;
    for (let i = hotspots.length - 1; i >= 0; i--) {
      const h = hotspots[i];
      if (input.mouseX >= h.x && input.mouseX <= h.x + h.w &&
          input.mouseY >= h.y && input.mouseY <= h.y + h.h) {
        input.hover = h;
        input.verb = h.verb || 'Look';
        canvas.style.cursor = 'pointer';
        return;
      }
    }
    canvas.style.cursor = 'default';
  };

  return input;
}
