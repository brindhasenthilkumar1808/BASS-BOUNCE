export function drawDestination(context, destination, beatPulse) {
  const { x, y, width, height } = destination;
  const glow = 0.36 + beatPulse * 0.22;

  context.save();
  context.fillStyle = `rgba(102, 245, 225, ${0.08 + beatPulse * 0.04})`;
  context.fillRect(x + 10, y + 22, width - 20, height - 22);

  context.shadowColor = "#66f5e1";
  context.shadowBlur = 12 + beatPulse * 8;
  context.strokeStyle = `rgba(102, 245, 225, ${glow})`;
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x + 8, y + height);
  context.lineTo(x + 8, y + 20);
  context.quadraticCurveTo(x + 8, y + 4, x + 24, y + 4);
  context.lineTo(x + width - 24, y + 4);
  context.quadraticCurveTo(x + width - 8, y + 4, x + width - 8, y + 20);
  context.lineTo(x + width - 8, y + height);
  context.stroke();

  context.shadowBlur = 0;
  context.fillStyle = "#b5fff4";
  context.font = "700 11px 'DM Mono', Consolas, monospace";
  context.textAlign = "center";
  context.fillText("FINISH", x + width / 2, y + 38);
  context.fillStyle = `rgba(102, 245, 225, ${0.5 + beatPulse * 0.3})`;
  context.fillRect(x + 22, y + height - 5, width - 44, 2);
  context.restore();
}
