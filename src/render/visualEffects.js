const MAX_PARTICLES = 96;
const PARTICLE_LIFETIME = 0.52;
const TRANSITION_DURATION = 0.28;
const COLORS = ["#66f5e1", "#ff63c3", "#ffe29a", "#b8a4ff"];

export function createVisualEffects() {
  return { particles: [], rings: [], flashes: [], transitionAge: TRANSITION_DURATION };
}

export function clearVisualEffects(effects) {
  effects.particles.length = 0;
  effects.rings.length = 0;
  effects.flashes.length = 0;
  effects.transitionAge = TRANSITION_DURATION;
}

export function triggerScreenTransition(effects) {
  effects.transitionAge = 0;
}

export function triggerLandingEffect(effects, x, y, color = "#66f5e1") {
  if (reducedMotion()) return;
  addBurst(effects, x, y, color, 9, 60, 140);
  effects.rings.push({ x, y, age: 0, duration: 0.34, startRadius: 8, endRadius: 34, color });
}

export function triggerTargetEffect(effects, x, y, color) {
  if (reducedMotion()) return;
  addBurst(effects, x, y, color, 10, 55, 115);
  effects.rings.push({ x, y, age: 0, duration: 0.42, startRadius: 10, endRadius: 42, color });
  effects.rings.push({ x, y, age: -0.08, duration: 0.42, startRadius: 8, endRadius: 32, color });
}

export function triggerCollisionEffect(effects, x, y) {
  addBurst(effects, x, y, "#ff9b7b", 12, 70, 150);
  effects.flashes.push({ age: 0, duration: 0.2, x, y, color: "#ff9b7b" });
}

export function updateVisualEffects(effects, delta) {
  effects.transitionAge = Math.min(TRANSITION_DURATION, effects.transitionAge + delta);
  for (const particle of effects.particles) {
    particle.age += delta;
    particle.x += particle.velocityX * delta;
    particle.y += particle.velocityY * delta;
    particle.velocityY += 100 * delta;
  }
  let particleCount = 0;
  for (const particle of effects.particles) {
    if (particle.age < particle.lifetime) effects.particles[particleCount++] = particle;
  }
  effects.particles.length = particleCount;
  for (const ring of effects.rings) ring.age += delta;
  let ringCount = 0;
  for (const ring of effects.rings) {
    if (ring.age < ring.duration) effects.rings[ringCount++] = ring;
  }
  effects.rings.length = ringCount;
  for (const flash of effects.flashes) flash.age += delta;
  let flashCount = 0;
  for (const flash of effects.flashes) {
    if (flash.age < flash.duration) effects.flashes[flashCount++] = flash;
  }
  effects.flashes.length = flashCount;
}

export function drawVisualEffects(context, effects) {
  context.save();
  for (const ring of effects.rings) {
    if (ring.age < 0) continue;
    const progress = ring.age / ring.duration;
    const radius = ring.startRadius + (ring.endRadius - ring.startRadius) * progress;
    context.globalAlpha = (1 - progress) * 0.68;
    context.strokeStyle = ring.color;
    context.shadowColor = ring.color;
    context.shadowBlur = 10 * (1 - progress);
    context.lineWidth = Math.max(1, 3 * (1 - progress));
    context.beginPath();
    context.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
    context.stroke();
  }

  for (const particle of effects.particles) {
    const progress = particle.age / particle.lifetime;
    context.globalAlpha = 1 - progress;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 8;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size * (1 - progress * 0.5), 0, Math.PI * 2);
    context.fill();
  }

  for (const flash of effects.flashes) {
    const progress = flash.age / flash.duration;
    context.globalAlpha = (1 - progress) * 0.18;
    context.fillStyle = flash.color;
    context.fillRect(0, 0, 960, 540);
  }
  context.restore();

  const transitionProgress = effects.transitionAge / TRANSITION_DURATION;
  if (transitionProgress < 1) {
    context.save();
    context.globalAlpha = 0.24 * (1 - transitionProgress);
    context.fillStyle = "#090b18";
    context.fillRect(0, 0, 960, 540);
    context.restore();
  }
}

function addBurst(effects, x, y, color, count, minSpeed, maxSpeed) {
  const available = Math.max(0, MAX_PARTICLES - effects.particles.length);
  for (let index = 0; index < Math.min(count, available); index += 1) {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const speed = minSpeed + (index % 4) / 3 * (maxSpeed - minSpeed);
    effects.particles.push({
      x,
      y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      age: 0,
      lifetime: PARTICLE_LIFETIME - (index % 3) * 0.06,
      size: 1.5 + (index % 3),
      color: index % 3 === 0 ? color : COLORS[index % COLORS.length],
    });
  }
}

function reducedMotion() {
  return document.documentElement.classList.contains("reduced-motion")
    || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
