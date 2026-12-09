const WAVE_DURATION = 0.58;
const PARTICLE_GRAVITY = 95;

export function createPulseEffects() {
  return { waves: [], particles: [] };
}

export function clearPulseEffects(effects) {
  effects.waves.length = 0;
  effects.particles.length = 0;
}

export function triggerPulseEffects(effects, x, y) {
  for (let index = 0; index < 3; index += 1) {
    effects.waves.push({
      x,
      y,
      age: -index * 0.09,
      duration: WAVE_DURATION,
      maxRadius: 102 + index * 24,
    });
  }

  const particleCount = 18;
  for (let index = 0; index < particleCount; index += 1) {
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / particleCount;
    const speed = 76 + (index % 4) * 22;
    effects.particles.push({
      x,
      y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      age: 0,
      lifetime: 0.34 + (index % 3) * 0.07,
      size: 2 + (index % 3) * 0.7,
      color: index % 2 === 0 ? "#66f5e1" : "#ff8ad7",
    });
  }
}

export function updatePulseEffects(effects, delta) {
  for (const wave of effects.waves) wave.age += delta;
  let waveCount = 0;
  for (const wave of effects.waves) {
    if (wave.age < wave.duration) effects.waves[waveCount++] = wave;
  }
  effects.waves.length = waveCount;

  for (const particle of effects.particles) {
    particle.age += delta;
    particle.x += particle.velocityX * delta;
    particle.y += particle.velocityY * delta + 0.5 * PARTICLE_GRAVITY * delta * delta;
    particle.velocityY += PARTICLE_GRAVITY * delta;
  }
  let particleCount = 0;
  for (const particle of effects.particles) {
    if (particle.age < particle.lifetime) effects.particles[particleCount++] = particle;
  }
  effects.particles.length = particleCount;
}

export function drawPulseEffects(context, effects) {
  context.save();
  for (const wave of effects.waves) {
    if (wave.age < 0) continue;
    const progress = wave.age / wave.duration;
    const alpha = (1 - progress) * 0.74;
    const radius = 22 + progress * wave.maxRadius;
    context.globalAlpha = alpha;
    context.lineWidth = Math.max(1, 4 * (1 - progress));
    context.strokeStyle = progress < 0.55 ? "#75fff0" : "#ff82d2";
    context.shadowColor = context.strokeStyle;
    context.shadowBlur = 12 * (1 - progress);
    context.beginPath();
    context.arc(wave.x, wave.y, radius, 0, Math.PI * 2);
    context.stroke();
  }

  context.shadowBlur = 8;
  for (const particle of effects.particles) {
    const progress = particle.age / particle.lifetime;
    context.globalAlpha = 1 - progress;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size * (1 - progress * 0.45), 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}
