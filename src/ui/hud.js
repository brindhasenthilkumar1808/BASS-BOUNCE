export function createHud() {
  const status = document.querySelector("#game-status");
  const beatCount = document.querySelector("#beat-count");
  const healthCount = document.querySelector("#health-count");
  const levelName = document.querySelector("#level-name");
  const bpmReadout = document.querySelector("#bpm-readout");
  const startPrompt = document.querySelector("#start-prompt");
  const pausePrompt = document.querySelector("#pause-prompt");
  const gameOverPrompt = document.querySelector("#gameover-prompt");
  const startButton = document.querySelector("#start-button");
  const pauseButton = document.querySelector("#pause-button");
  const resumeButton = document.querySelector("#resume-button");
  const restartButton = document.querySelector("#restart-button");

  function update(state, level, player) {
    const beat = Math.floor(state.elapsed * level.bpm / 60) + 1;
    levelName.textContent = level.name;
    healthCount.textContent = `${player.health}/${player.maxHealth}`;
    bpmReadout.textContent = `${level.bpm} BPM`;
    beatCount.textContent = state.mode === "ready" ? "—" : String(beat).padStart(2, "0");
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
          : player.grounded
            ? "Pulse ready"
            : "Pulse ready on landing";
    startPrompt.hidden = state.mode !== "ready";
    pausePrompt.hidden = state.mode !== "paused";
    gameOverPrompt.hidden = state.mode !== "gameover";
    startButton.hidden = state.mode !== "ready";
    pauseButton.hidden = state.mode !== "playing";
    resumeButton.hidden = state.mode !== "paused";
    restartButton.hidden = state.mode === "ready";
  }

  return { update };
}
