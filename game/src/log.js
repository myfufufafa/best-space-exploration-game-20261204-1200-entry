// The discovery log: the mission's memory. Every arrival, scan, hazard and
// triangulation writes one dated line. The log is what proves the game was
// played, so it never holds placeholders.
export const LOG_MAX = 8;

/** Append a line; keep only the newest LOG_MAX. */
export function addLog(world, text) {
  world.logEntries.push(text);
  while (world.logEntries.length > LOG_MAX) world.logEntries.shift();
}

/** The lines to draw, newest last. */
export function logLines(world) {
  return world.logEntries;
}
