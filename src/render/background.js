import { WORLD } from "../world/coordinates.js";

const STARS = [
  { x: 42, y: 58, size: 1.4, alpha: 0.55 },
  { x: 104, y: 118, size: 1, alpha: 0.35 },
  { x: 177, y: 48, size: 1.2, alpha: 0.45 },
  { x: 238, y: 154, size: 1, alpha: 0.3 },
  { x: 326, y: 91, size: 1.5, alpha: 0.5 },
  { x: 391, y: 36, size: 1, alpha: 0.35 },
  { x: 548, y: 68, size: 1.2, alpha: 0.42 },
  { x: 616, y: 143, size: 1, alpha: 0.3 },
  { x: 710, y: 42, size: 1.5, alpha: 0.5 },
  { x: 794, y: 111, size: 1, alpha: 0.36 },
  { x: 884, y: 64, size: 1.3, alpha: 0.48 },
  { x: 925, y: 166, size: 1, alpha: 0.32 },
  { x: 73, y: 198, size: 1, alpha: 0.28 },
  { x: 289, y: 209, size: 1.1, alpha: 0.35 },
  { x: 452, y: 126, size: 1, alpha: 0.32 },
  { x: 663, y: 204, size: 1.2, alpha: 0.3 },
  { x: 846, y: 218, size: 1, alpha: 0.34 },
];

const SKYLINE = [
  { x: 0, width: 54, height: 74 },
  { x: 72, width: 38, height: 48 },
  { x: 132, width: 68, height: 88 },
  { x: 226, width: 46, height: 57 },
  { x: 292, width: 74, height: 72 },
  { x: 389, width: 48, height: 45 },
  { x: 527, width: 54, height: 59 },
  { x: 601, width: 79, height: 84 },
  { x: 705, width: 46, height: 48 },
  { x: 774, width: 66, height: 74 },
  { x: 864, width: 52, height: 55 },
  { x: 932, width: 50, height: 93 },
];

const skyGradientCache = new WeakMap();

export function drawBackground(context, beatPulse) {
  let sky = skyGradientCache.get(context);
  if (!sky) {
    sky = context.createLinearGradient(0, 0, 0, WORLD.height);
    sky.addColorStop(0, "#0b1022");
    sky.addColorStop(0.52, "#15152d");
    sky.addColorStop(1, "#101126");
    skyGradientCache.set(context, sky);
  }
  context.fillStyle = sky;
  context.fillRect(0, 0, WORLD.width, WORLD.height);

  const cyanBloom = context.createRadialGradient(296, 260, 12, 296, 260, 420);
  cyanBloom.addColorStop(0, `rgba(51, 217, 221, ${0.1 + beatPulse * 0.035})`);
  cyanBloom.addColorStop(1, "rgba(51, 217, 221, 0)");
  context.fillStyle = cyanBloom;
  context.fillRect(0, 0, WORLD.width, WORLD.height);

  const pinkBloom = context.createRadialGradient(730, 303, 4, 730, 303, 390);
  pinkBloom.addColorStop(0, `rgba(255, 74, 185, ${0.085 + beatPulse * 0.04})`);
  pinkBloom.addColorStop(1, "rgba(255, 74, 185, 0)");
  context.fillStyle = pinkBloom;
  context.fillRect(0, 0, WORLD.width, WORLD.height);

  drawStars(context);
  drawSkyline(context);
  drawOrbit(context, beatPulse);
  drawFloorGrid(context);
}

function drawStars(context) {
  context.save();
  for (const star of STARS) {
    context.globalAlpha = star.alpha;
    context.fillStyle = "#d5e8ff";
    context.beginPath();
    context.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawSkyline(context) {
  context.save();
  context.fillStyle = "rgba(11, 16, 36, 0.48)";
  for (const building of SKYLINE) {
    const top = 260 - building.height;
    context.fillRect(building.x, top, building.width, building.height);
    context.fillStyle = "rgba(102, 245, 225, 0.18)";
    for (let windowY = top + 12; windowY < 252; windowY += 13) {
      context.fillRect(building.x + 8, windowY, 2, 3);
      if (building.width > 48) context.fillRect(building.x + 20, windowY, 2, 3);
    }
    context.fillStyle = "rgba(11, 16, 36, 0.48)";
  }
  context.restore();
}

function drawOrbit(context, beatPulse) {
  context.save();
  context.translate(480, 260);
  context.strokeStyle = `rgba(133, 129, 210, ${0.12 + beatPulse * 0.035})`;
  context.lineWidth = 1;
  for (const radius of [92, 136, 182]) {
    context.beginPath();
    context.ellipse(0, 0, radius, radius * 0.34, 0, Math.PI, Math.PI * 2);
    context.stroke();
  }
  context.restore();
}

function drawFloorGrid(context) {
  const horizonY = 258;
  context.save();
  context.strokeStyle = "rgba(139, 151, 208, 0.11)";
  context.lineWidth = 1;
  for (let index = -12; index <= 12; index += 1) {
    context.beginPath();
    context.moveTo(480 + index * 8, horizonY);
    context.lineTo(480 + index * 52, WORLD.height);
    context.stroke();
  }
  for (const y of [267, 281, 301, 331, 373, 431, 510]) {
    context.globalAlpha = y > 400 ? 0.45 : 0.8;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(WORLD.width, y);
    context.stroke();
  }
  context.restore();
}
