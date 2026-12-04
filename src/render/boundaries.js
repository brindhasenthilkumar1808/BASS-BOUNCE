export function drawBoundaries(context, boundaries, floorY, beatPulse) {
  const { left, right, top } = boundaries;
  const glow = 0.18 + beatPulse * 0.12;

  context.save();
  for (const edge of [left, right]) {
    const inward = edge === left ? 1 : -1;
    const wash = context.createLinearGradient(edge, 0, edge + inward * 24, 0);
    wash.addColorStop(0, `rgba(102, 245, 225, ${glow})`);
    wash.addColorStop(1, "rgba(102, 245, 225, 0)");
    context.fillStyle = wash;
    context.fillRect(edge === left ? edge : edge - 24, top, 24, floorY - top);

    context.shadowColor = "#66f5e1";
    context.shadowBlur = 12 + beatPulse * 6;
    context.strokeStyle = `rgba(102, 245, 225, ${0.48 + beatPulse * 0.25})`;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(edge, top);
    context.lineTo(edge, floorY);
    context.stroke();
    context.shadowBlur = 0;

    context.fillStyle = "rgba(189, 255, 245, 0.7)";
    for (let y = top + 18; y < floorY - 12; y += 52) {
      context.fillRect(edge === left ? edge + 4 : edge - 6, y, 2, 13);
    }
  }

  const cap = context.createLinearGradient(left, top, right, top);
  cap.addColorStop(0, "rgba(102, 245, 225, 0.04)");
  cap.addColorStop(0.5, `rgba(102, 245, 225, ${0.15 + beatPulse * 0.1})`);
  cap.addColorStop(1, "rgba(255, 99, 195, 0.04)");
  context.fillStyle = cap;
  context.fillRect(left, top, right - left, 1);
  context.restore();
}
