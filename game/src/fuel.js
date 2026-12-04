// Fuel, days and hull: the three numbers that make a route a decision.
// Every spend goes through here so the ledger can trust the totals.
import { MISSION } from './config.js';
import { endReason } from './world.js';

/** Pay for a planned route. Returns false when the tank cannot cover it. */
export function payRoute(world, route) {
  if (world.fuel < route.fuel) return false;
  world.fuel -= route.fuel;
  return true;
}

/** Apply the route's hazards on arrival: belt chips the hull, flare scorches it. */
export function applyHazards(world, route) {
  const hits = [];
  if (route.belt) {
    world.hull = Math.max(0, world.hull - MISSION.beltHullDamage);
    hits.push(`BELT −${MISSION.beltHullDamage} HULL`);
  }
  if (route.flare) {
    world.hull = Math.max(0, world.hull - MISSION.flareHullDamage);
    hits.push(`FLARE −${MISSION.flareHullDamage} HULL`);
  }
  return hits;
}

/** Docking at a station: full tank, patched hull, one day at the dock. */
export function dockAtStation(world) {
  const before = world.fuel;
  world.fuel = MISSION.fuelMax;
  world.hull = Math.min(MISSION.hullMax, world.hull + MISSION.stationRepair);
  world.daysLeft = Math.max(0, world.daysLeft - 1);
  world.day += 1;
  return { refueled: MISSION.fuelMax - before, repaired: MISSION.stationRepair };
}

/** Spend the route's days on arrival. */
export function spendDays(world, route) {
  world.daysLeft = Math.max(0, world.daysLeft - route.days);
  world.day += route.days;
}

/** Check the end conditions after any spend. Returns the reason or null. */
export function checkEnd(world) {
  const reason = endReason(world);
  if (reason) world.ended = { reason };
  return reason;
}
