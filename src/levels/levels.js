import { WORLD } from "../world/coordinates.js";

const levels = {
  "neon-groove": {
    name: "NEON GROOVE",
    bpm: 110,
    spawn: { x: 92, y: 432 },
    boundaries: { left: 2, right: WORLD.width - 2, top: 62 },
    platforms: [
      { x: 0, y: WORLD.floorY, width: WORLD.width, height: WORLD.height - WORLD.floorY, ground: true },
      { x: 264, y: 376, width: 148, height: 14, ground: false },
      { x: 482, y: 304, width: 142, height: 14, ground: false },
      { x: 696, y: 368, width: 156, height: 14, ground: false },
    ],
    hazards: [
      { type: "spikes", x: 198, y: WORLD.floorY - 16, width: 48, height: 16, count: 4 },
      { type: "spikes", x: 638, y: WORLD.floorY - 16, width: 48, height: 16, count: 4 },
      { type: "spikes", x: 872, y: WORLD.floorY - 16, width: 48, height: 16, count: 4 },
    ],
  },
};

export function getLevel(id) {
  const level = levels[id];
  if (!level) throw new Error(`Unknown level: ${id}`);
  return level;
}
