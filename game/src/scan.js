// Scanning: the ring that answers. A scan takes a little over a second, then
// the discovery lands as a banner and a log entry. Stations scan as docking.
import { MISSION } from './config.js';
import { applyDiscovery, storyFor } from './discoveries.js';
import { dockAtStation } from './fuel.js';
import { addLog } from './log.js';
import { discoverySound, dockSound, scanSound } from './sound.js';

export const SCAN_SECONDS = 1.2;

/** Begin a scan of the world the ship sits on. Only from the play screen. */
export function startScan(world, worldDef) {
  if (world.screen !== 'play' || world.flight || world.scan) return false;
  world.scan = { t: 0, dur: SCAN_SECONDS, worldId: worldDef.id };
  scanSound();
  return true;
}

/** Advance an open scan. Returns true the moment it resolves. */
export function updateScan(world, dt, worldDef) {
  if (!world.scan) return false;
  world.scan.t += dt;
  if (world.scan.t < world.scan.dur) return false;
  world.scan = null;
  resolveScan(world, worldDef);
  return true;
}

/** Resolve a finished scan: rewards, banner, log. */
export function resolveScan(world, worldDef) {
  const first = !world.scanned.has(worldDef.id);
  const story = first
    ? storyFor(worldDef.id)
    : { title: `${worldDef.name} — REVISIT SWEEP`, body: 'Familiar ground. The sweepers still find a little ore in the dust.' };
  const lines = applyDiscovery(world, worldDef);
  if (worldDef.type === 'station' || worldDef.type === 'home') {
    dockAtStation(world);
    dockSound();
  } else {
    discoverySound();
  }
  world.discovery = { world: worldDef, title: story.title, body: story.body, rewards: lines };
  world.screen = 'discovery';
  addLog(world, `DAY ${String(world.day).padStart(2, '0')} — ${worldDef.name}: ${story.title}. ${lines.join(' · ') || 'Nothing new.'}`);
}

/** Close the discovery banner and return to the map. */
export function dismissDiscovery(world) {
  world.discovery = null;
  world.screen = 'play';
}
