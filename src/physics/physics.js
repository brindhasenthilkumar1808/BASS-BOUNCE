const MOVE_SPEED = 285;
const JUMP_SPEED = 650;
const GRAVITY = 1750;

export function stepPhysics(player, input, platforms, delta, worldWidth) {
  player.velocityX = input.horizontal * MOVE_SPEED;
  player.x = Math.max(0, Math.min(worldWidth - player.width, player.x + player.velocityX * delta));

  if (input.jump && player.grounded) {
    player.velocityY = -JUMP_SPEED;
    player.grounded = false;
  }

  const previousBottom = player.y + player.height;
  player.velocityY += GRAVITY * delta;
  player.y += player.velocityY * delta;
  player.grounded = false;

  if (player.velocityY < 0) return;
  const currentBottom = player.y + player.height;

  for (const platform of platforms) {
    const overlapsHorizontally = player.x + player.width > platform.x
      && player.x < platform.x + platform.width;
    const crossedTop = previousBottom <= platform.y && currentBottom >= platform.y;
    if (overlapsHorizontally && crossedTop) {
      player.y = platform.y - player.height;
      player.velocityY = 0;
      player.grounded = true;
      break;
    }
  }
}
