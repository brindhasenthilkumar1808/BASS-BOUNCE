import { WORLD } from "../world/coordinates.js";

const levels = {
  "neon-groove": {
    name: "FIRST DROP",
    bpm: 110,
    spawn: { x: 86, y: 432 },
    boundaries: { left: 2, right: WORLD.width - 2, top: 62 },
    platforms: [
      { x: 0, y: WORLD.floorY, width: WORLD.width, height: WORLD.height - WORLD.floorY, ground: true },
      { x: 252, y: 366, width: 150, height: 14, ground: false },
      { x: 512, y: 276, width: 158, height: 14, ground: false },
    ],
    hazards: [
      { type: "spikes", x: 172, y: WORLD.floorY - 16, width: 72, height: 16, count: 6 },
      { type: "spikes", x: 432, y: WORLD.floorY - 16, width: 68, height: 16, count: 6 },
      { type: "spikes", x: 704, y: WORLD.floorY - 16, width: 72, height: 16, count: 6 },
    ],
    destination: { x: 832, y: WORLD.floorY - 88, width: 100, height: 88 },
  },
};

export function getLevel(id) {
  const level = levels[id];
  if (!level) throw new Error(`Unknown level: ${id}`);
  return level;
}
