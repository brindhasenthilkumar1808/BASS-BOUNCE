export function createGameState() {
  let mode = "ready";
  let elapsed = 0;
  let timeLimit = 0;
  let timeRemaining = 0;
  let score = 0;

  return {
    get mode() {
      return mode;
    },
    get elapsed() {
      return elapsed;
    },
    get timeRemaining() {
      return timeRemaining;
    },
    get score() {
      return score;
    },
    configure({ timeLimit: nextTimeLimit = 0 } = {}) {
      timeLimit = Math.max(0, nextTimeLimit);
      timeRemaining = timeLimit;
    },
    addScore(points) {
      score = Math.max(0, score + points);
    },
    start() {
      if (mode === "ready") {
        elapsed = 0;
        timeRemaining = timeLimit;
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
      timeRemaining = timeLimit;
      score = 0;
      mode = "ready";
    },
    advance(delta) {
      if (mode === "playing") {
        elapsed += delta;
        timeRemaining = Math.max(0, timeRemaining - delta);
        if (timeLimit > 0 && timeRemaining === 0) mode = "gameover";
      }
    },
  };
}
