const MOVEMENT_KEYS = new Set(["ArrowLeft", "ArrowRight", "KeyA", "KeyD"]);
const JUMP_KEYS = new Set(["Space", "ArrowUp", "KeyW"]);

export function createInputController(state, resetPlayer) {
  const pressed = new Set();
  let jumpQueued = false;

  function onKeyDown(event) {
    if (MOVEMENT_KEYS.has(event.code) || JUMP_KEYS.has(event.code)) {
      event.preventDefault();
    }

    if (event.repeat) return;
    if (event.code === "Enter") {
      if (state.mode === "ready") state.start();
      return;
    }
    if (event.code === "Escape") {
      if (state.mode === "playing") state.pause();
      else if (state.mode === "paused") state.resume();
      return;
    }
    if (state.mode !== "playing") return;

    if (MOVEMENT_KEYS.has(event.code)) pressed.add(event.code);
    if (JUMP_KEYS.has(event.code)) jumpQueued = true;
  }

  function onKeyUp(event) {
    pressed.delete(event.code);
  }

  function start() {
    resetPlayer();
    state.start();
  }

  function restart() {
    state.restart();
    resetPlayer();
    pressed.clear();
    jumpQueued = false;
  }

  function onStartClick() {
    start();
  }

  function onResumeClick() {
    state.resume();
  }

  function onPauseClick() {
    state.pause();
  }

  function onRestartClick() {
    restart();
  }

  const startButton = document.querySelector("#start-button");
  const resumeButton = document.querySelector("#resume-button");
  const pauseButton = document.querySelector("#pause-button");
  const restartButton = document.querySelector("#restart-button");
  startButton.addEventListener("click", onStartClick);
  resumeButton.addEventListener("click", onResumeClick);
  pauseButton.addEventListener("click", onPauseClick);
  restartButton.addEventListener("click", onRestartClick);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  return {
    read() {
      const horizontal = Number(pressed.has("ArrowRight") || pressed.has("KeyD"))
        - Number(pressed.has("ArrowLeft") || pressed.has("KeyA"));
      const jump = jumpQueued;
      jumpQueued = false;
      return { horizontal, jump };
    },
    dispose() {
      startButton.removeEventListener("click", onStartClick);
      resumeButton.removeEventListener("click", onResumeClick);
      pauseButton.removeEventListener("click", onPauseClick);
      restartButton.removeEventListener("click", onRestartClick);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      pressed.clear();
    },
  };
}
