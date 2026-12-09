import { WORLD } from "../world/coordinates.js";

const levels = {
  "neon-groove": {
    id: "level-1",
    name: "FIRST DROP",
    bpm: 110,
    timeLimit: 90,
    physics: { gravity: 1650, bassPulseImpulse: 620, bassPulseCooldown: 0.42 },
    spawn: { x: 86, y: 432 },
    boundaries: { left: 2, right: WORLD.width - 2, top: 62 },
    platforms: [
      { x: 0, y: WORLD.floorY, width: WORLD.width, height: WORLD.height - WORLD.floorY, ground: true },
      { id: "step-one", x: 244, y: 366, width: 168, height: 14, ground: false },
      { id: "step-two", x: 500, y: 276, width: 174, height: 14, ground: false },
    ],
    hazards: [
      { type: "spikes", x: 164, y: WORLD.floorY - 16, width: 64, height: 16, count: 6 },
      { type: "spikes", x: 424, y: WORLD.floorY - 16, width: 62, height: 16, count: 6 },
      { type: "spikes", x: 704, y: WORLD.floorY - 16, width: 60, height: 16, count: 6 },
    ],
    destination: { x: 832, y: WORLD.floorY - 88, width: 100, height: 88 },
    objectives: [
      { id: "pulse-launches", label: "Bass pulse launches", type: "pulse-launches", target: 3 },
      {
        id: "step-landings",
        label: "Land on both steps",
        type: "platform-landings",
        platformIds: ["step-one", "step-two"],
      },
    ],
  },
  "level-2": {
    id: "level-2",
    name: "DUAL SYNC",
    bpm: 124,
    timeLimit: 75,
    physics: { gravity: 1750, bassPulseImpulse: 650, bassPulseCooldown: 0.56 },
    spawn: { x: 42, y: 432 },
    boundaries: { left: 2, right: WORLD.width - 2, top: 62 },
    platforms: [
      { x: 0, y: WORLD.floorY, width: WORLD.width, height: WORLD.height - WORLD.floorY, ground: true },
      { id: "step-one", x: 128, y: 398, width: 130, height: 14, ground: false },
      { id: "step-two", x: 314, y: 336, width: 130, height: 14, ground: false },
      { id: "target-pad", x: 500, y: 316, width: 150, height: 14, ground: false },
      { id: "exit-ledge", x: 720, y: 362, width: 130, height: 14, ground: false },
    ],
    hazards: [
      { type: "spikes", x: 270, y: WORLD.floorY - 16, width: 42, height: 16, count: 4 },
      {
        type: "moving-orb",
        x: 300,
        y: 205,
        width: 28,
        height: 28,
        motion: { axis: "x", min: 290, max: 442, speed: 1.55, phase: 0.3 },
      },
      { type: "spikes", x: 670, y: WORLD.floorY - 16, width: 42, height: 16, count: 4 },
      {
        type: "moving-orb",
        x: 790,
        y: 286,
        width: 28,
        height: 28,
        motion: { axis: "y", min: 240, max: 400, speed: 1.65, phase: 1.1 },
      },
    ],
    targets: [
      { id: "target-amber", label: "A", x: 540, y: 220, radius: 13, color: "#ffc66d" },
      { id: "target-cyan", label: "B", x: 620, y: 220, radius: 13, color: "#66f5e1" },
    ],
    destination: { x: 842, y: WORLD.floorY - 88, width: 100, height: 88 },
    objectives: [
      {
        id: "dual-pulse-targets",
        label: "Precision pulse both targets",
        type: "dual-pulse-targets",
        targetIds: ["target-amber", "target-cyan"],
        pulseRadius: 96,
        precisionWindow: 0.12,
      },
    ],
  },
};

export function getLevel(id) {
  const level = levels[id] || Object.values(levels).find((candidate) => candidate.id === id);
  if (!level) throw new Error(`Unknown level: ${id}`);
  return level;
}

export function getLevelIds() {
  return Object.values(levels).map((level) => level.id);
}
