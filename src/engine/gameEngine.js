import { createInputController } from "../input/input.js";
import { getLevel, getLevelIds } from "../levels/levels.js";
import { createLevelProgression } from "../levels/progression.js";
import { createCampaignProgression } from "../levels/campaignProgression.js";
import {
  createHazardRuntime,
  resetHazardRuntime,
  updateHazardRuntime,
} from "../levels/hazardRuntime.js";
import { intersectsAabb } from "../physics/collision.js";
import { advancePlayerAnimation, createPlayer, resetPlayer } from "../player/player.js";
import { stepPhysics } from "../physics/physics.js";
import { PLAYER_PHYSICS } from "../config/physics.js";
import { drawBackground } from "../render/background.js";
import { drawBoundaries } from "../render/boundaries.js";
import { drawDestination } from "../render/destination.js";
import {
  clearCompletionEffects,
  createCompletionEffects,
  drawCompletionEffects,
  triggerCompletionEffects,
  updateCompletionEffects,
} from "../render/completionEffects.js";
import { drawObstacles } from "../render/obstacles.js";
import { drawPlatforms } from "../render/platforms.js";
import { drawPlayer } from "../render/player.js";
import { drawTargets } from "../render/targets.js";
import {
  clearPulseEffects,
  createPulseEffects,
  drawPulseEffects,
  triggerPulseEffects,
  updatePulseEffects,
} from "../render/pulseEffects.js";
import { createGameState } from "../state/gameState.js";
import { createHud } from "../ui/hud.js";
import { createMenu } from "../ui/menu.js";
import { createAudioSystem } from "../audio/audioSystem.js";
import { WORLD } from "../world/coordinates.js";
import {
  clearVisualEffects,
  createVisualEffects,
  drawVisualEffects,
  triggerCollisionEffect,
  triggerLandingEffect,
  triggerScreenTransition,
  triggerTargetEffect,
  updateVisualEffects,
} from "../render/visualEffects.js";

