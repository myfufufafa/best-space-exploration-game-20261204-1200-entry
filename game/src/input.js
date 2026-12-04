// Keyboard + mouse, both first-class. Clicking a world selects it; the planner
// buttons do the rest. Keys mirror every click so the game plays either way.
import { hitButtons } from './render.js';
import { allWorlds, worldPos } from './world.js';
import { nextWorldId } from './navigation.js';

/** Canvas pixel position of a pointer event (the canvas is scaled to fit). */
function pointerPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

/** Which world (if any) sits under a canvas point. */
function worldAt(world, x, y) {
  for (const w of allWorlds(world)) {
    const p = worldPos(w);
    if (Math.hypot(x - p.x, y - p.y) <= w.r + 10) return w;
  }
  return null;
}

/**
 * Wire keyboard + mouse to the game. `actions` is the controller main.js
 * builds (start, launch, scan, dismiss, pause, end, restart, select).
 */
export function attachInput(canvas, world, actions) {
  canvas.addEventListener('click', (event) => {
    const { x, y } = pointerPos(canvas, event);
    if (world.screen === 'title') {
      actions.start();
      return;
    }
    if (world.screen === 'discovery') {
      actions.dismiss();
      return;
    }
    if (world.screen === 'pause') {
      actions.resume();
      return;
    }
    if (world.screen === 'end') {
      actions.restart();
      return;
    }
    for (const b of hitButtons()) {
      if (b.enabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.id === 'launch') actions.launch();
        if (b.id === 'scan') actions.scan();
        if (b.id === 'end') actions.end();
        return;
      }
    }
    const hit = worldAt(world, x, y);
    if (hit) actions.select(hit.id);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (world.screen === 'title' && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      actions.start();
      return;
    }
    if (world.screen === 'discovery') {
      actions.dismiss();
      return;
    }
    if (world.screen === 'end' && (key === 'r' || key === 'R' || key === 'Enter')) {
      actions.restart();
      return;
    }
    if (key === 'Escape') {
      if (world.screen === 'play') actions.pause();
      else if (world.screen === 'pause') actions.resume();
      return;
    }
    if (world.screen !== 'play') return;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      actions.select(nextWorldId(world, key === 'ArrowRight' ? 1 : -1));
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      actions.launch();
    } else if (key === 's' || key === 'S') {
      actions.scan();
    } else if (key === 'q' || key === 'Q') {
      actions.end();
    }
  });
}
