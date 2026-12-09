import { getLevel } from "./levels.js";
import { LEVEL_COMPLETED_EVENT } from "./progression.js";

export const CAMPAIGN_PROGRESS_KEY = "bass-bounce:campaign-progress:v1";

export function createCampaignProgression(levelIds, host = globalThis) {
  if (!Array.isArray(levelIds) || levelIds.length === 0) {
    throw new Error("Campaign progression requires at least one level.");
  }
  if (new Set(levelIds).size !== levelIds.length) {
    throw new Error("Campaign progression requires unique level ids.");
  }

  const storage = getStorage(host);
  let unlockedLevels = new Set();
  let completedLevels = new Map();
  let highestScores = new Map();
  let bestTimes = new Map();

  function isKnownLevel(levelId) {
    return levelIds.includes(levelId);
  }

  function validateCompletionData(levelId, completionData) {
    if (!isKnownLevel(levelId) || !completionData || !Array.isArray(completionData.objectives)) return false;
    const level = getLevel(levelId);
    const objectiveMap = new Map();
    for (const objective of completionData.objectives) {
      if (!objective || typeof objective.id !== "string" || objectiveMap.has(objective.id)) return false;
      objectiveMap.set(objective.id, objective);
    }
    return objectiveMap.size === level.objectives.length
      && level.objectives.every((objective) => {
        const result = objectiveMap.get(objective.id);
        return result?.complete === true
          && Number.isFinite(result.current)
          && Number.isFinite(result.target)
          && result.current >= result.target;
      });
  }

  function validateStoredRecord(levelId, record) {
    if (!validateCompletionData(levelId, record)) return false;
    if (record.score !== undefined
      && (!Number.isFinite(record.score) || record.score < 0)) return false;
    if (record.completionTime !== undefined
      && (!Number.isFinite(record.completionTime) || record.completionTime < 0)) return false;
    return true;
  }

  function calculateSequentialState(records) {
    const unlocked = new Set([levelIds[0]]);
    const completed = new Map();
    const scores = new Map();
    const times = new Map();
    for (let index = 0; index < levelIds.length; index += 1) {
      const levelId = levelIds[index];
      const record = records?.[levelId];
      if (!record || !validateStoredRecord(levelId, record)) break;
      completed.set(levelId, record);
      if (Number.isFinite(record.score)) scores.set(levelId, record.score);
      if (Number.isFinite(record.completionTime)) times.set(levelId, record.completionTime);
      if (levelIds[index + 1]) unlocked.add(levelIds[index + 1]);
    }
    return { unlocked, completed, scores, times };
  }

  function getProgressSnapshot() {
    return {
      unlockedLevels: [...unlockedLevels],
      completedLevels: [...completedLevels.keys()],
      highestScores: Object.fromEntries(highestScores),
      bestTimes: Object.fromEntries(bestTimes),
    };
  }

  function saveProgress() {
    try {
      storage?.setItem(CAMPAIGN_PROGRESS_KEY, JSON.stringify({
        records: Object.fromEntries(completedLevels),
      }));
    } catch {
      // Session progress remains usable when storage is unavailable.
    }
    return getProgressSnapshot();
  }

  function loadProgress() {
    let persisted;
    try {
      persisted = JSON.parse(storage?.getItem(CAMPAIGN_PROGRESS_KEY) || "null");
    } catch {
      persisted = null;
    }
    const next = calculateSequentialState(persisted?.records);
    unlockedLevels = next.unlocked;
    completedLevels = next.completed;
    highestScores = next.scores;
    bestTimes = next.times;
    // Rewrite missing, malformed, or non-sequential data to the canonical form.
    saveProgress();
    return getProgressSnapshot();
  }

  function isLevelUnlocked(levelId) {
    loadProgress();
    return unlockedLevels.has(levelId);
  }

  function unlockNextLevel(levelId) {
    loadProgress();
    const index = levelIds.indexOf(levelId);
    const nextLevelId = levelIds[index + 1];
    if (index < 0 || !nextLevelId || !completedLevels.has(levelId)) return false;
    unlockedLevels.add(nextLevelId);
    saveProgress();
    return true;
  }

  function completeLevel(levelId, completionData) {
    loadProgress();
    if (!unlockedLevels.has(levelId) || !validateCompletionData(levelId, completionData)) return false;

    const score = Number.isFinite(completionData.score) && completionData.score >= 0
      ? completionData.score
      : undefined;
    const completionTime = Number.isFinite(completionData.completionTime) && completionData.completionTime >= 0
      ? completionData.completionTime
      : undefined;
    const existing = completedLevels.get(levelId);
    const record = { objectives: completionData.objectives };
    if (score !== undefined) record.score = Math.max(score, existing?.score || 0);
    else if (existing?.score !== undefined) record.score = existing.score;
    if (completionTime !== undefined) {
      record.completionTime = Math.min(completionTime, existing?.completionTime ?? completionTime);
    } else if (existing?.completionTime !== undefined) record.completionTime = existing.completionTime;
    completedLevels.set(levelId, record);
    if (Number.isFinite(record.score)) highestScores.set(levelId, record.score);
    if (Number.isFinite(record.completionTime)) bestTimes.set(levelId, record.completionTime);
    saveProgress();
    unlockNextLevel(levelId);
    return true;
  }

  function resetProgress() {
    unlockedLevels = new Set([levelIds[0]]);
    completedLevels = new Map();
    highestScores = new Map();
    bestTimes = new Map();
    saveProgress();
    return getProgressSnapshot();
  }

  function startLevel(levelId) {
    return isLevelUnlocked(levelId) ? getLevel(levelId) : null;
  }

  function getNextLevelId(levelId) {
    const index = levelIds.indexOf(levelId);
    return index >= 0 ? levelIds[index + 1] : undefined;
  }

  function onLevelCompleted(event) {
    completeLevel(event.detail?.levelId, event.detail);
  }

  host.addEventListener?.(LEVEL_COMPLETED_EVENT, onLevelCompleted);
  loadProgress();

  return {
    isLevelUnlocked,
    completeLevel,
    unlockNextLevel,
    startLevel,
    saveProgress,
    loadProgress,
    resetProgress,
    getNextLevelId,
    getProgressSnapshot,
    validateCompletionData,
    dispose() {
      host.removeEventListener?.(LEVEL_COMPLETED_EVENT, onLevelCompleted);
    },
  };
}

function getStorage(host) {
  try {
    return host?.localStorage || null;
  } catch {
    return null;
  }
}
