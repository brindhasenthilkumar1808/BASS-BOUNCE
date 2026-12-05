import { PLAYER_STATE, setPlayerState } from "../player/player.js";
import { PLAYER_PHYSICS } from "../config/physics.js";
import { moveWithCollisions, touchesAabb } from "./collision.js";

export function stepPhysics(
  player,
  input,
  platforms,
  hazards,
  delta,
  world,
  config = PLAYER_PHYSICS,
) {
  if (delta <= 0) return { pulseActivated: false, hazardHit: false, gameOver: false };

  const wasGrounded = player.grounded;
  if (player.state !== PLAYER_STATE.IDLE) {
    player.stateTime += delta;
  }
  player.invulnerabilityRemaining = Math.max(0, player.invulnerabilityRemaining - delta);
  player.hitFeedbackRemaining = Math.max(0, player.hitFeedbackRemaining - delta);
  for (const hazard of player.activeHazards) {
    if (!touchesAabb(player, hazard)) player.activeHazards.delete(hazard);
  }

  player.velocityX = input.horizontal * config.moveSpeed;
  if (input.horizontal !== 0) player.facing = Math.sign(input.horizontal);

  let pulseActivated = false;
  if (input.pulse && player.grounded && player.pulseCooldownRemaining <= 0) {
    player.velocityY = -config.bassPulseImpulse;
    player.grounded = false;
    player.pulseCooldownRemaining = config.bassPulseCooldown;
    setPlayerState(player, PLAYER_STATE.LAUNCHING);
    pulseActivated = true;
  }

  const previousVelocityY = player.velocityY;
  const displacementX = player.velocityX * delta;
  const displacementY = previousVelocityY * delta + 0.5 * config.gravity * delta * delta;
  player.velocityY += config.gravity * delta;

  const contacts = moveWithCollisions(
    player,
    displacementX,
    displacementY,
    platforms,
    hazards,
  );
  player.grounded = contacts.grounded;

  if (player.x < 0) {
    player.x = 0;
    player.velocityX = Math.max(0, player.velocityX);
  } else if (player.x + player.width > world.width) {
    player.x = world.width - player.width;
    player.velocityX = Math.min(0, player.velocityX);
  }

  if (player.y < 0) {
    player.y = 0;
    player.velocityY = Math.max(0, player.velocityY);
  }
  if (player.y + player.height > world.height) {
    player.y = world.height - player.height;
    player.velocityY = 0;
    player.grounded = true;
  }

  const landed = player.grounded && !wasGrounded;
  const landedPlatform = landed ? contacts.groundedPlatform : undefined;
  if (landed) player.impact = 1;

  let hazardHit = false;
  let gameOver = false;
  if (contacts.hazardHit) {
    const firstContact = !player.activeHazards.has(contacts.hazardHit.hazard);
    player.activeHazards.add(contacts.hazardHit.hazard);
    if (firstContact) {
      hazardHit = true;
      if (player.invulnerabilityRemaining === 0) {
        player.health = Math.max(0, player.health - 1);
        player.invulnerabilityRemaining = config.hazardInvulnerability;
        player.hitFeedbackRemaining = 0.65;
        gameOver = player.health === 0;
      }

      player.velocityX = contacts.hazardHit.normalX === 0
        ? player.facing * config.hazardKnockbackSpeed
        : contacts.hazardHit.normalX * config.hazardKnockbackSpeed;
      player.velocityY = -config.hazardBounceImpulse;
      player.grounded = false;
      player.impact = 1;
      setPlayerState(player, PLAYER_STATE.LAUNCHING);
    }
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
  return { pulseActivated, hazardHit, gameOver, landed, landedPlatform };
}
