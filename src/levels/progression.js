export const LEVEL_COMPLETED_EVENT = "bassbounce:level-completed";

export function createLevelProgression(level, eventTarget = new EventTarget()) {
  if (!Array.isArray(level.objectives)) {
    throw new Error(`Level ${level.id} must define objectives.`);
  }

  const platformIds = new Set();
  for (const platform of level.platforms) {
    if (!platform.id) continue;
    if (platformIds.has(platform.id)) {
      throw new Error(`Duplicate platform id in level ${level.id}: ${platform.id}`);
    }
    platformIds.add(platform.id);
  }

  const targetIds = new Set();
  for (const target of level.targets || []) {
    if (!target.id || !target.label || !Number.isFinite(target.x) || !Number.isFinite(target.y)
      || !Number.isFinite(target.radius) || target.radius <= 0) {
      throw new Error(`Level ${level.id} targets require an id, label, position, and radius.`);
    }
    if (targetIds.has(target.id)) {
      throw new Error(`Duplicate target id in level ${level.id}: ${target.id}`);
    }
    targetIds.add(target.id);
  }
  const ids = new Set();
  const objectives = level.objectives.map((objective) => {
    if (!objective.id || !objective.label) {
      throw new Error(`Level ${level.id} objectives require an id and label.`);
    }
    if (ids.has(objective.id)) {
      throw new Error(`Duplicate objective id in level ${level.id}: ${objective.id}`);
    }
    ids.add(objective.id);

    if (objective.type === "pulse-launches") {
      if (!Number.isInteger(objective.target) || objective.target < 1) {
        throw new Error(`Objective ${objective.id} requires a positive pulse target.`);
      }
      return { ...objective, count: 0 };
    }

    if (objective.type === "platform-landings") {
      if (!Array.isArray(objective.platformIds) || objective.platformIds.length === 0) {
        throw new Error(`Objective ${objective.id} requires platform ids.`);
      }
      if (new Set(objective.platformIds).size !== objective.platformIds.length) {
        throw new Error(`Objective ${objective.id} contains duplicate platform ids.`);
      }
      for (const platformId of objective.platformIds) {
        if (!platformIds.has(platformId)) {
          throw new Error(`Objective ${objective.id} references unknown platform: ${platformId}`);
        }
      }
      return { ...objective, landedPlatforms: new Set() };
    }

    if (objective.type === "dual-pulse-targets") {
      if (!Array.isArray(objective.targetIds) || objective.targetIds.length < 2) {
        throw new Error(`Objective ${objective.id} requires at least two targets.`);
      }
      if (new Set(objective.targetIds).size !== objective.targetIds.length) {
        throw new Error(`Objective ${objective.id} contains duplicate target ids.`);
      }
      if (!Number.isFinite(objective.pulseRadius) || objective.pulseRadius <= 0) {
        throw new Error(`Objective ${objective.id} requires a positive pulse radius.`);
      }
      if (!Number.isFinite(objective.precisionWindow) || objective.precisionWindow <= 0) {
        throw new Error(`Objective ${objective.id} requires a positive precision window.`);
      }
      for (const targetId of objective.targetIds) {
        if (!targetIds.has(targetId)) {
          throw new Error(`Objective ${objective.id} references unknown target: ${targetId}`);
        }
      }
      return {
        ...objective,
        targetStates: new Map(objective.targetIds.map((targetId) => [targetId, "inactive"])),
        lastFailure: "",
      };
    }

    throw new Error(`Unknown objective type in level ${level.id}: ${objective.type}`);
  });
  let completed = false;

  function isObjectiveComplete(objective) {
    if (objective.type === "pulse-launches") return objective.count >= objective.target;
    if (objective.type === "platform-landings") {
      return objective.platformIds.every((platformId) => objective.landedPlatforms.has(platformId));
    }
    return objective.targetIds.every((targetId) => objective.targetStates.get(targetId) === "activated");
  }

  function objectivesComplete() {
    return objectives.every(isObjectiveComplete);
  }

  function getProgress() {
    return objectives.map((objective) => {
      const current = objective.type === "pulse-launches"
        ? Math.min(objective.count, objective.target)
        : objective.type === "platform-landings"
          ? objective.landedPlatforms.size
          : [...objective.targetStates.values()].filter((state) => state === "activated").length;
      const target = objective.type === "pulse-launches"
        ? objective.target
        : objective.type === "platform-landings"
          ? objective.platformIds.length
          : objective.targetIds.length;
      return {
        id: objective.id,
        label: objective.label,
        current,
        target,
        complete: isObjectiveComplete(objective),
        failure: objective.lastFailure || "",
        targets: objective.type === "dual-pulse-targets"
          ? objective.targetIds.map((targetId) => ({
            id: targetId,
            state: objective.targetStates.get(targetId),
          }))
          : [],
      };
    });
  }

  function reset() {
    completed = false;
    for (const objective of objectives) {
      if (objective.type === "pulse-launches") objective.count = 0;
      else if (objective.type === "platform-landings") objective.landedPlatforms.clear();
      else {
        for (const targetId of objective.targetIds) objective.targetStates.set(targetId, "inactive");
        objective.lastFailure = "";
      }
    }
  }

  return {
    recordPulseLaunch(x, y, elapsed = 0, bpm = 60) {
      if (completed) return;
      for (const objective of objectives) {
        if (objective.type === "pulse-launches") objective.count += 1;
        if (objective.type === "dual-pulse-targets") {
          const targets = objective.targetIds.map((targetId) => (
            level.targets.find((target) => target.id === targetId)
          ));
          const beatTime = 60 / bpm;
          const distanceFromBeat = Math.min(elapsed % beatTime, beatTime - (elapsed % beatTime));
          const precise = distanceFromBeat <= objective.precisionWindow;
          const hitTargets = targets.filter((target) => (
            Math.hypot(target.x - x, target.y - y) <= objective.pulseRadius
          ));
          if (precise && hitTargets.length === targets.length) {
            for (const target of hitTargets) objective.targetStates.set(target.id, "activated");
            objective.lastFailure = "";
          } else {
            objective.lastFailure = precise
              ? "Move to the center so one pulse reaches both targets."
              : "Pulse on the beat to activate both targets.";
          }
        }
      }
    },
    recordPlatformLanding(platformId) {
      if (completed) return;
      for (const objective of objectives) {
        if (objective.type === "platform-landings"
          && objective.platformIds.includes(platformId)) {
          objective.landedPlatforms.add(platformId);
        }
      }
    },
    getActivatedTargetIds() {
      return new Set(objectives.flatMap((objective) => (
        objective.type === "dual-pulse-targets"
          ? new Set([...objective.targetStates]
            .filter(([, state]) => state === "activated")
            .map(([targetId]) => targetId))
          : []
      )));
    },
    objectivesComplete,
    getProgress,
    activateDestination() {
      if (completed || !objectivesComplete()) return false;
      completed = true;
      eventTarget.dispatchEvent(new CustomEvent(LEVEL_COMPLETED_EVENT, {
        detail: { levelId: level.id, objectives: getProgress() },
      }));
      return true;
    },
    reset,
    get completed() {
      return completed;
    },
  };
}
