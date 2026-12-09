function overlapsOnAxis(minA, maxA, minB, maxB) {
  return minA < maxB && maxA > minB;
}

function getAxisTimes(minA, maxA, minB, maxB, displacement) {
  if (displacement === 0) {
    if (!overlapsOnAxis(minA, maxA, minB, maxB)) return null;
    return [-Infinity, Infinity];
  }

  if (displacement > 0) {
    return [(minB - maxA) / displacement, (maxB - minA) / displacement];
  }
  return [(maxB - minA) / displacement, (minB - maxA) / displacement];
}

export function intersectsAabb(a, b) {
  return overlapsOnAxis(a.x, a.x + a.width, b.x, b.x + b.width)
    && overlapsOnAxis(a.y, a.y + a.height, b.y, b.y + b.height);
}

export function touchesAabb(a, b) {
  const horizontalGap = Math.max(b.x - (a.x + a.width), a.x - (b.x + b.width), 0);
  const verticalGap = Math.max(b.y - (a.y + a.height), a.y - (b.y + b.height), 0);
  return horizontalGap <= 1e-7 && verticalGap <= 1e-7;
}

export function sweepAabb(moving, displacementX, displacementY, target) {
  if (intersectsAabb(moving, target)) {
    const overlapX = Math.min(moving.x + moving.width, target.x + target.width)
      - Math.max(moving.x, target.x);
    const overlapY = Math.min(moving.y + moving.height, target.y + target.height)
      - Math.max(moving.y, target.y);
    if (overlapX < overlapY) {
      const normalX = moving.x + moving.width / 2 < target.x + target.width / 2 ? -1 : 1;
      if (displacementX * normalX >= 0) return null;
      return { time: 0, normalX, normalY: 0 };
    }

    const normalY = moving.y + moving.height / 2 < target.y + target.height / 2 ? -1 : 1;
    if (displacementY * normalY >= 0) return null;
    return { time: 0, normalX: 0, normalY };
  }

  const xTimes = getAxisTimes(
    moving.x,
    moving.x + moving.width,
    target.x,
    target.x + target.width,
    displacementX,
  );
  const yTimes = getAxisTimes(
    moving.y,
    moving.y + moving.height,
    target.y,
    target.y + target.height,
    displacementY,
  );
  if (!xTimes || !yTimes) return null;

  const entryTime = Math.max(xTimes[0], yTimes[0]);
  const exitTime = Math.min(xTimes[1], yTimes[1]);
  if (entryTime > exitTime || entryTime < 0 || entryTime > 1 || exitTime < 0) return null;

  if (xTimes[0] > yTimes[0]) {
    return { time: entryTime, normalX: displacementX > 0 ? -1 : 1, normalY: 0 };
  }
  return { time: entryTime, normalX: 0, normalY: displacementY > 0 ? -1 : 1 };
}

function findEarliestCollision(player, displacementX, displacementY, platforms, hazards) {
  let earliest;
  for (const platform of platforms) {
    const contact = sweepAabb(player, displacementX, displacementY, platform);
    if (contact && (!earliest || contact.time < earliest.time)) {
      earliest = { ...contact, kind: "platform", target: platform };
    }
  }

  for (const hazard of hazards) {
    const contact = sweepMovingHazard(player, displacementX, displacementY, hazard);
    if (contact && (!earliest || contact.time < earliest.time)) {
      earliest = { ...contact, kind: "hazard", target: hazard };
    }
  }
  return earliest;
}

// Test against the hazard's whole frame-to-frame path. This prevents a moving
// orb from tunnelling through the player when it crosses between render frames.
function sweepMovingHazard(player, displacementX, displacementY, hazard) {
  const contact = sweepAabb(player, displacementX, displacementY, hazard);
  if (contact) return contact;
  if (!Number.isFinite(hazard.previousX) || !Number.isFinite(hazard.previousY)) return null;

  const hazardDeltaX = hazard.x - hazard.previousX;
  const hazardDeltaY = hazard.y - hazard.previousY;
  const previousHazard = hazard.previousBounds || { ...hazard };
  previousHazard.x = hazard.previousX;
  previousHazard.y = hazard.previousY;
  const relativeContact = sweepAabb(
    player,
    displacementX - hazardDeltaX,
    displacementY - hazardDeltaY,
    previousHazard,
  );
  return relativeContact;
}

export function moveWithCollisions(player, displacementX, displacementY, platforms, hazards) {
  let remainingX = displacementX;
  let remainingY = displacementY;
  let hazardHit;

  for (let iteration = 0; iteration < 4; iteration += 1) {
    const collision = findEarliestCollision(
      player,
      remainingX,
      remainingY,
      platforms,
      hazards,
    );
    if (!collision) {
      player.x += remainingX;
      player.y += remainingY;
      break;
    }

    player.x += remainingX * collision.time;
    player.y += remainingY * collision.time;

    if (collision.normalX < 0) player.x = collision.target.x - player.width;
    if (collision.normalX > 0) player.x = collision.target.x + collision.target.width;
    if (collision.normalY < 0) player.y = collision.target.y - player.height;
    if (collision.normalY > 0) player.y = collision.target.y + collision.target.height;

    if (collision.kind === "hazard") {
      hazardHit = { hazard: collision.target, ...collision };
      break;
    }

    const remainingTime = 1 - collision.time;
    if (collision.normalX !== 0) {
      remainingX = 0;
      player.velocityX = 0;
      remainingY *= remainingTime;
    }
    if (collision.normalY !== 0) {
      remainingY = 0;
      player.velocityY = 0;
      remainingX *= remainingTime;
    }
    if (remainingTime === 0) break;
  }

  const groundedPlatform = platforms.find((platform) => (
    Math.abs(player.y + player.height - platform.y) < 1e-7
      && overlapsOnAxis(player.x, player.x + player.width, platform.x, platform.x + platform.width)
  ));
  return { grounded: Boolean(groundedPlatform), groundedPlatform, hazardHit };
}
