export const PLAYER_STATE = Object.freeze({
  IDLE: "idle",
  LAUNCHING: "launching",
  AIRBORNE: "airborne",
  FALLING: "falling",
});

const PLAYER_WIDTH = 26;
const PLAYER_HEIGHT = 34;

export function createPlayer(spawn) {
  const player = {
    x: spawn.x,
    y: spawn.y,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    velocityX: 0,
    velocityY: 0,
    grounded: false,
    facing: 1,
    state: PLAYER_STATE.IDLE,
    stateTime: 0,
    animationTime: 0,
    impact: 0,
    squashX: 1,
    squashY: 1,
    pulseCooldownRemaining: 0,
    health: 3,
    maxHealth: 3,
    invulnerabilityRemaining: 0,
    hitFeedbackRemaining: 0,
    activeHazards: new Set(),
  };
  resetPlayer(player, spawn);
  return player;
}

export function resetPlayer(player, spawn) {
  player.x = spawn.x;
  player.y = spawn.y;
  player.velocityX = 0;
  player.velocityY = 0;
  player.grounded = true;
  player.facing = 1;
  player.state = PLAYER_STATE.IDLE;
  player.stateTime = 0;
  player.animationTime = 0;
  player.impact = 0;
  player.squashX = 1;
  player.squashY = 1;
  player.pulseCooldownRemaining = 0;
  player.health = player.maxHealth;
  player.invulnerabilityRemaining = 0;
  player.hitFeedbackRemaining = 0;
  player.activeHazards.clear();
}

export function setPlayerState(player, state) {
  if (player.state === state) return;
  player.state = state;
  player.stateTime = 0;
}

export function advancePlayerAnimation(player, delta) {
  player.animationTime += delta;
  player.impact = Math.max(0, player.impact - delta * 6);

  let targetX = 1;
  let targetY = 1;
  if (player.state === PLAYER_STATE.IDLE) {
    const breath = Math.sin(player.animationTime * 4.5) * 0.025;
    targetX += breath;
    targetY -= breath;
  } else if (player.state === PLAYER_STATE.LAUNCHING) {
    targetX = 1.16;
    targetY = 0.84;
  } else if (player.state === PLAYER_STATE.AIRBORNE) {
    targetX = 0.95;
    targetY = 1.08;
  } else if (player.state === PLAYER_STATE.FALLING) {
    targetX = 1.07;
    targetY = 0.93;
  }

  targetX += player.impact * 0.13;
  targetY -= player.impact * 0.18;
  const smoothing = Math.min(1, delta * 14);
  player.squashX += (targetX - player.squashX) * smoothing;
  player.squashY += (targetY - player.squashY) * smoothing;
}
