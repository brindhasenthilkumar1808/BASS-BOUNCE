export function createHazardRuntime(hazards) {
  const runtime = hazards.map((hazard) => ({
    ...hazard,
    startX: hazard.x,
    startY: hazard.y,
    previousX: hazard.x,
    previousY: hazard.y,
    previousBounds: { ...hazard },
  }));
  for (const hazard of runtime) {
    if (!hazard.motion) continue;
    const { axis, min, max, speed, phase = 0 } = hazard.motion;
    if ((axis !== "x" && axis !== "y")
      || !Number.isFinite(min)
      || !Number.isFinite(max)
      || max < min
      || !Number.isFinite(speed)
      || speed <= 0
      || !Number.isFinite(phase)) {
      throw new Error(`Invalid motion configuration for hazard: ${hazard.type}`);
    }
  }
  updateHazardRuntime(runtime, 0);
  return runtime;
}

export function resetHazardRuntime(hazards) {
  for (const hazard of hazards) {
    hazard.previousX = hazard.x;
    hazard.previousY = hazard.y;
    if (hazard.previousBounds) {
      hazard.previousBounds.x = hazard.x;
      hazard.previousBounds.y = hazard.y;
    }
    hazard.x = hazard.startX;
    hazard.y = hazard.startY;
  }
  updateHazardRuntime(hazards, 0);
}

export function updateHazardRuntime(hazards, elapsed) {
  for (const hazard of hazards) {
    if (!hazard.motion) continue;

    hazard.previousX = hazard.x;
    hazard.previousY = hazard.y;
    if (hazard.previousBounds) {
      hazard.previousBounds.x = hazard.x;
      hazard.previousBounds.y = hazard.y;
    }

    const { axis, min, max, speed, phase = 0 } = hazard.motion;
    const offset = (Math.sin(elapsed * speed + phase) + 1) / 2;
    const position = min + offset * (max - min);
    if (axis === "x") hazard.x = position;
    else if (axis === "y") hazard.y = position;
    else throw new Error(`Unknown hazard motion axis: ${axis}`);
  }
}