export function createGameEngine({ canvas, context, physics = PLAYER_PHYSICS }) {
  const state = createGameState();
  const campaign = createCampaignProgression(getLevelIds(), window);
  let level = campaign.startLevel("level-1") || getLevel("level-1");
  let progression = createLevelProgression(level, window);
  let hazards = createHazardRuntime(level.hazards);
  const player = createPlayer(level.spawn);
  const pulseEffects = createPulseEffects();
  const completionEffects = createCompletionEffects();
  const visualEffects = createVisualEffects();
  const hud = createHud();
  let audio;
  let input;
  let animationFrame = 0;
  let lastFrameTime = 0;
  let resizeObserver;
  let initialized = false;
  let menu;
  let levelPhysics = { ...physics, ...level.physics };
  state.configure({ timeLimit: level.timeLimit });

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
    drawPlatforms(context, level.platforms, beatPhase, state.elapsed);
    drawObstacles(context, hazards, beatPhase, state.elapsed);
    drawTargets(context, level.targets || [], progression.getActivatedTargetIds(), beatPhase);
    drawDestination(context, level.destination, beatPhase);
    drawPulseEffects(context, pulseEffects);
    drawCompletionEffects(context, completionEffects);
    if (state.mode !== "ready") {
      drawPlayer(context, player, beatPhase);
    }
    drawVisualEffects(context, visualEffects);
  }

  function frame(timestamp) {
    if (!initialized) return;
    const delta = lastFrameTime
      ? Math.max(0, Math.min((timestamp - lastFrameTime) / 1000, 0.05))
      : 0;
    lastFrameTime = timestamp;

    if (state.mode === "playing") {
      state.advance(delta);
      if (state.mode === "playing") {
      updateHazardRuntime(hazards, state.elapsed);
      const result = stepPhysics(
        player,
        input.read(),
        level.platforms,
        hazards,
        delta,
        WORLD,
        levelPhysics,
      );
      if (result.pulseActivated) {
        state.addScore(100);
        const activatedBefore = progression.getActivatedTargetIds();
        audio?.pulse();
        progression.recordPulseLaunch(
          player.x + player.width / 2,
          player.y + player.height / 2,
          state.elapsed,
          level.bpm,
        );
        for (const targetId of progression.getActivatedTargetIds()) {
          if (!activatedBefore.has(targetId)) {
            audio?.target();
            const target = level.targets?.find((candidate) => candidate.id === targetId);
            if (target) triggerTargetEffect(visualEffects, target.x, target.y, target.color);
          }
        }
        triggerPulseEffects(
          pulseEffects,
          player.x + player.width / 2,
          player.y + player.height / 2,
        );
      }
      if (result.landedPlatform?.id) {
        progression.recordPlatformLanding(result.landedPlatform.id);
        state.addScore(250);
        triggerLandingEffect(
          visualEffects,
          player.x + player.width / 2,
          player.y + player.height,
        );
      }
      if (result.hazardHit) {
        audio?.collision();
        triggerCollisionEffect(
          visualEffects,
          player.x + player.width / 2,
          player.y + player.height / 2,
        );
      }
      if (result.gameOver) state.gameOver();
      else if (player.grounded
        && intersectsAabb(player, level.destination)
        && progression.activateDestination()) {
        campaign.completeLevel(level.id, {
          objectives: progression.getProgress(),
          score: state.score + 1000,
          completionTime: state.elapsed,
        });
        state.addScore(1000);
        state.complete();
        triggerCompletionEffects(
          completionEffects,
          level.destination.x + level.destination.width / 2,
          level.destination.y + 28,
        );
      }
      updatePulseEffects(pulseEffects, delta);
      advancePlayerAnimation(player, delta);
      }
    }

    updateCompletionEffects(completionEffects, delta);
    updateVisualEffects(visualEffects, delta);
    audio?.sync(state.mode === "complete" ? "victory" : state.mode, level.bpm);
    menu?.sync(state);
    hud.update(
      state,
      level,
      player,
      progression.getProgress(),
      state.mode === "complete"
        && Boolean(campaign.getNextLevelId(level.id))
        && campaign.isLevelUnlocked(campaign.getNextLevelId(level.id)),
    );
    render();
    animationFrame = window.requestAnimationFrame(frame);
  }

  function initialize() {
    if (initialized) return;
    initialized = true;
    resizeCanvas();
    resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);
    function resetCurrentLevel() {
      resetPlayer(player, level.spawn);
      progression.reset();
      resetHazardRuntime(hazards);
      clearPulseEffects(pulseEffects);
      clearCompletionEffects(completionEffects);
      clearVisualEffects(visualEffects);
    }

    function loadNextLevel() {
      if (state.mode !== "complete") return;
      const nextLevelId = campaign.getNextLevelId(level.id);
      if (nextLevelId) loadLevel(nextLevelId, true);
    }

    function goToMenu() {
      state.restart();
      resetCurrentLevel();
      lastFrameTime = 0;
      menu?.refresh();
      menu?.sync(state);
      hud.update(state, level, player, progression.getProgress(), false);
      render();
    }

    audio = createAudioSystem(window);
    menu = createMenu({
      campaign,
      onStartLevel: (levelId) => loadLevel(levelId, true),
    });
    input = createInputController(state, resetCurrentLevel, canvas, loadNextLevel, goToMenu);
    lastFrameTime = 0;
    menu.sync(state);
    hud.update(state, level, player, progression.getProgress(), false);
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
    menu?.dispose();
    menu = undefined;
    audio?.cleanup();
    audio = undefined;
  }

  function loadLevel(levelId, shouldStart = false) {
    const nextLevel = campaign.startLevel(levelId);
    if (!nextLevel) return false;
    level = nextLevel;
    levelPhysics = { ...physics, ...level.physics };
    progression = createLevelProgression(level, window);
    hazards = createHazardRuntime(level.hazards);
    state.configure({ timeLimit: level.timeLimit });
    state.restart();
    resetPlayer(player, level.spawn);
    clearPulseEffects(pulseEffects);
    clearCompletionEffects(completionEffects);
    clearVisualEffects(visualEffects);
    triggerScreenTransition(visualEffects);
    if (shouldStart) state.start();
    lastFrameTime = 0;
    menu?.refresh();
    menu?.sync(state);
    hud.update(state, level, player, progression.getProgress(), false);
    render();
    return true;
  }

  return { initialize, cleanup };
}
