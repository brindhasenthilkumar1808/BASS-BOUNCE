import { createInputController } from "../input/input.js";
import { getLevel } from "../levels/levels.js";
import { createPlayer, resetPlayer } from "../player/player.js";
import { stepPhysics } from "../physics/physics.js";
import { drawBackground } from "../render/background.js";
import { drawBoundaries } from "../render/boundaries.js";
import { drawObstacles } from "../render/obstacles.js";
import { drawPlatforms } from "../render/platforms.js";
import { createGameState } from "../state/gameState.js";
import { createHud } from "../ui/hud.js";
import { WORLD } from "../world/coordinates.js";

export function createGameEngine({ canvas, context }) {
  const state = createGameState();
  const level = getLevel("neon-groove");
  const player = createPlayer(level.spawn);
  const hud = createHud();
  let input;
  let animationFrame = 0;
  let lastFrameTime = 0;
  let resizeObserver;
  let initialized = false;

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(WORLD.width * pixelRatio);
    canvas.height = Math.round(WORLD.height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function drawPlayer(beatPhase) {
    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;
    context.save();
    context.shadowColor = "#ff63c3";
    context.shadowBlur = 17 + beatPhase * 11;
    context.fillStyle = "#ff76ca";
    context.beginPath();
    context.roundRect(player.x, player.y, player.width, player.height, 9);
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "#34122f";
    context.beginPath();
    context.arc(centerX - 4, centerY - 2, 1.7, 0, Math.PI * 2);
    context.arc(centerX + 4, centerY - 2, 1.7, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function render() {
    const beatLength = 60 / level.bpm;
    const beatPhase = state.mode === "playing"
      ? Math.max(0, 1 - (state.elapsed % beatLength) / beatLength)
      : 0;

    drawBackground(context, beatPhase);
    drawBoundaries(context, level.boundaries, WORLD.floorY, beatPhase);
    drawPlatforms(context, level.platforms, beatPhase);
    drawObstacles(context, level.hazards, beatPhase);
    if (state.mode !== "ready") {
      drawPlayer(beatPhase);
    }
  }

  function frame(timestamp) {
    if (!initialized) return;
    const delta = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 1000, 0.05) : 0;
    lastFrameTime = timestamp;

    if (state.mode === "playing") {
      state.advance(delta);
      stepPhysics(player, input.read(), level.platforms, delta, WORLD.width);
    }

    hud.update(state, level);
    render();
    animationFrame = window.requestAnimationFrame(frame);
  }

  function initialize() {
    if (initialized) return;
    initialized = true;
    resizeCanvas();
    resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);
    input = createInputController(state, () => resetPlayer(player, level.spawn));
    lastFrameTime = 0;
    hud.update(state, level);
    render();
    animationFrame = window.requestAnimationFrame(frame);
  }

  function cleanup() {
    if (!initialized) return;
    initialized = false;
    window.cancelAnimationFrame(animationFrame);
    resizeObserver?.disconnect();
    resizeObserver = undefined;
    input.dispose();
    input = undefined;
  }

  return { initialize, cleanup };
}
