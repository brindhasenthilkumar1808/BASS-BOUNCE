export function drawTargets(context, targets, activatedIds, beatPulse) {
  for (const target of targets) {
    const active = activatedIds.has(target.id);
    const radius = target.radius;

    context.save();
    context.globalAlpha = active ? 1 : 0.74 + beatPulse * 0.2;
    context.shadowColor = target.color;
    context.shadowBlur = active ? 20 : 10 + beatPulse * 8;
    context.strokeStyle = target.color;
    context.lineWidth = active ? 3 : 2;
    context.beginPath();
    context.arc(target.x, target.y, radius + 5, 0, Math.PI * 2);
    context.stroke();

    context.fillStyle = target.color;
    context.beginPath();
    context.arc(target.x, target.y, radius * (active ? 0.74 : 0.5), 0, Math.PI * 2);
    context.fill();

    context.shadowBlur = 0;
    context.fillStyle = "#101426";
    context.font = "700 10px 'DM Mono', Consolas, monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(target.label, target.x, target.y);
    context.font = "600 8px 'DM Mono', Consolas, monospace";
    context.fillStyle = active ? target.color : "rgba(245, 244, 255, 0.62)";
    context.fillText(active ? "SYNCED" : "READY", target.x, target.y + radius + 18);
    context.restore();
  }
}
