import { PLAYER_STATE, setPlayerState } from "../player/player.js";
import { PLAYER_PHYSICS } from "../config/physics.js";

export function stepPhysics(player, input, platforms, delta, world, config = PLAYER_PHYSICS) {
  if (delta <= 0) return { pulseActivated: false };

  const wasGrounded = player.grounded;
  if (player.state !== PLAYER_STATE.IDLE) {
    player.stateTime += delta;
  }

  player.velocityX = input.horizontal * config.moveSpeed;
  if (input.horizontal !== 0) player.facing = Math.sign(input.horizontal);
  player.x = Math.max(0, Math.min(world.width - player.width, player.x + player.velocityX * delta));

  let pulseActivated = false;
  if (input.pulse && player.grounded && player.pulseCooldownRemaining <= 0) {
    player.velocityY = -config.bassPulseImpulse;
    player.grounded = false;
    player.pulseCooldownRemaining = config.bassPulseCooldown;
    setPlayerState(player, PLAYER_STATE.LAUNCHING);
    pulseActivated = true;
  }

  const previousBottom = player.y + player.height;
  const previousVelocityY = player.velocityY;
  player.y += previousVelocityY * delta + 0.5 * config.gravity * delta * delta;
  player.velocityY += config.gravity * delta;

  if (player.y < 0) {
    player.y = 0;
    player.velocityY = Math.max(0, player.velocityY);
  }

  player.grounded = false;
  let landingPlatform;

  if (player.velocityY >= 0) {
    const currentBottom = player.y + player.height;
    for (const platform of platforms) {
      const overlapsHorizontally = player.x + player.width > platform.x
        && player.x < platform.x + platform.width;
      const crossedTop = previousBottom <= platform.y && currentBottom >= platform.y;
      if (overlapsHorizontally && crossedTop
        && (!landingPlatform || platform.y < landingPlatform.y)) {
        landingPlatform = platform;
      }
    }
  }

  if (landingPlatform) {
    player.y = landingPlatform.y - player.height;
    player.velocityY = 0;
    player.grounded = true;
    if (!wasGrounded) player.impact = 1;
  } else if (player.y + player.height >= world.height) {
    player.y = world.height - player.height;
    player.velocityY = 0;
    player.grounded = true;
    if (!wasGrounded) player.impact = 1;
  }

  if (player.grounded) {
    setPlayerState(player, PLAYER_STATE.IDLE);
  } else if (player.state === PLAYER_STATE.LAUNCHING) {
    if (player.stateTime >= config.launchAnimationDuration) {
      setPlayerState(
        player,
        player.velocityY < 0 ? PLAYER_STATE.AIRBORNE : PLAYER_STATE.FALLING,
      );
    }
  } else {
    setPlayerState(
      player,
      player.velocityY < 0 ? PLAYER_STATE.AIRBORNE : PLAYER_STATE.FALLING,
    );
  }

  player.pulseCooldownRemaining = Math.max(0, player.pulseCooldownRemaining - delta);
  return { pulseActivated };
}
