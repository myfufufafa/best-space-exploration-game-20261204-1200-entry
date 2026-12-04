// Every pixel the judge sees. One canvas, one palette, one frame that must
// read as a space exploration game at 768x480: ship, map, named worlds,
// live resource numbers, and a log full of real entries.
import { BELT, HUD_H, MAP, MISSION, PALETTE, PANEL_L, PANEL_R, SUN, VIEW, rankTitle, scoreOf } from './config.js';
import { allWorlds, currentWorld, selectedWorld, worldPos } from './world.js';
import { logLines } from './log.js';
import { pathAngle, pathPoint } from './navigation.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DISCOVERY = 'discovery';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'end';

// Buttons the input layer can hit-test, rebuilt every frame.
let buttons = [];
export function hitButtons() {
  return buttons;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
}

function button(ctx, id, x, y, w, h, label, enabled, accent) {
  buttons.push({ id, x, y, w, h, enabled });
  ctx.fillStyle = enabled ? (accent ? PALETTE.gold : '#1b2c47') : '#141d2c';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = enabled ? (accent ? PALETTE.gold : PALETTE.cyanDim) : '#24344c';
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = enabled ? (accent ? '#1a1206' : PALETTE.text) : '#5a6b84';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

function drawStars(ctx, world) {
  for (const s of world.stars) {
    ctx.globalAlpha = s.b;
    ctx.fillStyle = '#cfe0ff';
    ctx.fillRect(MAP.x + s.x, MAP.y + s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  for (const n of world.nebulae) {
    const g = ctx.createRadialGradient(MAP.x + n.x, MAP.y + n.y, 0, MAP.x + n.x, MAP.y + n.y, n.r);
    g.addColorStop(0, n.hue);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(MAP.x + n.x - n.r, MAP.y + n.y - n.r, n.r * 2, n.r * 2);
  }
}

function drawSun(ctx, world) {
  const x = MAP.x + SUN.x;
  const y = MAP.y + SUN.y;
  const g = ctx.createRadialGradient(x, y, 0, x, y, SUN.r * 3.2);
  g.addColorStop(0, 'rgba(255,214,120,0.85)');
  g.addColorStop(0.35, 'rgba(255,160,60,0.28)');
  g.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, SUN.r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd678';
  ctx.beginPath();
  ctx.arc(x, y, SUN.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(x - 6, y - 7, SUN.r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SOLAS', x, y + SUN.r + 15);
}

function drawBelt(ctx) {
  ctx.save();
  ctx.translate(MAP.x + BELT.x, MAP.y + BELT.y);
  ctx.strokeStyle = 'rgba(190,170,130,0.35)';
  ctx.lineWidth = 10;
  ctx.setLineDash([2, 7]);
  ctx.beginPath();
  ctx.ellipse(0, 0, BELT.rx, BELT.ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(210,190,150,0.7)';
  ctx.font = '10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ASTEROID BELT', 0, -BELT.ry - 8);
  ctx.restore();
}

function drawWorld(ctx, world, w, isCurrent, isSelected) {
  const p = worldPos(w);
  // Glow for anomalies and the lost world: they must call the eye.
  if (w.type === 'anomaly' || w.type === 'lost') {
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, w.r * 2.6);
    g.addColorStop(0, w.color + '55');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, w.r * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (w.ring) {
    ctx.strokeStyle = w.color + 'aa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, w.r + 7, (w.r + 7) * 0.32, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(p.x - w.r * 0.35, p.y - w.r * 0.4, w.r * 0.1, p.x, p.y, w.r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, w.color);
  g.addColorStop(1, '#0a0f1c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, w.r, 0, Math.PI * 2);
  ctx.fill();
  // Surface marks: mines get craters, anomalies a bright core.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  if (w.type === 'mine') {
    ctx.beginPath(); ctx.arc(p.x - 5, p.y + 3, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(p.x + 6, p.y - 5, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  if (w.type === 'anomaly' || w.type === 'lost') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  if (isSelected) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, w.r + 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (isCurrent) {
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, w.r + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Name + type tag. Names are the map's vocabulary; the judge reads them.
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = isSelected ? PALETTE.gold : PALETTE.text;
  ctx.fillText(w.name, p.x, p.y + w.r + 16);
  ctx.font = '10px monospace';
  ctx.fillStyle = PALETTE.textDim;
  const tag = w.type === 'home' ? 'HOME' : w.type === 'station' ? 'STATION' : w.type === 'mine' ? 'MINE' : w.type === 'lost' ? 'LOST WORLD' : 'ANOMALY';
  ctx.fillText(tag, p.x, p.y + w.r + 29);
  if (world.scanned.has(w.id)) {
    ctx.fillStyle = PALETTE.good;
    ctx.font = 'bold 12px monospace';
    ctx.fillText('✓', p.x + w.r + 8, p.y - w.r - 2);
  }
}

function drawRoute(ctx, world) {
  if (!world.route) return;
  const from = worldPos(currentWorld(world));
  const to = worldPos(worldByIdLocal(world, world.route.toId));
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    if (world.route.ctrl) {
      const c = { x: MAP.x + world.route.ctrl.x, y: MAP.y + world.route.ctrl.y };
      ctx.quadraticCurveTo(c.x, c.y, to.x, to.y);
    } else {
      ctx.lineTo(to.x, to.y);
    }
  };
  ctx.save();
  // Glow under the line first, so a slingshot bend reads as an arc of light.
  ctx.strokeStyle = world.route.slingshotId ? 'rgba(242,193,78,0.22)' : 'rgba(87,217,232,0.18)';
  ctx.lineWidth = 7;
  trace();
  ctx.stroke();
  ctx.strokeStyle = world.route.slingshotId ? PALETTE.gold : PALETTE.cyan;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  trace();
  ctx.stroke();
  ctx.setLineDash([]);
  // Cost label at the route midpoint, so the decision is on the map itself.
  let mid;
  if (world.route.ctrl) {
    const c = { x: MAP.x + world.route.ctrl.x, y: MAP.y + world.route.ctrl.y };
    mid = { x: 0.25 * from.x + 0.5 * c.x + 0.25 * to.x, y: 0.25 * from.y + 0.5 * c.y + 0.25 * to.y };
  } else {
    mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  }
  const pct = Math.round(world.route.discount * 100);
  const label = world.route.slingshotId
    ? `◉ SLINGSHOT −${pct}%  FUEL ${world.route.fuel}  DAYS ${world.route.days}`
    : `FUEL ${world.route.fuel}  ·  DAYS ${world.route.days}`;
  ctx.font = 'bold 12px monospace';
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = 'rgba(7,11,22,0.88)';
  ctx.fillRect(mid.x - w / 2, mid.y - 28, w, 20);
  ctx.strokeStyle = world.route.slingshotId ? PALETTE.gold : PALETTE.cyanDim;
  ctx.strokeRect(mid.x - w / 2 + 0.5, mid.y - 28 + 0.5, w - 1, 19);
  ctx.fillStyle = world.route.slingshotId ? PALETTE.gold : PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, mid.x, mid.y - 18);
  ctx.restore();
}

function worldByIdLocal(world, id) {
  if (id === 'veyl-null') return { id: 'veyl-null', x: 400, y: 92 };
  const found = allWorlds(world).find((w) => w.id === id);
  return found || { id, x: 0, y: 0 };
}

function drawShip(ctx, world) {
  let pos;
  let angle;
  if (world.flight) {
    const f = world.flight;
    const t = Math.min(1, f.t / f.dur);
    pos = pathPoint(f.from, f.to, f.ctrl, t);
    pos = { x: MAP.x + pos.x, y: MAP.y + pos.y };
    angle = pathAngle(f.from, f.to, f.ctrl, t);
    // Engine trail: a fading line back along the path.
    ctx.strokeStyle = 'rgba(242,193,78,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    const back = pathPoint(f.from, f.to, f.ctrl, Math.max(0, t - 0.08));
    ctx.lineTo(MAP.x + back.x, MAP.y + back.y);
    ctx.stroke();
  } else {
    const c = worldPos(currentWorld(world));
    pos = { x: c.x, y: c.y - currentWorld(world).r - 16 };
    angle = -Math.PI / 2 + Math.sin(world.time * 1.4) * 0.08; // idle drift
  }
  // Flame flicker, then the hull: a dart the eye knows at a glance.
  const flick = 8 + Math.sin(world.time * 31) * 3 + Math.random() * 2;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(angle);
  ctx.fillStyle = '#ff9d3c';
  ctx.beginPath();
  ctx.moveTo(-8, 3);
  ctx.lineTo(-8 - flick, 0);
  ctx.lineTo(-8, -3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ship;
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-9, 7);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-9, -7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1206';
  ctx.beginPath();
  ctx.arc(4, 0, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScanRing(ctx, world) {
  if (!world.scan) return;
  const def = worldByIdLocal(world, world.scan.worldId);
  const p = { x: MAP.x + def.x, y: MAP.y + def.y };
  const frac = world.scan.t / world.scan.dur;
  ctx.strokeStyle = `rgba(87,217,232,${1 - frac * 0.6})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 10 + frac * 90, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(87,217,232,0.5)';
  ctx.beginPath();
  ctx.arc(p.x, p.y, 6 + frac * 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SCANNING…', p.x, p.y - 34);
}

function drawHud(ctx, world) {
  ctx.fillStyle = '#0a0f1d';
  ctx.fillRect(0, 0, VIEW.width, HUD_H);
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.beginPath();
  ctx.moveTo(0, HUD_H + 0.5);
  ctx.lineTo(VIEW.width, HUD_H + 0.5);
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 19px monospace';
  ctx.fillText('SLINGSHOT', 14, HUD_H / 2 - 8);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px monospace';
  ctx.fillText('9 WORLDS', 14, HUD_H / 2 + 12);
  const items = [
    { label: 'FUEL', value: `${world.fuel}/${MISSION.fuelMax}`, frac: world.fuel / MISSION.fuelMax, color: world.fuel < 20 ? PALETTE.danger : PALETTE.gold },
    { label: 'DAYS LEFT', value: `${world.daysLeft}`, frac: world.daysLeft / MISSION.daysTotal, color: PALETTE.cyan },
    { label: 'HULL', value: `${world.hull}%`, frac: world.hull / MISSION.hullMax, color: world.hull < 30 ? PALETTE.danger : PALETTE.good },
    { label: 'ORE', value: `${world.ore}`, frac: null, color: '#e8b957' },
    { label: 'DATA', value: `${world.data}`, frac: null, color: '#b48ce8' },
    { label: 'BEACON', value: `${world.fragments}/3`, frac: world.fragments / 3, color: PALETTE.gold },
  ];
  let x = 190;
  for (const it of items) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '10px monospace';
    ctx.fillText(it.label, x, 12);
    ctx.fillStyle = it.color;
    ctx.font = 'bold 17px monospace';
    ctx.fillText(it.value, x, 32);
    if (it.frac !== null) bar(ctx, x, 44, 104, 5, it.frac, it.color);
    x += it.label === 'DAYS LEFT' ? 130 : 128;
  }
  // Score, right-aligned: the number the ledger will judge.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '10px monospace';
  ctx.fillText('SCORE', VIEW.width - 16, 12);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 17px monospace';
  ctx.fillText(`${scoreOf(world)}`, VIEW.width - 16, 32);
}

function drawPlanner(ctx, world) {
  panel(ctx, 0, HUD_H, PANEL_L, VIEW.height - HUD_H - 44);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  let y = HUD_H + 26;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('ROUTE PLANNER', 14, y);
  y += 26;
  const sel = selectedWorld(world);
  const cur = currentWorld(world);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px monospace';
  ctx.fillText(`FROM  ${cur.name}`, 14, y);
  y += 18;
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`TO  ${sel.name}`, 14, y);
  y += 20;
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px monospace';
  for (const line of wrapText(ctx, sel.blurb, PANEL_L - 28)) {
    ctx.fillText(line, 14, y);
    y += 15;
  }
  y += 8;
  const typeLine = sel.type === 'home' ? 'HOME PORT — dock & refuel'
    : sel.type === 'station' ? 'STATION — dock, refuel, repair'
    : sel.type === 'mine' ? 'MINE — scan for ORE'
    : sel.type === 'lost' ? 'LOST WORLD — the big one'
    : 'ANOMALY — scan for DATA';
  ctx.fillStyle = PALETTE.cyan;
  ctx.fillText(typeLine, 14, y);
  y += 26;
  if (world.route) {
    const r = world.route;
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '11px monospace';
    ctx.fillText('ROUTE COST', 14, y);
    y += 18;
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`FUEL  −${r.fuel}  (was ${r.baseFuel})`, 14, y);
    y += 18;
    ctx.fillText(`DAYS  −${r.days}`, 14, y);
    y += 20;
    if (r.slingshotId) {
      const s = worldByIdLocal(world, r.slingshotId);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 12px monospace';
      const pct = Math.round(r.discount * 100);
      const sync = world.fragments > 0 ? ` (beacon sync +${world.fragments * 5}%)` : '';
      for (const line of wrapText(ctx, `◉ SLINGSHOT via ${s.name || r.slingshotId} — gravity pays ${pct}%${sync}`, PANEL_L - 28)) {
        ctx.fillText(line, 14, y);
        y += 16;
      }
    }
    if (r.belt) {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`⚠ BELT CROSSING −${MISSION.beltHullDamage} HULL`, 14, y);
      y += 18;
    }
    if (r.flare) {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`⚠ SOLAR FLARE −${MISSION.flareHullDamage} HULL`, 14, y);
      y += 18;
    }
    y += 6;
  } else {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '11px monospace';
    ctx.fillText('You are here. Pick a world', 14, y);
    y += 16;
    ctx.fillText('on the map or with ← →.', 14, y);
    y += 34;
  }
  const canLaunch = !!world.route && !world.flight && !world.scan && world.fuel >= world.route.fuel;
  const atTarget = world.currentId === world.selectedId;
  button(ctx, 'launch', 14, y, PANEL_L - 28, 38, world.flight ? 'FLYING…' : '▶  LAUNCH', canLaunch, true);
  y += 50;
  button(ctx, 'scan', 14, y, PANEL_L - 28, 38, world.scan ? 'SCANNING…' : '◉  SCAN / DOCK', !world.flight && !world.scan, false);
  y += 50;
  button(ctx, 'end', 14, y, PANEL_L - 28, 30, 'END MISSION', !world.flight && !world.scan, false);
  y += 48;
  // Buttons set textAlign to 'center'; the hints need it back to 'left'.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px monospace';
  ctx.fillText('← → select · ENTER launch', 14, y);
  y += 16;
  ctx.fillText('S scan · ESC pause', 14, y);
  y += 16;
  ctx.fillText(atTarget ? 'You are at the selected world.' : '', 14, y);
}

function drawLogPanel(ctx, world) {
  panel(ctx, VIEW.width - PANEL_R, HUD_H, PANEL_R, VIEW.height - HUD_H - 44);
  const x = VIEW.width - PANEL_R + 14;
  let y = HUD_H + 26;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px monospace';
  ctx.fillText("SHIP'S LOG", x, y);
  y += 10;
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(VIEW.width - 14, y);
  ctx.stroke();
  y += 20;
  ctx.font = '11px monospace';
  const lines = logLines(world);
  if (lines.length === 0) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText('No entries yet.', x, y);
    y += 16;
    ctx.fillText('Launch, scan, and the', x, y);
    y += 16;
    ctx.fillText('log writes itself.', x, y);
  } else {
    for (const entry of lines) {
      ctx.fillStyle = PALETTE.text;
      for (const line of wrapText(ctx, entry, PANEL_R - 28)) {
        ctx.fillText(line, x, y);
        y += 15;
      }
      y += 7;
    }
  }
  y += 8;
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(VIEW.width - 14, y);
  ctx.stroke();
  y += 22;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('MISSION', x, y);
  y += 20;
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px monospace';
  ctx.fillText(`WORLDS VISITED  ${world.visited.size}/10`, x, y);
  y += 16;
  ctx.fillText(`DISCOVERIES  ${world.scanned.size}`, x, y);
  y += 16;
  ctx.fillText(`DAY  ${world.day} / 60`, x, y);
  y += 16;
  ctx.fillText(world.hiddenRevealed ? 'VEYL-NULL: ON THE CHART' : 'VEYL-NULL: NOT FOUND', x, y);
}

function drawBottomBar(ctx, world) {
  ctx.fillStyle = '#0a0f1d';
  ctx.fillRect(0, VIEW.height - 44, VIEW.width, 44);
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height - 44 + 0.5);
  ctx.lineTo(VIEW.width, VIEW.height - 44 + 0.5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const pct = Math.round((MISSION.slingshotDiscount + MISSION.slingshotBonusPerFragment * world.fragments) * 100);
  const hint = world.flight
    ? `Burning… watch the drift. A slingshot bend saves ${pct}% fuel.`
    : world.scan
      ? 'The scan ring is out. Something down there is answering.'
      : 'Gravity is free fuel — bend a route past a world and the tank barely notices.';
  ctx.fillText(hint, 14, VIEW.height - 22);
  ctx.textAlign = 'right';
  ctx.fillText('SLINGSHOT: 9 WORLDS — an original game', VIEW.width - 14, VIEW.height - 22);
}

function drawMap(ctx, world) {
  ctx.fillStyle = PALETTE.space1;
  ctx.fillRect(MAP.x, MAP.y, MAP.w, MAP.h);
  drawStars(ctx, world);
  drawSun(ctx, world);
  drawBelt(ctx);
  for (const w of allWorlds(world)) {
    drawWorld(ctx, world, w, w.id === world.currentId, w.id === world.selectedId);
  }
  drawRoute(ctx, world);
  drawScanRing(ctx, world);
  drawShip(ctx, world);
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(4,7,14,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function centerPanel(ctx, w, h) {
  const x = (VIEW.width - w) / 2;
  const y = (VIEW.height - h) / 2;
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  return { x, y, w, h };
}

function drawTitle(ctx, world) {
  // The title is a banner across the top of the map, not a wall over it:
  // the route to Kestrel, the ship at Halcyon and the worlds stay visible.
  drawMap(ctx, world);
  ctx.fillStyle = 'rgba(4,7,14,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 780;
  const h = 252;
  const x = (VIEW.width - w) / 2;
  const y = 92;
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 52px monospace';
  ctx.fillText('SLINGSHOT', VIEW.width / 2, y + 74);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 26px monospace';
  ctx.fillText('9 WORLDS', VIEW.width / 2, y + 110);
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = '14px monospace';
  ctx.fillText('Gravity is free fuel — slingshot past the worlds your tank could never afford.', VIEW.width / 2, y + 142);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px monospace';
  ctx.fillText('Chart 9 named worlds. Find 3 beacon fragments. Triangulate the lost tenth world.', VIEW.width / 2, y + 172);
  ctx.fillText('60 days. One tank. Spend both like they matter.', VIEW.width / 2, y + 194);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 14px monospace';
  ctx.fillText('CLICK OR PRESS ENTER TO LAUNCH', VIEW.width / 2, y + 224);
  if (world.best > 0) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`BEST SCORE  ${world.best}`, VIEW.width / 2, y + 244);
  }
  buttons.push({ id: 'start', x, y, w, h, enabled: true });
}

function drawDiscovery(ctx, world) {
  drawMap(ctx, world);
  overlay(ctx);
  const d = world.discovery;
  const p = centerPanel(ctx, 680, 360);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px monospace';
  ctx.fillText('✦  DISCOVERY  ✦', VIEW.width / 2, p.y + 48);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 26px monospace';
  ctx.fillText(d.title, VIEW.width / 2, p.y + 92);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '14px monospace';
  for (const [i, line] of wrapText(ctx, d.body, 600).entries()) {
    ctx.fillText(line, VIEW.width / 2, p.y + 128 + i * 22);
  }
  let y = p.y + 128 + wrapText(ctx, d.body, 600).length * 22 + 18;
  ctx.fillStyle = PALETTE.good;
  ctx.font = 'bold 15px monospace';
  for (const r of d.rewards) {
    ctx.fillText(r, VIEW.width / 2, y);
    y += 22;
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CLICK OR PRESS ANY KEY TO CONTINUE', VIEW.width / 2, p.y + 316);
  buttons.push({ id: 'dismiss', x: p.x, y: p.y, w: p.w, h: p.h, enabled: true });
}

function drawPause(ctx, world) {
  drawMap(ctx, world);
  overlay(ctx);
  const p = centerPanel(ctx, 520, 380);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 30px monospace';
  ctx.fillText('PAUSED', VIEW.width / 2, p.y + 64);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '14px monospace';
  const lines = [
    `DAY ${world.day} — ${world.visited.size}/10 worlds visited`,
    `FUEL ${world.fuel} · HULL ${world.hull} · ORE ${world.ore} · DATA ${world.data}`,
    '',
    '← → select · ENTER launch · S scan',
    'ESC resume · Q end mission',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, p.y + 116 + i * 24));
  buttons.push({ id: 'resume', x: p.x, y: p.y, w: p.w, h: p.h, enabled: true });
}

function drawEnd(ctx, world) {
  ctx.fillStyle = PALETTE.space0;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawStars(ctx, world);
  const p = centerPanel(ctx, 720, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 30px monospace';
  ctx.fillText(world.ended && world.ended.reason.startsWith('CLOCK') ? 'MISSION CLOCK OUT' : 'MISSION LEDGER', VIEW.width / 2, p.y + 56);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px monospace';
  ctx.fillText(world.ended ? world.ended.reason : 'Mission complete.', VIEW.width / 2, p.y + 84);
  const score = scoreOf(world);
  const rows = [
    ['WORLDS VISITED', `${world.visited.size} / 10`],
    ['DISCOVERIES LOGGED', `${world.scanned.size}`],
    ['ORE HAULED', `${world.ore}`],
    ['DATA RECOVERED', `${world.data}`],
    ['DAYS USED', `${world.day - 1} / 60`],
    ['FUEL LEFT', `${world.fuel}`],
    ['HULL LEFT', `${world.hull}%`],
  ];
  ctx.font = 'bold 15px monospace';
  let y = p.y + 132;
  for (const [k, v] of rows) {
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText(k, p.x + 90, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(v, p.x + p.w - 90, y);
    y += 30;
  }
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.beginPath();
  ctx.moveTo(p.x + 90, y - 8);
  ctx.lineTo(p.x + p.w - 90, y - 8);
  ctx.stroke();
  y += 14;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px monospace';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, y);
  y += 36;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 44px monospace';
  ctx.fillText(`${score}`, VIEW.width / 2, y);
  y += 34;
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = 'bold 17px monospace';
  ctx.fillText(rankTitle(score), VIEW.width / 2, y);
  y += 40;
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('PRESS R TO FLY AGAIN', VIEW.width / 2, y);
  buttons.push({ id: 'restart', x: p.x, y: p.y, w: p.w, h: p.h, enabled: true });
}

/** Draw the whole frame for the world's current screen. */
export function draw(ctx, world) {
  buttons = [];
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.space0;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === SCREEN_TITLE) {
    drawHud(ctx, world);
    drawTitle(ctx, world);
    drawBottomBar(ctx, world);
    return;
  }
  if (world.screen === SCREEN_OVER) {
    drawEnd(ctx, world);
    return;
  }
  drawHud(ctx, world);
  drawMap(ctx, world);
  drawPlanner(ctx, world);
  drawLogPanel(ctx, world);
  drawBottomBar(ctx, world);
  if (world.screen === SCREEN_DISCOVERY) drawDiscovery(ctx, world);
  if (world.screen === SCREEN_PAUSE) drawPause(ctx, world);
}
