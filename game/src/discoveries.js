// Discoveries: what a scan finds, in the crew's own words. Every world has one
// first-scan story; revisits pay a little ore and nothing more. Three beacon
// fragments (Sable, Yara, Veyl) triangulate the lost tenth world.
import { REWARDS } from './config.js';

const FRAGMENT_WORLDS = new Set(['sable', 'yara', 'veyl']);

const STORIES = {
  kestrel: {
    title: 'IRON VEINS OF KESTREL',
    body: 'The ridge splits open like a wound and the wound is full of iron. The hold will not stay empty tonight.',
  },
  ivo: {
    title: 'THE VOICE OF IVO',
    body: 'The signal answers in your own voice, half a second late. You log it word for word. You do not play it back.',
  },
  marrow: {
    title: 'MARROW, CRACKED OPEN',
    body: 'A world split down the middle, ore glittering in the crack like marrow in a bone. The drills sing.',
  },
  pell: {
    title: 'PELL RELAY',
    body: 'Fuel, patches, and a tired operator who has seen a hundred ships and remembers every one.',
  },
  sable: {
    title: 'SOMETHING BLINKS BELOW',
    body: 'Under the black glass: a beacon, dead a century, still blinking its number. FRAGMENT 1 OF 3 recovered.',
  },
  tormund: {
    title: 'GOLD DUST OF TORMUND',
    body: 'The storm strips paint off the hull and leaves gold dust in the seams. You sweep it into the hold.',
  },
  yara: {
    title: 'THE DROWNED MACHINE',
    body: 'Auroras over a machine the size of a city, drowned in green light. FRAGMENT 2 OF 3 recovered.',
  },
  veyl: {
    title: 'THE FAR EMBER',
    body: 'Veyl burns low and red at the edge of every chart. Its beacon wakes as you land. FRAGMENT 3 OF 3 recovered.',
  },
  'veyl-null': {
    title: 'THE LOST TENTH WORLD',
    body: 'It was never on any chart. Three dead beacons, one triangulation — and here it is, waiting, gold and silent.',
  },
  halcyon: {
    title: 'HALCYON, HOME PORT',
    body: 'Warm light, familiar static, and a berth with your name still on it.',
  },
};

/** First-scan story for a world id. */
export function storyFor(id) {
  return STORIES[id] || { title: id.toUpperCase(), body: 'Uncharted ground. You log what you see.' };
}

/** Does this world hide a beacon fragment? */
export function hasFragment(id) {
  return FRAGMENT_WORLDS.has(id);
}

/** Fixed first-scan rewards by world type. */
export function rewardsFor(worldDef) {
  return REWARDS[worldDef.type] || { ore: 0, data: 0 };
}

/**
 * Apply a scan's rewards to the mission state. Returns the reward lines for
 * the banner and the log. Collecting the third fragment reveals Veyl-Null.
 */
export function applyDiscovery(world, worldDef) {
  const lines = [];
  const first = !world.scanned.has(worldDef.id);
  if (first) {
    const r = rewardsFor(worldDef);
    world.ore += r.ore;
    world.data += r.data;
    world.scanned.add(worldDef.id);
    if (r.ore > 0) lines.push(`+${r.ore} ORE`);
    if (r.data > 0) lines.push(`+${r.data} DATA`);
    if (hasFragment(worldDef.id)) {
      world.fragments += 1;
      lines.push(`BEACON FRAGMENT ${world.fragments}/3`);
      if (world.fragments >= 3 && !world.hiddenRevealed) {
        world.hiddenRevealed = true;
        lines.push('SIGNAL TRIANGULATED — VEYL-NULL REVEALED');
      }
    }
    if (worldDef.type === 'station' || worldDef.type === 'home') {
      lines.push('DOCKED — TANK FULL, HULL PATCHED');
    }
  } else {
    world.ore += 4;
    lines.push('+4 ORE (revisit sweep)');
  }
  return lines;
}
