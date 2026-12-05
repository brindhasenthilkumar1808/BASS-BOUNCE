export const LEVEL_COMPLETED_EVENT = "bassbounce:level-completed";

export function createLevelProgression(level, eventTarget = new EventTarget()) {
  if (!Array.isArray(level.objectives)) {
    throw new Error(`Level ${level.id} must define objectives.`);
  }

  const ids = new Set();
  const objectives = level.objectives.map((objective) => {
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
      return { ...objective, landedPlatforms: new Set() };
    }

    throw new Error(`Unknown objective type in level ${level.id}: ${objective.type}`);
  });
  let completed = false;

  function isObjectiveComplete(objective) {
    return objective.type === "pulse-launches"
      ? objective.count >= objective.target
      : objective.platformIds.every((platformId) => objective.landedPlatforms.has(platformId));
  }

  function objectivesComplete() {
    return objectives.every(isObjectiveComplete);
  }

  function getProgress() {
    return objectives.map((objective) => {
      const current = objective.type === "pulse-launches"
        ? Math.min(objective.count, objective.target)
        : objective.landedPlatforms.size;
      const target = objective.type === "pulse-launches"
        ? objective.target
        : objective.platformIds.length;
      return {
        id: objective.id,
        label: objective.label,
        current,
        target,
        complete: isObjectiveComplete(objective),
      };
    });
  }

  function reset() {
    completed = false;
    for (const objective of objectives) {
      if (objective.type === "pulse-launches") objective.count = 0;
      else objective.landedPlatforms.clear();
    }
  }

  return {
    recordPulseLaunch() {
      if (completed) return;
      for (const objective of objectives) {
        if (objective.type === "pulse-launches") objective.count += 1;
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
