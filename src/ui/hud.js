export function createHud() {
  const status = document.querySelector("#game-status");
  const beatCount = document.querySelector("#beat-count");
  const healthCount = document.querySelector("#health-count");
  const levelName = document.querySelector("#level-name");
  const levelNumber = document.querySelector("#level-number");
  const scoreCount = document.querySelector("#score-count");
  const timerCount = document.querySelector("#timer-count");
  const pulseStatus = document.querySelector("#pulse-status");
  const bpmReadout = document.querySelector("#bpm-readout");
  const startPrompt = document.querySelector("#start-prompt");
  const pausePrompt = document.querySelector("#pause-prompt");
  const gameOverPrompt = document.querySelector("#gameover-prompt");
  const victoryPrompt = document.querySelector("#victory-prompt");
  const victoryCopy = document.querySelector("#victory-copy");
  const finalScore = document.querySelector("#final-score");
  const completionTime = document.querySelector("#completion-time");
  const gameOverScore = document.querySelector("#gameover-score");
  const gameOverTime = document.querySelector("#gameover-time");
  const nextLevelButton = document.querySelector("#next-level-button");
  const levelLockHint = document.querySelector("#level-lock-hint");
  const objectiveProgress = document.querySelector("#objective-progress");
  const startButton = document.querySelector("#start-button");
  const pauseButton = document.querySelector("#pause-button");
  const resumeButton = document.querySelector("#resume-button");
  const restartButton = document.querySelector("#restart-button");

  let lastProgressSignature = "";

  function update(state, level, player, objectives, canAdvance) {
    const beat = Math.floor(state.elapsed * level.bpm / 60) + 1;
    const levelIdNumber = Number.parseInt(level.id.replace("level-", ""), 10) || 1;
    const pulseReady = (state.mode === "ready" || state.mode === "playing")
      && player.grounded
      && player.pulseCooldownRemaining <= 0;
    const pulseCharging = player.pulseCooldownRemaining > 0;
    levelName.textContent = level.name;
    levelNumber.textContent = String(levelIdNumber).padStart(2, "0");
    scoreCount.textContent = String(state.score).padStart(6, "0");
    timerCount.textContent = formatTime(state.timeRemaining);
    timerCount.classList.toggle("timer-warning", state.timeRemaining > 0 && state.timeRemaining <= 10);
    finalScore.textContent = String(state.score).padStart(6, "0");
    completionTime.textContent = formatTime(state.elapsed);
    gameOverScore.textContent = String(state.score).padStart(6, "0");
    gameOverTime.textContent = formatTime(state.elapsed);
    pulseStatus.textContent = pulseReady ? "READY" : pulseCharging ? "CHARGING" : "AIRBORNE";
    pulseStatus.className = pulseReady ? "pulse-ready" : "pulse-waiting";
    healthCount.textContent = `${player.health}/${player.maxHealth}`;
    bpmReadout.textContent = `${level.bpm} BPM`;
    beatCount.textContent = state.mode === "ready" ? "—" : String(beat).padStart(2, "0");
    const targetObjective = objectives.find((objective) => objective.id === "dual-pulse-targets");
    const targetFailure = targetObjective?.failure;
    status.textContent = state.mode === "ready"
      ? "Ready when you are"
      : state.mode === "gameover"
        ? "Out of groove"
      : state.mode === "complete"
        ? "Level complete!"
      : state.mode === "paused"
        ? "Taking a breather"
        : player.hitFeedbackRemaining > 0
          ? "Spike hit - bounce back!"
        : player.pulseCooldownRemaining > 0
          ? "Bass recharging"
        : targetFailure || (player.grounded
            ? "Pulse ready"
            : "Pulse ready on landing");
    startPrompt.hidden = state.mode !== "ready";
    pausePrompt.hidden = state.mode !== "paused";
    gameOverPrompt.hidden = state.mode !== "gameover";
    victoryPrompt.hidden = state.mode !== "complete";
    nextLevelButton.hidden = !canAdvance;
    levelLockHint.hidden = level.id !== "level-1";
    victoryCopy.textContent = canAdvance
      ? "Both targets are waiting. Level 2 is unlocked!"
      : "Every objective cleared. You owned the beat.";
    startButton.hidden = state.mode !== "ready";
    pauseButton.hidden = state.mode !== "playing";
    resumeButton.hidden = state.mode !== "paused";
    restartButton.hidden = state.mode === "ready";

    const progressSignature = objectives
      .map(({ id, label, current, target, complete, targets }) => `${id}:${label}:${current}/${target}:${complete}:${targets.map(({ id: targetId, state }) => `${targetId}-${state}`).join(",")}`)
      .join("|");
    if (progressSignature !== lastProgressSignature) {
      objectiveProgress.replaceChildren(...objectives.map((objective) => {
        const item = document.createElement("span");
        item.className = objective.complete ? "objective-complete" : "objective-pending";
        const targetStatus = objective.targets.length > 0
          ? ` · ${objective.targets.map(({ id, state }) => `${id.replace("target-", "").toUpperCase()} ${state === "activated" ? "SYNCED" : "READY"}`).join(" · ")}`
          : "";
        const copy = document.createElement("span");
        copy.textContent = `${objective.complete ? "DONE" : "TODO"} ${objective.label} ${objective.current}/${objective.target}${targetStatus}`;
        const track = document.createElement("span");
        track.className = "objective-track";
        const fill = document.createElement("span");
        fill.className = "objective-fill";
        fill.style.width = `${Math.min(100, (objective.current / objective.target) * 100)}%`;
        track.append(fill);
        item.replaceChildren(copy, track);
        return item;
      }));
      lastProgressSignature = progressSignature;
    }
  }

  return { update };
}

function formatTime(seconds) {
  const totalSeconds = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}
