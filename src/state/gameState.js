export function createGameState() {
  let mode = "ready";
  let elapsed = 0;

  return {
    get mode() {
      return mode;
    },
    get elapsed() {
      return elapsed;
    },
    start() {
      if (mode === "ready") {
        elapsed = 0;
        mode = "playing";
      }
    },
    pause() {
      if (mode === "playing") mode = "paused";
    },
    resume() {
      if (mode === "paused") mode = "playing";
    },
    gameOver() {
      if (mode === "playing") mode = "gameover";
    },
    complete() {
      if (mode === "playing") mode = "complete";
    },
    restart() {
      elapsed = 0;
      mode = "ready";
    },
    advance(delta) {
      if (mode === "playing") elapsed += delta;
    },
  };
}
