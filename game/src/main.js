// SLINGSHOT: 9 WORLDS — entry point. Boots the canvas, runs the loop, and
// owns the controller the input layer calls. With ?shot=<name>&seed=<n> it
// stages a deterministic screenshot scene instead of starting interactive play.
import { VIEW, scoreOf } from './config.js';
import { addLog } from './log.js';
import { attachInput } from './input.js';
import { launchFlight, refreshRoute, updateFlight } from './navigation.js';
import { draw } from './render.js';
import { applyHazards, checkEnd, payRoute, spendDays } from './fuel.js';
import { dismissDiscovery, startScan, updateScan } from './scan.js';
import { stageShot } from './shots.js';
import { launchSound } from './sound.js';
import {
  SCREEN_DISCOVERY,
  SCREEN_END,
  SCREEN_PAUSE,
  SCREEN_PLAY,
  SCREEN_TITLE,
  createWorld,
  currentWorld,
  endMission,
  resetWorld,
  worldById,
} from './world.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;
const shotName = params.get('shot');

const world = createWorld(seed);
try {
  const saved = Number.parseInt(window.localStorage.getItem('slingshot-best') || '0', 10);
  if (saved > 0) world.best = saved;
} catch {
  // Private mode or no storage: best score just starts at zero.
}

const hooks = {
  spendDays,
  applyHazards,
  addLog,
  slingshotName: (w, id) => {
    const found = worldById(w, id);
    return found ? found.name : id;
  },
  checkEnd,
};

function announce() {
  if (!statusEl) return;
  const at = currentWorld(world).name;
  statusEl.textContent =
    world.screen === SCREEN_TITLE
      ? 'Slingshot: 9 Worlds. Press Enter to launch.'
      : world.screen === SCREEN_END
        ? `Mission over. Final score ${scoreOf(world)}.`
        : `Day ${world.day}. At ${at}. Fuel ${world.fuel}, hull ${world.hull}, ore ${world.ore}, data ${world.data}.`;
}

/** The controller: every button and key funnels through here. */
const actions = {
  start() {
    if (world.screen !== SCREEN_TITLE) return;
    world.screen = SCREEN_PLAY;
    refreshRoute(world);
    addLog(world, `DAY 01 — Departed HALCYON. The Reach is open. 60 days, one tank.`);
    announce();
  },
  select(id) {
    if (world.screen !== SCREEN_PLAY || world.flight) return;
    world.selectedId = id;
    refreshRoute(world);
  },
  launch() {
    if (world.screen !== SCREEN_PLAY) return;
    if (launchFlight(world, payRoute)) {
      launchSound();
      announce();
    }
  },
  scan() {
    if (world.screen !== SCREEN_PLAY) return;
    startScan(world, currentWorld(world));
  },
  dismiss() {
    if (world.screen === SCREEN_DISCOVERY) {
      dismissDiscovery(world);
      announce();
    }
  },
  pause() {
    if (world.screen === SCREEN_PLAY) world.screen = SCREEN_PAUSE;
  },
  resume() {
    if (world.screen === SCREEN_PAUSE) world.screen = SCREEN_PLAY;
  },
  end() {
    if (world.screen !== SCREEN_PLAY || world.flight || world.scan) return;
    endMission(world, 'MISSION COMPLETE — you called the Kestrel home.');
    saveBest();
    announce();
  },
  restart() {
    const best = world.best;
    resetWorld(world);
    world.best = best;
    world.screen = SCREEN_TITLE;
    announce();
  },
};

function saveBest() {
  const score = scoreOf(world);
  if (score > world.best) {
    world.best = score;
    try {
      window.localStorage.setItem('slingshot-best', String(score));
    } catch {
      // No storage: the best score lives only for this session.
    }
  }
}

attachInput(canvas, world, actions);

if (shotName) {
  // Screenshot mode: stage the scene, draw exactly one frame, stop. No
  // animation loop, so the capture is the same every run.
  const staged = stageShot(shotName, world);
  world.screen = staged.screen;
  if (world.screen === SCREEN_END) saveBest();
  draw(ctx, world);
  document.title = `SLINGSHOT: 9 WORLDS — shot ${shotName}`;
} else {
  // Interactive mode: fixed-step updates, one draw per animation frame.
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    world.time += dt;
    if (world.screen === SCREEN_PLAY) {
      if (world.flight) {
        const arrived = updateFlight(world, dt, hooks);
        if (arrived) announce();
        if (arrived && world.ended) {
          world.screen = SCREEN_END;
          saveBest();
          announce();
        }
      } else if (world.scan) {
        updateScan(world, dt, currentWorld(world));
      }
      if (world.ended && world.screen === SCREEN_PLAY) {
        world.screen = SCREEN_END;
        saveBest();
        announce();
      }
    }
    draw(ctx, world);
    requestAnimationFrame(frame);
  }
  refreshRoute(world);
  draw(ctx, world);
  announce();
  requestAnimationFrame(frame);
}
