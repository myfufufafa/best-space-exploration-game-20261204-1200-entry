// The mission state: one object, plain data, no DOM. Every other module reads
// or transforms it; nothing else holds game truth.
import { MISSION, WORLDS, HIDDEN_WORLD } from './config.js';
import { makeNebulae, makeStars } from './random.js';
import { MAP } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DISCOVERY = 'discovery';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_END = 'end';

/** A fresh mission. `seed` only dresses the sky; the rules are fixed. */
export function createWorld(seed) {
  return {
    seed,
    screen: SCREEN_TITLE,
    day: 1,
    daysLeft: MISSION.daysTotal,
    fuel: MISSION.fuelStart,
    hull: MISSION.hullStart,
    ore: 0,
    data: 0,
    fragments: 0,
    hiddenRevealed: false,
    currentId: 'halcyon',
    selectedId: 'kestrel',
    visited: new Set(['halcyon']),
    scanned: new Set(),
    route: null, // { toId, cost, days, slingshotId, belt, flare, path }
    flight: null, // { t, dur, from:{x,y}, to:{x,y}, ctrl:{x,y}|null, toId }
    scan: null, // { t, dur, worldId }
    discovery: null, // { world, title, body, rewards:[strings] }
    logEntries: [],
    ended: null, // { reason } once the ledger opens
    best: 0,
    stars: makeStars(seed, 190, MAP.w, MAP.h),
    nebulae: makeNebulae(seed, 5, MAP.w, MAP.h),
    time: 0,
  };
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  fresh.best = world.best;
  Object.keys(fresh).forEach((k) => { world[k] = fresh[k]; });
}

/** All worlds currently on the chart (the hidden one joins once revealed). */
export function allWorlds(world) {
  return world.hiddenRevealed ? [...WORLDS, HIDDEN_WORLD] : WORLDS;
}

export function worldById(world, id) {
  if (id === HIDDEN_WORLD.id) return HIDDEN_WORLD;
  return WORLDS.find((w) => w.id === id) || null;
}

export function currentWorld(world) {
  return worldById(world, world.currentId);
}

export function selectedWorld(world) {
  return worldById(world, world.selectedId);
}

/** Map-local position of a world, in canvas pixels. */
export function worldPos(w) {
  return { x: MAP.x + w.x, y: MAP.y + w.y };
}

export function isGameOver(world) {
  return world.ended !== null;
}

/** Close the mission by the player's own call: open the ledger. */
export function endMission(world, reason) {
  world.ended = { reason };
  world.screen = SCREEN_END;
  if (world.best < 0) world.best = 0;
}

/** The mission ends the moment one of these is true. Returns a reason or null. */
export function endReason(world) {
  if (world.hull <= 0) return 'HULL LOST — the Kestrel broke apart in the dark.';
  if (world.fuel <= 0) return 'STRANDED — the tank ran dry between worlds.';
  if (world.daysLeft <= 0) return 'CLOCK OUT — day 60 came and the Reach kept its secrets.';
  return null;
}
