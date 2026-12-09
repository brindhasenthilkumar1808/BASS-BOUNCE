import { getLevel } from "./levels.js";
import { LEVEL_COMPLETED_EVENT } from "./progression.js";

export function createCampaignProgression(levelIds, eventTarget = new EventTarget()) {
  if (levelIds.length === 0) throw new Error("Campaign progression requires at least one level.");

  const unlockedLevels = new Set([levelIds[0]]);

  function onLevelCompleted(event) {
    const detail = event.detail;
    if (!detail || !Array.isArray(detail.objectives)) return;

    const levelIndex = levelIds.indexOf(detail.levelId);
    if (levelIndex < 0 || levelIndex >= levelIds.length - 1) return;

    const level = getLevel(detail.levelId);
    const verifiedObjectives = new Map(
      detail.objectives.map((objective) => [objective.id, objective.complete]),
    );
    const validCompletion = level.objectives.length === verifiedObjectives.size
      && level.objectives.every((objective) => verifiedObjectives.get(objective.id) === true);
    if (validCompletion) unlockedLevels.add(levelIds[levelIndex + 1]);
  }

  eventTarget.addEventListener(LEVEL_COMPLETED_EVENT, onLevelCompleted);

  return {
    isUnlocked(levelId) {
      return unlockedLevels.has(levelId);
    },
    dispose() {
      eventTarget.removeEventListener(LEVEL_COMPLETED_EVENT, onLevelCompleted);
    },
  };
}
