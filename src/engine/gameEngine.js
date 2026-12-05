import { createInputController } from "../input/input.js";
import { getLevel } from "../levels/levels.js";
import { intersectsAabb } from "../physics/collision.js";
import { advancePlayerAnimation, createPlayer, resetPlayer } from "../player/player.js";
import { stepPhysics } from "../physics/physics.js";
import { PLAYER_PHYSICS } from "../config/physics.js";
import { drawBackground } from "../render/background.js";
import { drawBoundaries } from "../render/boundaries.js";
import { drawDestination } from "../render/destination.js";
import { drawObstacles } from "../render/obstacles.js";
import { drawPlatforms } from "../render/platforms.js";
import { drawPlayer } from "../render/player.js";
import {
  clearPulseEffects,
  createPulseEffects,
  drawPulseEffects,
  triggerPulseEffects,
  updatePulseEffects,
} from "../render/pulseEffects.js";
import { createGameState } from "../state/gameState.js";
import { createHud } from "../ui/hud.js";
import { WORLD } from "../world/coordinates.js";

export function createGameEngine({ canvas, context, physics = PLAYER_PHYSICS }) {
  const state = createGameState();
  const level = getLevel("neon-groove");
  const player = createPlayer(level.spawn);
  const pulseEffects = createPulseEffects();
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

  function render() {
    const beatLength = 60 / level.bpm;
    const beatPhase = state.mode === "playing"
      ? Math.max(0, 1 - (state.elapsed % beatLength) / beatLength)
      : 0;

    drawBackground(context, beatPhase);
    drawBoundaries(context, level.boundaries, WORLD.floorY, beatPhase);
    drawPlatforms(context, level.platforms, beatPhase);
    drawObstacles(context, level.hazards, beatPhase);
    drawDestination(context, level.destination, beatPhase);
    drawPulseEffects(context, pulseEffects);
    if (state.mode !== "ready") {
      drawPlayer(context, player, beatPhase);
    }
  }

  function frame(timestamp) {
    if (!initialized) return;
    const delta = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 1000, 0.05) : 0;
    lastFrameTime = timestamp;

    if (state.mode === "playing") {
      state.advance(delta);
      const result = stepPhysics(
        player,
        input.read(),
        level.platforms,
        level.hazards,
        delta,
        WORLD,
        physics,
      );
      if (result.pulseActivated) {
        triggerPulseEffects(
          pulseEffects,
          player.x + player.width / 2,
          player.y + player.height / 2,
        );
      }
      if (result.gameOver) state.gameOver();
      else if (player.grounded && intersectsAabb(player, level.destination)) state.complete();
      updatePulseEffects(pulseEffects, delta);
      advancePlayerAnimation(player, delta);
    }

    hud.update(state, level, player);
    render();
    animationFrame = window.requestAnimationFrame(frame);
  }

  function initialize() {
    if (initialized) return;
    initialized = true;
    resizeCanvas();
    resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);
    input = createInputController(state, () => {
      resetPlayer(player, level.spawn);
      clearPulseEffects(pulseEffects);
    }, canvas);
    lastFrameTime = 0;
    hud.update(state, level, player);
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
