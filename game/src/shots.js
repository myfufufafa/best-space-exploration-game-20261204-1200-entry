// Screenshot scenes behind ?shot=title|cover|discovery|end. Each one plays the
// real rules forward from a fresh world, steered by a scripted pilot that
// picks worlds, launches, flies and scans — so every frame is what a real
// game looks like, and the same seed always gives the same frame.
import { addLog } from './log.js';
import { launchFlight, refreshRoute, updateFlight } from './navigation.js';
import { applyHazards, checkEnd, payRoute, spendDays } from './fuel.js';
import { dismissDiscovery, startScan, updateScan } from './scan.js';
import { SCREEN_DISCOVERY, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, endMission, resetWorld, worldById } from './world.js';

const STEP = 1 / 30;
const MAX_SECONDS = 240;

const hooks = {
  spendDays,
  applyHazards,
  addLog,
  slingshotName: (world, id) => {
    const w = worldById(world, id);
    return w ? w.name : id;
  },
  checkEnd,
};

/** Advance the world until `done()` is true or the clock runs out. */
function stepUntil(world, done) {
  let t = 0;
  while (!done() && t < MAX_SECONDS) {
    world.time += STEP;
    if (world.flight) updateFlight(world, STEP, hooks);
    if (world.scan) {
      const def = worldById(world, world.scan.worldId);
      updateScan(world, STEP, def);
    }
    t += STEP;
  }
  return done();
}

/** One hop: select, launch, fly, scan, dismiss the banner (unless kept). */
function hop(world, id, keepBanner) {
  world.selectedId = id;
  refreshRoute(world);
  if (!launchFlight(world, payRoute)) return false;
  stepUntil(world, () => !world.flight);
  if (world.ended) return false;
  const def = worldById(world, world.currentId);
  if (world.screen === SCREEN_PLAY && def) {
    startScan(world, def);
    stepUntil(world, () => world.screen === SCREEN_DISCOVERY);
    if (world.screen === SCREEN_DISCOVERY && !keepBanner) dismissDiscovery(world);
  }
  return !world.ended;
}

// The good route: stations refuel, slingshots pay, fragments triangulate.
const COVER_ROUTE = ['kestrel', 'ivo', 'pell', 'marrow', 'sable', 'tormund', 'yara', 'veyl'];

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Unknown names stage the title.
 */
export function stageShot(name, world) {
  resetWorld(world);
  world.screen = SCREEN_PLAY;
  if (name === 'title') {
    world.selectedId = 'kestrel';
    refreshRoute(world);
    world.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE };
  }
  if (name === 'discovery') {
    // The banner stays open on the last hop: the frame IS the discovery.
    const route = ['kestrel', 'ivo', 'marrow', 'sable'];
    for (let i = 0; i < route.length; i += 1) {
      if (!hop(world, route[i], i === route.length - 1)) break;
    }
    return { screen: world.screen === SCREEN_DISCOVERY ? SCREEN_DISCOVERY : SCREEN_PLAY };
  }
  if (name === 'end') {
    for (const id of [...COVER_ROUTE, 'veyl-null', 'halcyon']) {
      if (world.hiddenRevealed || id !== 'veyl-null') {
        if (!hop(world, id)) break;
      }
    }
    if (!world.ended) {
      endMission(world, 'MISSION COMPLETE — all ten worlds charted, and the Kestrel came home.');
    }
    return { screen: SCREEN_END };
  }
  // Cover: the richest mid/late-game frame — eight worlds scanned, the lost
  // world revealed, and the ship frozen mid-slingshot toward it.
  for (const id of COVER_ROUTE) {
    if (!hop(world, id)) break;
  }
  if (!world.ended && world.hiddenRevealed) {
    world.selectedId = 'veyl-null';
    refreshRoute(world);
    if (launchFlight(world, payRoute)) {
      stepUntil(world, () => !world.flight || world.flight.t >= world.flight.dur * 0.45);
    }
  }
  return { screen: SCREEN_PLAY };
}
