const MOVEMENT_KEYS = new Set(["ArrowLeft", "ArrowRight", "KeyA", "KeyD"]);
const PULSE_KEYS = new Set(["Space", "ArrowUp", "KeyW"]);

export function createInputController(state, resetPlayer, canvas, loadNextLevel, goToMenu) {
  const pressed = new Set();
  let pulseQueued = false;
  const inputState = { horizontal: 0, pulse: false };

  function onKeyDown(event) {
    if (MOVEMENT_KEYS.has(event.code) || PULSE_KEYS.has(event.code)) {
      event.preventDefault();
    }

    if (event.repeat) return;
    if (event.code === "Enter") {
      if (state.mode === "ready") state.start();
      else if (state.mode === "gameover" || state.mode === "complete") {
        restart();
        start();
      }
      return;
    }
    if (event.code === "Escape") {
      clearQueuedInput();
      if (state.mode === "playing") state.pause();
      else if (state.mode === "paused") state.resume();
      return;
    }
    if (state.mode !== "playing") return;

    if (MOVEMENT_KEYS.has(event.code)) pressed.add(event.code);
    if (PULSE_KEYS.has(event.code)) pulseQueued = true;
  }

  function onKeyUp(event) {
    pressed.delete(event.code);
  }

  function clearQueuedInput() {
    pressed.clear();
    pulseQueued = false;
  }

  function onCanvasPointerDown(event) {
    if (event.button !== 0 || state.mode !== "playing") return;
    event.preventDefault();
    pulseQueued = true;
  }

  function start() {
    clearQueuedInput();
    resetPlayer();
    state.start();
  }

  function restart() {
    state.restart();
    resetPlayer();
    clearQueuedInput();
  }

  function onStartClick() {
    start();
  }

  function onResumeClick() {
    clearQueuedInput();
    state.resume();
  }

  function onPauseClick() {
    clearQueuedInput();
    state.pause();
  }

  function onRestartClick() {
    restart();
  }

  function onGameOverRestartClick() {
    restart();
    start();
  }

  function onVictoryRetryClick() {
    restart();
    start();
  }

  function onMainMenuClick() {
    clearQueuedInput();
    goToMenu();
  }

  function onNextLevelClick() {
    if (state.mode !== "complete") return;
    clearQueuedInput();
    loadNextLevel();
  }

  const startButton = document.querySelector("#start-button");
  const resumeButton = document.querySelector("#resume-button");
  const pauseButton = document.querySelector("#pause-button");
  const restartButton = document.querySelector("#restart-button");
  const gameOverRestartButton = document.querySelector("#gameover-restart");
  const victoryRetryButton = document.querySelector("#victory-retry");
  const gameOverMenuButton = document.querySelector("#gameover-menu");
  const victoryMenuButton = document.querySelector("#victory-menu");
  const nextLevelButton = document.querySelector("#next-level-button");
  startButton.addEventListener("click", onStartClick);
  resumeButton.addEventListener("click", onResumeClick);
  pauseButton.addEventListener("click", onPauseClick);
  restartButton.addEventListener("click", onRestartClick);
  gameOverRestartButton.addEventListener("click", onGameOverRestartClick);
  victoryRetryButton.addEventListener("click", onVictoryRetryClick);
  gameOverMenuButton.addEventListener("click", onMainMenuClick);
  victoryMenuButton.addEventListener("click", onMainMenuClick);
  nextLevelButton.addEventListener("click", onNextLevelClick);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  canvas.addEventListener("pointerdown", onCanvasPointerDown);

  return {
    read() {
      inputState.horizontal = Number(pressed.has("ArrowRight") || pressed.has("KeyD"))
        - Number(pressed.has("ArrowLeft") || pressed.has("KeyA"));
      inputState.pulse = pulseQueued;
      pulseQueued = false;
      return inputState;
    },
    dispose() {
      startButton.removeEventListener("click", onStartClick);
      resumeButton.removeEventListener("click", onResumeClick);
      pauseButton.removeEventListener("click", onPauseClick);
      restartButton.removeEventListener("click", onRestartClick);
      gameOverRestartButton.removeEventListener("click", onGameOverRestartClick);
      victoryRetryButton.removeEventListener("click", onVictoryRetryClick);
      gameOverMenuButton.removeEventListener("click", onMainMenuClick);
      victoryMenuButton.removeEventListener("click", onMainMenuClick);
      nextLevelButton.removeEventListener("click", onNextLevelClick);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointerdown", onCanvasPointerDown);
      pressed.clear();
    },
  };
}
