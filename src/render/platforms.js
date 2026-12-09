const gradientCache = new WeakMap();

export function drawPlatforms(context, platforms, beatPulse, elapsed = 0) {
  for (const platform of platforms) {
    drawPlatform(context, platform, beatPulse, elapsed);
  }
}

export function drawPlatform(context, platform, beatPulse = 0, elapsed = 0) {
  const { x, y, width, height, ground } = platform;
  const edgeColor = ground ? "#ff63c3" : "#66f5e1";
  let contextCache = gradientCache.get(context);
  if (!contextCache) {
    contextCache = new WeakMap();
    gradientCache.set(context, contextCache);
  }
  let body = contextCache.get(platform);
  if (!body) {
    body = context.createLinearGradient(0, y, 0, y + height);
    body.addColorStop(0, ground ? "#30203e" : "#202944");
    body.addColorStop(1, ground ? "#171629" : "#151b31");
    contextCache.set(platform, body);
  }

  context.save();
  context.shadowColor = ground ? "rgba(255, 91, 194, 0.32)" : "rgba(102, 245, 225, 0.26)";
  context.shadowBlur = ground ? 18 + beatPulse * 8 : 13 + beatPulse * 5;
  context.fillStyle = body;
  if (ground) {
    context.fillRect(x, y, width, height);
  } else {
    context.beginPath();
    context.roundRect(x, y, width, height, 5);
    context.fill();
  }

  context.shadowBlur = 0;
  context.fillStyle = edgeColor;
  context.globalAlpha = 0.88 + beatPulse * 0.12;
  context.beginPath();
  context.roundRect(x, y, width, ground ? 3 : 3, ground ? 0 : 2);
  context.fill();
  context.globalAlpha = 1;

  context.fillStyle = ground ? "rgba(255, 99, 195, 0.12)" : "rgba(102, 245, 225, 0.1)";
  for (let detailX = x + 18; detailX < x + width - 8; detailX += 42) {
    context.fillRect(detailX, y + Math.min(7, height - 2), 14, 1);
  }

  if (!ground) {
    context.fillStyle = "rgba(169, 185, 224, 0.22)";
    context.fillRect(x + 13, y + height - 3, Math.max(0, width - 26), 1);
    context.fillStyle = "rgba(102, 245, 225, 0.54)";
    context.fillRect(x + 8, y + height, 2, 4);
    context.fillRect(x + width - 10, y + height, 2, 4);
    const sweep = (Math.sin(elapsed * 2.2 + x * 0.01) + 1) / 2;
    context.globalAlpha = 0.22;
    context.fillStyle = "#d9fff8";
    context.fillRect(x + 12 + sweep * Math.max(0, width - 30), y + 4, 13, 1);
  }
  context.restore();
}
