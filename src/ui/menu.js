import { getLevel, getLevelIds } from "../levels/levels.js";

const SETTINGS_KEY = "bass-bounce:menu-settings:v1";

export function createMenu({ campaign, onStartLevel }) {
  const root = document.querySelector("#main-menu");
  const screens = [...document.querySelectorAll("[data-menu-screen]")];
  const levelGrid = document.querySelector("#level-grid");
  const menuMessage = document.querySelector("#menu-message");
  const playButton = document.querySelector("#menu-play");
  const title = document.querySelector("#menu-title");
  const continueCopy = document.querySelector("#menu-continue-copy");
  const reducedMotion = document.querySelector("#setting-reduced-motion");
  const quietMode = document.querySelector("#setting-quiet-mode");
  const volumeControl = document.querySelector("#setting-volume");
  const volumeValue = document.querySelector("#setting-volume-value");
  const resetProgressButton = document.querySelector("#reset-progress");
  let activeScreen = "main";
  let messageTimer;

  function showScreen(screenName) {
    activeScreen = screenName;
    for (const screen of screens) {
      const active = screen.dataset.menuScreen === screenName;
      screen.classList.toggle("is-active", active);
      screen.setAttribute("aria-hidden", String(!active));
    }
    clearMessage();
    if (screenName === "levels") renderLevels();
  }

  function renderLevels() {
    const snapshot = campaign.loadProgress();
    const configuredIds = getConfiguredLevelIds(snapshot);
    levelGrid.replaceChildren(...configuredIds.map((levelId, index) => {
      const unlocked = campaign.isLevelUnlocked(levelId);
      const completed = snapshot.completedLevels.includes(levelId);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `level-card${unlocked ? " level-card-open" : " level-card-locked"}${completed ? " level-card-complete" : ""}`;
      card.dataset.levelId = levelId;
      card.setAttribute("aria-label", unlocked ? `Open level ${index + 1}` : `Level ${index + 1} locked`);
      const number = document.createElement("strong");
      number.textContent = String(index + 1).padStart(2, "0");
      const copy = document.createElement("span");
      copy.className = "level-card-copy";
      const level = getLevel(levelId);
      const bestScore = snapshot.highestScores[levelId];
      const bestTime = snapshot.bestTimes[levelId];
      const record = bestScore !== undefined && bestTime !== undefined
        ? `<em>${String(bestScore).padStart(6, "0")} · ${formatTime(bestTime)}</em>`
        : "";
      copy.innerHTML = `<b>${level.name}</b><small>${completed ? "Completed" : unlocked ? "Available" : "Locked"}</small>${record}`;
      const marker = document.createElement("span");
      marker.className = "level-card-marker";
      marker.textContent = completed ? "✓" : unlocked ? "↗" : "•";
      card.append(number, copy, marker);
      return card;
    }));
  }

  function getConfiguredLevelIds(snapshot) {
    return getLevelIds();
  }

  function showMessage(message) {
    window.clearTimeout(messageTimer);
    menuMessage.textContent = message;
    menuMessage.classList.add("is-visible");
    messageTimer = window.setTimeout(clearMessage, 3200);
  }

  function clearMessage() {
    menuMessage.textContent = "";
    menuMessage.classList.remove("is-visible");
  }

  function continueLevel() {
    const snapshot = campaign.loadProgress();
    return snapshot.unlockedLevels[snapshot.unlockedLevels.length - 1] || "level-1";
  }

  function updateContinueCopy() {
    const levelId = continueLevel();
    continueCopy.textContent = levelId === "level-1" ? "Start the first drop" : `Continue with ${getLevel(levelId).name}`;
    playButton.textContent = levelId === "level-1" ? "Play" : "Continue";
  }

  function loadSettings() {
    let settings = {};
    try {
      settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    } catch { /* Use defaults. */ }
    reducedMotion.checked = Boolean(settings.reducedMotion);
    quietMode.checked = Boolean(settings.muted ?? settings.quietMode);
    volumeControl.value = String(Number.isFinite(settings.volume) ? settings.volume : 0.7);
    volumeValue.textContent = `${Math.round(Number(volumeControl.value) * 100)}%`;
    applySettings();
  }

  function saveSettings() {
    const settings = {
      reducedMotion: reducedMotion.checked,
      quietMode: quietMode.checked,
      muted: quietMode.checked,
      volume: Number(volumeControl.value),
    };
    document.documentElement.classList.toggle("reduced-motion", settings.reducedMotion);
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* Optional preference. */ }
    window.dispatchEvent(new CustomEvent("bassbounce:audio-settings", {
      detail: { volume: settings.volume, muted: settings.muted },
    }));
  }

  function applySettings() {
    document.documentElement.classList.toggle("reduced-motion", reducedMotion.checked);
    document.documentElement.classList.toggle("quiet-mode", quietMode.checked);
  }

  function onClick(event) {
    const action = event.target.closest("[data-menu-action]")?.dataset.menuAction;
    if (action === "play") {
      onStartLevel(continueLevel());
      return;
    }
    if (action === "levels") {
      showScreen("levels");
      return;
    }
    if (action === "instructions" || action === "settings" || action === "main") {
      showScreen(action);
      return;
    }
    if (action === "back") {
      showScreen("main");
      return;
    }
    const levelId = event.target.closest("[data-level-id]")?.dataset.levelId;
    if (levelId) {
      if (!campaign.isLevelUnlocked(levelId)) {
        showMessage("That level is locked. Complete the previous level first.");
        return;
      }
      if (!onStartLevel(levelId)) showMessage("This level is not available yet.");
    }
  }

  function onSettingChange() {
    saveSettings();
  }

  function onVolumeChange() {
    volumeValue.textContent = `${Math.round(Number(volumeControl.value) * 100)}%`;
    saveSettings();
  }

  function onResetProgress() {
    if (!window.confirm("Reset all unlocked levels, scores, and best times?")) return;
    campaign.resetProgress();
    showScreen("levels");
    showMessage("Progress reset. Level 1 is ready.");
    updateContinueCopy();
  }

  function onKeyDown(event) {
    if (event.code === "Escape" && root.hidden === false && activeScreen !== "main") {
      showScreen("main");
    }
  }

  root.addEventListener("click", onClick);
  reducedMotion.addEventListener("change", onSettingChange);
  quietMode.addEventListener("change", onSettingChange);
  volumeControl.addEventListener("input", onVolumeChange);
  resetProgressButton.addEventListener("click", onResetProgress);
  window.addEventListener("keydown", onKeyDown);
  loadSettings();
  updateContinueCopy();
  showScreen("main");

  return {
    sync(state) {
      root.hidden = state.mode !== "ready";
      if (state.mode === "ready") updateContinueCopy();
    },
    refresh() {
      updateContinueCopy();
      if (activeScreen === "levels") renderLevels();
    },
    dispose() {
      root.removeEventListener("click", onClick);
      reducedMotion.removeEventListener("change", onSettingChange);
      quietMode.removeEventListener("change", onSettingChange);
      volumeControl.removeEventListener("input", onVolumeChange);
      resetProgressButton.removeEventListener("click", onResetProgress);
      window.removeEventListener("keydown", onKeyDown);
    },
  };
}

function formatTime(seconds) {
  const totalSeconds = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
}
