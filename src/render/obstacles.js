export function drawObstacles(context, obstacles, beatPulse, elapsed = 0) {
  for (const obstacle of obstacles) {
    drawObstacle(context, obstacle, beatPulse, elapsed);
  }
}

export function drawObstacle(context, obstacle, beatPulse = 0, elapsed = 0) {
  if (obstacle.type === "moving-orb") {
    drawMovingOrb(context, obstacle, beatPulse, elapsed);
    return;
  }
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

function drawMovingOrb(context, obstacle, beatPulse, elapsed) {
  const { x, y, width, height, motion } = obstacle;
  const radius = Math.min(width, height) / 2;
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  context.save();
  if (motion.axis === "x") {
    context.strokeStyle = "rgba(255, 113, 160, 0.24)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(motion.min + radius, centerY);
    context.lineTo(motion.max + radius, centerY);
    context.stroke();
  } else {
    context.strokeStyle = "rgba(255, 113, 160, 0.24)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(centerX, motion.min + radius);
    context.lineTo(centerX, motion.max + radius);
    context.stroke();
  }

  const orb = context.createRadialGradient(
    centerX - radius * 0.3,
    centerY - radius * 0.35,
    1,
    centerX,
    centerY,
    radius,
  );
  orb.addColorStop(0, "#ffe4a3");
  orb.addColorStop(0.35, "#ff8c9c");
  orb.addColorStop(1, "#b73579");
  context.shadowColor = "#ff638e";
  context.shadowBlur = 12 + beatPulse * 8;
  context.fillStyle = orb;
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.strokeStyle = "rgba(255, 228, 163, 0.8)";
  context.lineWidth = 1;
  context.beginPath();
  context.arc(centerX, centerY, radius + 3, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = `rgba(255, 99, 142, ${0.2 + beatPulse * 0.2})`;
  context.lineWidth = 1;
  context.beginPath();
  context.arc(centerX, centerY, radius + 6 + Math.sin(elapsed * 5) * 1.5, elapsed * 2, elapsed * 2 + Math.PI * 1.35);
  context.stroke();
  context.restore();
}
