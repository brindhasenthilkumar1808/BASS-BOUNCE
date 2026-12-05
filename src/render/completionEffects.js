const DURATION = 1.8;
const COLORS = ["#66f5e1", "#ff63c3", "#ffe29a", "#b8a4ff"];

export function createCompletionEffects() {
  return { age: DURATION, x: 0, y: 0, particles: [] };
}

export function clearCompletionEffects(effects) {
  effects.age = DURATION;
  effects.particles.length = 0;
}

export function triggerCompletionEffects(effects, x, y) {
  effects.age = 0;
  effects.x = x;
  effects.y = y;
  effects.particles = Array.from({ length: 44 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 44;
    const speed = 90 + (index % 5) * 24;
    return {
      x,
      y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed - 44,
      age: 0,
      size: 2 + (index % 3),
      color: COLORS[index % COLORS.length],
      rotation: angle,
    };
  });
}

export function updateCompletionEffects(effects, delta) {
  if (effects.age >= DURATION) return;
  effects.age = Math.min(DURATION, effects.age + delta);
  for (const particle of effects.particles) {
    particle.age = effects.age;
    particle.x += particle.velocityX * delta;
    particle.y += particle.velocityY * delta;
    particle.velocityY += 140 * delta;
    particle.rotation += delta * 4;
  }
}

export function drawCompletionEffects(context, effects) {
  if (effects.age >= DURATION) return;

  const progress = effects.age / DURATION;
  context.save();
  for (let ring = 0; ring < 3; ring += 1) {
    const ringProgress = Math.max(0, Math.min(1, progress * 1.35 - ring * 0.16));
    context.globalAlpha = (1 - ringProgress) * 0.8;
    context.strokeStyle = ring % 2 === 0 ? "#66f5e1" : "#ff63c3";
    context.lineWidth = Math.max(1, 4 - ringProgress * 3);
    context.beginPath();
    context.arc(effects.x, effects.y, 14 + ringProgress * (62 + ring * 9), 0, Math.PI * 2);
    context.stroke();
  }

  for (const particle of effects.particles) {
    context.save();
    context.globalAlpha = Math.max(0, 1 - particle.age / DURATION);
    context.translate(particle.x, particle.y);
    context.rotate(particle.rotation);
    context.fillStyle = particle.color;
    context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 2.2);
    context.restore();
  }
  context.restore();
}
