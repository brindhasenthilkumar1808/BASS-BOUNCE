export function drawObstacles(context, obstacles, beatPulse) {
  for (const obstacle of obstacles) {
    drawObstacle(context, obstacle, beatPulse);
  }
}

export function drawObstacle(context, obstacle, beatPulse = 0) {
  if (obstacle.type !== "spikes") {
    throw new Error(`Unknown obstacle type: ${obstacle.type}`);
  }

  const { x, y, width, height, count } = obstacle;
  const spikeWidth = width / count;
  const glow = context.createLinearGradient(x, y, x, y + height);
  glow.addColorStop(0, "#ffb06e");
  glow.addColorStop(0.45, "#ff5d9d");
  glow.addColorStop(1, "#a72c72");

  context.save();
  context.shadowColor = "#ff5d9d";
  context.shadowBlur = 8 + beatPulse * 8;
  context.fillStyle = glow;
  for (let index = 0; index < count; index += 1) {
    const startX = x + index * spikeWidth;
    context.beginPath();
    context.moveTo(startX, y + height);
    context.lineTo(startX + spikeWidth / 2, y);
    context.lineTo(startX + spikeWidth, y + height);
    context.closePath();
    context.fill();
  }

  context.shadowBlur = 0;
  context.fillStyle = "rgba(255, 178, 120, 0.72)";
  context.fillRect(x, y + height - 2, width, 2);
  context.restore();
}
