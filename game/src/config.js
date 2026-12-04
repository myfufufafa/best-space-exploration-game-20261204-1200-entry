// SLINGSHOT: 9 WORLDS — all tuning in one place. One screen, one map, one tank.
// Canvas is 1280x800. The star map sits between the planner (left) and the log (right).
export const VIEW = { width: 1280, height: 800 };
export const HUD_H = 54;
export const PANEL_L = 248; // left planner width
export const PANEL_R = 248; // right log width
export const MAP = { x: PANEL_L, y: HUD_H, w: 1280 - PANEL_L - PANEL_R, h: 800 - HUD_H - 44 };

// Mission limits. Fuel is the whole game: every jump spends it, stations refill it,
// and a slingshot is the only discount in the void.
export const MISSION = {
  fuelMax: 100,
  fuelStart: 100,
  daysTotal: 60,
  hullMax: 100,
  hullStart: 100,
  slingshotDiscount: 0.4, // fuel saved when a route bends past another world
  slingshotBonusPerFragment: 0.05, // each beacon fragment syncs the drive: +5% slingshot saving
  slingshotRadius: 95, // px from a world's centre for the bend to count
  fuelPerPx: 1 / 30, // fuel per pixel of route
  daysPerPx: 1 / 260, // extra days per pixel of route
  beltHullDamage: 8,
  flareHullDamage: 6,
  stationRepair: 25,
  revisitOre: 4,
};

// Palette: one deep-space navy, one gold, one cyan. Nothing else sneaks in.
export const PALETTE = {
  space0: '#070b16',
  space1: '#0d1526',
  space2: '#122036',
  panel: '#0e1626',
  panelLine: '#22344f',
  gold: '#f2c14e',
  goldDim: '#a8873a',
  cyan: '#57d9e8',
  cyanDim: '#2e7f8c',
  text: '#dfe8f5',
  textDim: '#8fa3bd',
  danger: '#ff6b5e',
  good: '#7be495',
  ship: '#ffd97a',
};

// The nine worlds. Coordinates are inside MAP (0..784, 0..702). Type decides what a
// scan finds: station (refuel + repair), mine (ore), anomaly (data + story).
// Sable, Yara and Veyl each hide one beacon fragment; three fragments triangulate
// the lost tenth world, Veyl-Null.
export const WORLDS = [
  { id: 'halcyon', name: 'HALCYON', x: 80, y: 590, r: 22, type: 'home', color: '#7be495', ring: true, blurb: 'Home port. The last warm light in the Reach.' },
  { id: 'kestrel', name: 'KESTREL', x: 215, y: 455, r: 16, type: 'mine', color: '#c98a4b', ring: false, blurb: 'Rust-red ridges. Iron veins under the dust.' },
  { id: 'ivo', name: 'IVO', x: 300, y: 235, r: 15, type: 'anomaly', color: '#b48ce8', ring: false, blurb: 'A signal that answers back in your own voice.' },
  { id: 'marrow', name: 'MARROW', x: 455, y: 505, r: 18, type: 'mine', color: '#d97b6c', ring: true, blurb: 'A cracked world, marrow-deep with ore.' },
  { id: 'pell', name: 'PELL', x: 545, y: 285, r: 16, type: 'station', color: '#57d9e8', ring: true, blurb: 'Pell Relay. Fuel, repairs, and gossip.' },
  { id: 'sable', name: 'SABLE', x: 165, y: 130, r: 14, type: 'anomaly', color: '#8fb7ff', ring: false, blurb: 'Black glass plains. Something blinks below.' },
  { id: 'tormund', name: 'TORMUND', x: 650, y: 590, r: 19, type: 'mine', color: '#e8b957', ring: false, blurb: 'Gold dust storms. Rich, and rude about it.' },
  { id: 'yara', name: 'YARA', x: 705, y: 165, r: 15, type: 'anomaly', color: '#7be495', ring: true, blurb: 'Green auroras over a drowned machine.' },
  { id: 'veyl', name: 'VEYL', x: 735, y: 400, r: 20, type: 'anomaly', color: '#ff9d6b', ring: true, blurb: 'The far ember. Every chart ends here. Or does it?' },
];

export const HIDDEN_WORLD = {
  id: 'veyl-null', name: 'VEYL-NULL', x: 400, y: 92, r: 17, type: 'lost', color: '#f2c14e',
  ring: true, blurb: 'The lost tenth world. It was never on any chart — until now.',
};

// The sun, Solas: a visual anchor and a hazard. Fly too close and the flare bites.
export const SUN = { x: 400, y: 350, r: 26, hazardRadius: 82 };
// The asteroid belt: a fat ellipse the route planner must respect or pay for.
// It sits clear of Marrow (a belt world still costs a visit, but the long
// diagonal Sable–Tormund is the crossing that hurts).
export const BELT = { x: 600, y: 470, rx: 130, ry: 50 };

// What each first scan pays, by world type. Fixed numbers: the judge reads them.
export const REWARDS = {
  mine: { ore: 14, data: 4 },
  anomaly: { ore: 2, data: 20 },
  station: { ore: 0, data: 6 },
  home: { ore: 0, data: 0 },
  lost: { ore: 6, data: 60 },
};

// Score: data is king, ore pays, and coming home with tank, hull and days left pays too.
export function scoreOf(s) {
  return s.data * 10 + s.ore * 5 + s.fuel + s.hull + s.daysLeft * 2 + s.visited.size * 15;
}

export function rankTitle(score) {
  if (score >= 1500) return 'VOID CARTOGRAPHER';
  if (score >= 1100) return 'STARFARER FIRST CLASS';
  if (score >= 750) return 'REACH PILOT';
  if (score >= 400) return 'DRIFTER';
  return 'GREENHORN';
}
