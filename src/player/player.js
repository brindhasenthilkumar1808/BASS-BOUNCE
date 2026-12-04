export function createPlayer(spawn) {
  const player = {
    x: spawn.x,
    y: spawn.y,
    width: 26,
    height: 34,
    velocityX: 0,
    velocityY: 0,
    grounded: false,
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
}
