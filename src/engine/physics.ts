import type {
  ArenaBounds,
  ArenaObstacle,
  ExitGate,
  PhysicsBody,
  TrajectoryResult,
  Vec2,
  WallSide,
} from '../game/types';

export const CANVAS_WIDTH = 540;
export const CANVAS_HEIGHT = 960;

export const ARENA_BOUNDS: ArenaBounds = {
  left: 24,
  right: 516,
  top: 112,
  bottom: 816,
};

export const MAX_BODY_SPEED = 2250;
export const STOP_SPEED_THRESHOLD = 22;

export function vec(x: number, y: number): Vec2 {
  return { x, y };
}

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function mul(a: Vec2, s: number): Vec2 {
  return { x: a.x * s, y: a.y * s };
}

export function lenSq(v: Vec2): number {
  return v.x * v.x + v.y * v.y;
}

export function len(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function norm(v: Vec2): Vec2 {
  const l = Math.hypot(v.x, v.y);
  if (l < 1e-6) return { x: 0, y: 0 };
  return { x: v.x / l, y: v.y / l };
}

export function dot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export interface WallHitEvent {
  body: PhysicsBody;
  side: WallSide;
  x: number;
  y: number;
  impactSpeed: number;
}

export interface ObstacleHitEvent {
  body: PhysicsBody;
  obstacle: ArenaObstacle;
  x: number;
  y: number;
  nx: number;
  ny: number;
  impactSpeed: number;
}

export interface BodyHitEvent {
  a: PhysicsBody;
  b: PhysicsBody;
  x: number;
  y: number;
  nx: number;
  ny: number;
  impactSpeed: number;
}

export interface TeleportEvent {
  body: PhysicsBody;
  from: ArenaObstacle;
  to: ArenaObstacle;
}

export interface LaserHitEvent {
  body: PhysicsBody;
  obstacle: ArenaObstacle;
}

export interface PhysicsStepCallbacks {
  onWallHit?: (e: WallHitEvent) => void;
  onObstacleHit?: (e: ObstacleHitEvent) => void;
  onBodyHit?: (e: BodyHitEvent) => void;
  onTeleport?: (e: TeleportEvent) => void;
  onLaserHit?: (e: LaserHitEvent) => void;
  onExitGateEnter?: (body: PhysicsBody, gate: ExitGate) => void;
  wallBounceSpeedMult?: (body: PhysicsBody) => number;
  exitGates?: ExitGate[];
}

export function updatePendulums(obstacles: ArenaObstacle[], dt: number): void {
  for (const obs of obstacles) {
    if (obs.hitFlash && obs.hitFlash > 0) {
      obs.hitFlash = Math.max(0, obs.hitFlash - dt * 4);
    }
    if (obs.kind === 'pendulum' && obs.anchorX !== undefined && obs.anchorY !== undefined && obs.armLength !== undefined) {
      obs.angle = (obs.angle ?? 0) + (obs.angularSpeed ?? 1.4) * dt;
      obs.x = obs.anchorX + Math.cos(obs.angle) * obs.armLength;
      obs.y = obs.anchorY + Math.sin(obs.angle) * obs.armLength;
    }
  }
}

export function stepPhysics(
  bodies: PhysicsBody[],
  obstacles: ArenaObstacle[],
  bounds: ArenaBounds,
  dt: number,
  callbacks: PhysicsStepCallbacks
): void {
  const activeBodies = bodies.filter((b) => b.active);
  if (activeBodies.length === 0) return;

  let maxSpeed = 0;
  for (const b of activeBodies) {
    const s = Math.hypot(b.vx, b.vy);
    if (s > maxSpeed) maxSpeed = s;
  }

  // Dynamic substepping prevents fast shots from tunneling through walls, pillars, or small enemies
  const substeps = clamp(Math.ceil((maxSpeed * dt) / 5.5), 8, 28);
  const subDt = dt / substeps;

  for (let step = 0; step < substeps; step++) {
    updatePendulums(obstacles, subDt);

    // 1. Integrate positions & cooldowns
    for (const b of activeBodies) {
      if (!b.active) continue;
      if (b.teleportCooldown > 0) b.teleportCooldown = Math.max(0, b.teleportCooldown - subDt);
      if (b.laserCooldown > 0) b.laserCooldown = Math.max(0, b.laserCooldown - subDt);
      if (b.pendulumCooldown && b.pendulumCooldown > 0) {
        b.pendulumCooldown = Math.max(0, b.pendulumCooldown - subDt);
      }

      if (!b.immovable) {
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;
      }
    }

    // 2. Arena wall collisions
    for (const b of activeBodies) {
      if (!b.active || b.immovable) continue;
      const bounceMult = callbacks.wallBounceSpeedMult ? callbacks.wallBounceSpeedMult(b) : 1;

      if (b.x - b.radius < bounds.left) {
        const gates = callbacks.exitGates;
        if (b.kind === 'hero' && gates && gates.length > 0) {
          const leftGate = gates.find(
            (g) => g.side === 'left' && g.y !== undefined && Math.abs(b.y - g.y) <= g.width * 0.5 - b.radius * 0.1
          );
          if (leftGate) {
            callbacks.onExitGateEnter?.(b, leftGate);
            return;
          }
        }
        const impactSpeed = Math.abs(b.vx);
        b.x = bounds.left + b.radius;
        b.vx = Math.abs(b.vx) * b.restitution * bounceMult;
        b.vy *= bounceMult > 1 ? 1 + (bounceMult - 1) * 0.5 : 1;
        b.bounces++;
        callbacks.onWallHit?.({ body: b, side: 'left', x: bounds.left, y: b.y, impactSpeed });
      } else if (b.x + b.radius > bounds.right) {
        const gates = callbacks.exitGates;
        if (b.kind === 'hero' && gates && gates.length > 0) {
          const rightGate = gates.find(
            (g) => g.side === 'right' && g.y !== undefined && Math.abs(b.y - g.y) <= g.width * 0.5 - b.radius * 0.1
          );
          if (rightGate) {
            callbacks.onExitGateEnter?.(b, rightGate);
            return;
          }
        }
        const impactSpeed = Math.abs(b.vx);
        b.x = bounds.right - b.radius;
        b.vx = -Math.abs(b.vx) * b.restitution * bounceMult;
        b.vy *= bounceMult > 1 ? 1 + (bounceMult - 1) * 0.5 : 1;
        b.bounces++;
        callbacks.onWallHit?.({ body: b, side: 'right', x: bounds.right, y: b.y, impactSpeed });
      }

      if (b.y - b.radius < bounds.top) {
        // Check if a hero entered an open Peglin-style Exit Gate on the top wall!
        const gates = callbacks.exitGates;
        if (b.kind === 'hero' && gates && gates.length > 0) {
          const entered = gates.find(
            (g) => (g.side ?? 'top') === 'top' && Math.abs(b.x - g.x) <= g.width * 0.5 - b.radius * 0.15
          );
          if (entered) {
            callbacks.onExitGateEnter?.(b, entered);
            return;
          }
        }
        const impactSpeed = Math.abs(b.vy);
        b.y = bounds.top + b.radius;
        b.vy = Math.abs(b.vy) * b.restitution * bounceMult;
        b.vx *= bounceMult > 1 ? 1 + (bounceMult - 1) * 0.5 : 1;
        b.bounces++;
        callbacks.onWallHit?.({ body: b, side: 'top', x: b.x, y: bounds.top, impactSpeed });
      } else if (b.y + b.radius > bounds.bottom) {
        const impactSpeed = Math.abs(b.vy);
        b.y = bounds.bottom - b.radius;
        b.vy = -Math.abs(b.vy) * b.restitution * bounceMult;
        b.vx *= bounceMult > 1 ? 1 + (bounceMult - 1) * 0.5 : 1;
        b.bounces++;
        callbacks.onWallHit?.({ body: b, side: 'bottom', x: b.x, y: bounds.bottom, impactSpeed });
      }
    }

    // 3. Obstacle collisions & arena mechanics
    for (const b of activeBodies) {
      if (!b.active) continue;
      let onOil = false;

      for (const obs of obstacles) {
        if (obs.kind === 'bumper_rect' && obs.w && obs.h) {
          const halfW = obs.w * 0.5;
          const halfH = obs.h * 0.5;
          const closestX = clamp(b.x, obs.x - halfW, obs.x + halfW);
          const closestY = clamp(b.y, obs.y - halfH, obs.y + halfH);
          const dx = b.x - closestX;
          const dy = b.y - closestY;
          const dSq = dx * dx + dy * dy;

          if (dSq < b.radius * b.radius) {
            let nx = 0;
            let ny = 0;
            let overlap = 0;
            if (dSq > 1e-6) {
              const d = Math.sqrt(dSq);
              nx = dx / d;
              ny = dy / d;
              overlap = b.radius - d;
            } else {
              // Center is inside rect; push out via nearest edge
              const penLeft = b.x - (obs.x - halfW);
              const penRight = obs.x + halfW - b.x;
              const penTop = b.y - (obs.y - halfH);
              const penBottom = obs.y + halfH - b.y;
              const minPen = Math.min(penLeft, penRight, penTop, penBottom);
              if (minPen === penLeft) { nx = -1; overlap = penLeft + b.radius; }
              else if (minPen === penRight) { nx = 1; overlap = penRight + b.radius; }
              else if (minPen === penTop) { ny = -1; overlap = penTop + b.radius; }
              else { ny = 1; overlap = penBottom + b.radius; }
            }

            if (!b.immovable) {
              b.x += nx * overlap;
              b.y += ny * overlap;
              const vn = b.vx * nx + b.vy * ny;
              if (vn < 0) {
                const rest = Math.min(1.08, b.restitution * 1.05);
                b.vx -= (1 + rest) * vn * nx;
                b.vy -= (1 + rest) * vn * ny;
                b.bounces++;
                obs.hitFlash = 1;
                callbacks.onObstacleHit?.({
                  body: b,
                  obstacle: obs,
                  x: closestX,
                  y: closestY,
                  nx,
                  ny,
                  impactSpeed: -vn,
                });
              }
            }
          }
        } else if ((obs.kind === 'prism_pillar' || obs.kind === 'exit_peg') && obs.radius) {
          const dx = b.x - obs.x;
          const dy = b.y - obs.y;
          const minDist = b.radius + obs.radius;
          const dSq = dx * dx + dy * dy;
          if (dSq < minDist * minDist) {
            const d = dSq > 1e-6 ? Math.sqrt(dSq) : 0;
            const nx = d > 0 ? dx / d : 1;
            const ny = d > 0 ? dy / d : 0;
            const overlap = minDist - d;
            if (!b.immovable) {
              b.x += nx * overlap;
              b.y += ny * overlap;
              const vn = b.vx * nx + b.vy * ny;
              if (vn < 0) {
                // Prism pillars supercharge speed; exit pegs give lively Peglin bounces!
                const boost = obs.kind === 'prism_pillar' ? 1.22 : 1.06;
                b.vx -= (1 + boost) * vn * nx;
                b.vy -= (1 + boost) * vn * ny;
                b.bounces++;
                obs.hitFlash = 1;
                callbacks.onObstacleHit?.({
                  body: b,
                  obstacle: obs,
                  x: obs.x + nx * obs.radius,
                  y: obs.y + ny * obs.radius,
                  nx,
                  ny,
                  impactSpeed: -vn,
                });
              }
            }
          }
        } else if (obs.kind === 'pendulum' && obs.radius) {
          const dx = b.x - obs.x;
          const dy = b.y - obs.y;
          const minDist = b.radius + obs.radius;
          const dSq = dx * dx + dy * dy;
          if (dSq < minDist * minDist) {
            const d = dSq > 1e-6 ? Math.sqrt(dSq) : 0;
            const nx = d > 0 ? dx / d : 1;
            const ny = d > 0 ? dy / d : 0;
            const overlap = minDist - d;
            if (!b.immovable) {
              b.x += nx * overlap;
              b.y += ny * overlap;
              // Pendulum tangential velocity
              const tangSpeed = (obs.angularSpeed ?? 1.4) * (obs.armLength ?? 70);
              const ang = obs.angle ?? 0;
              const pvx = -Math.sin(ang) * tangSpeed;
              const pvy = Math.cos(ang) * tangSpeed;
              const rvx = b.vx - pvx;
              const rvy = b.vy - pvy;
              const vn = rvx * nx + rvy * ny;
              if (vn < 0 && !(b.pendulumCooldown && b.pendulumCooldown > 0)) {
                b.pendulumCooldown = 0.25;
                const rest = 1.15;
                b.vx -= (1 + rest) * vn * nx;
                b.vy -= (1 + rest) * vn * ny;
                // Add kick so stationary bodies get smacked by swinging pendulum
                b.vx += nx * 180;
                b.vy += ny * 180;
                obs.hitFlash = 1;
                callbacks.onObstacleHit?.({
                  body: b,
                  obstacle: obs,
                  x: obs.x + nx * obs.radius,
                  y: obs.y + ny * obs.radius,
                  nx,
                  ny,
                  impactSpeed: Math.abs(vn) + 180,
                });
              }
            }
          }
        } else if (obs.kind === 'oil_slick' && obs.radius) {
          const d = dist(b.x, b.y, obs.x, obs.y);
          if (d < obs.radius + b.radius * 0.4) {
            onOil = true;
            const spd = Math.hypot(b.vx, b.vy);
            if (spd > 50 && spd < MAX_BODY_SPEED * 0.85) {
              const oilBoost = 1 + 0.55 * subDt;
              b.vx *= oilBoost;
              b.vy *= oilBoost;
            }
          }
        } else if (obs.kind === 'teleporter' && obs.radius && obs.pairId) {
          if (b.teleportCooldown <= 0 && !b.immovable) {
            const spd = Math.hypot(b.vx, b.vy);
            if (spd > 45 && dist(b.x, b.y, obs.x, obs.y) < obs.radius * 0.72 + b.radius * 0.35) {
              const target = obstacles.find(
                (o) => o.kind === 'teleporter' && o.pairId === obs.pairId && o.id !== obs.id
              );
              if (target) {
                const dir = norm({ x: b.vx, y: b.vy });
                b.x = clamp(
                  target.x + dir.x * ((target.radius ?? 24) * 0.6),
                  bounds.left + b.radius,
                  bounds.right - b.radius
                );
                b.y = clamp(
                  target.y + dir.y * ((target.radius ?? 24) * 0.6),
                  bounds.top + b.radius,
                  bounds.bottom - b.radius
                );
                b.teleportCooldown = 0.28;
                // Slight momentum surge exiting a Bazaar portal
                b.vx *= 1.08;
                b.vy *= 1.08;
                obs.hitFlash = 1;
                target.hitFlash = 1;
                callbacks.onTeleport?.({ body: b, from: obs, to: target });
              }
            }
          }
        } else if (obs.kind === 'laser_moat' && obs.active && obs.w && obs.h) {
          if (b.laserCooldown <= 0) {
            const halfW = obs.w * 0.5;
            const halfH = obs.h * 0.5;
            const closestX = clamp(b.x, obs.x - halfW, obs.x + halfW);
            const closestY = clamp(b.y, obs.y - halfH, obs.y + halfH);
            const dx = b.x - closestX;
            const dy = b.y - closestY;
            if (dx * dx + dy * dy < b.radius * b.radius * 0.7) {
              b.laserCooldown = 0.35;
              obs.hitFlash = 1;
              callbacks.onLaserHit?.({ body: b, obstacle: obs });
            }
          }
        }
      }

      // 4. Friction / damping per substep
      if (!b.immovable) {
        const effFriction = onOil ? b.friction * 0.12 : b.friction;
        const damping = Math.pow(1 - effFriction, subDt * 60);
        b.vx *= damping;
        b.vy *= damping;

        // Speed cap
        const spd = Math.hypot(b.vx, b.vy);
        if (spd > MAX_BODY_SPEED) {
          const s = MAX_BODY_SPEED / spd;
          b.vx *= s;
          b.vy *= s;
        } else if (spd < STOP_SPEED_THRESHOLD && b.kind !== 'afterimage') {
          b.vx = 0;
          b.vy = 0;
        }
      }
    }

    // 5. Circle-circle collisions between bodies
    for (let i = 0; i < activeBodies.length; i++) {
      const a = activeBodies[i];
      if (!a.active) continue;

      for (let j = i + 1; j < activeBodies.length; j++) {
        const b = activeBodies[j];
        if (!b.active) continue;

        // Afterimages pass through heroes, peas & other afterimages; only hit enemies
        if (
          (a.kind === 'afterimage' && b.kind !== 'enemy') ||
          (b.kind === 'afterimage' && a.kind !== 'enemy')
        ) {
          continue;
        }
        // Pea only bounces heroes (enemies pass through Pea so Pea never traps enemies!)
        if (
          (a.kind === 'pea' && b.kind !== 'hero') ||
          (b.kind === 'pea' && a.kind !== 'hero')
        ) {
          continue;
        }

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const dSq = dx * dx + dy * dy;

        if (dSq < minDist * minDist) {
          const d = dSq > 1e-6 ? Math.sqrt(dSq) : 0;
          const nx = d > 0 ? dx / d : 1;
          const ny = d > 0 ? dy / d : 0;
          const overlap = minDist - d;

          // Afterimage does not push enemies physically heavily, just deals chromatic strike & reflects lightly
          if (a.kind === 'afterimage' || b.kind === 'afterimage') {
            const proj = a.kind === 'afterimage' ? a : b;
            const enemy = a.kind === 'enemy' ? a : b;
            const impactSpeed = Math.hypot(proj.vx - enemy.vx, proj.vy - enemy.vy);
            callbacks.onBodyHit?.({
              a,
              b,
              x: a.x + nx * a.radius,
              y: a.y + ny * a.radius,
              nx,
              ny,
              impactSpeed,
            });
            continue;
          }

          const invMassA = a.immovable ? 0 : 1 / a.mass;
          const invMassB = b.immovable ? 0 : 1 / b.mass;
          const invMassSum = invMassA + invMassB;
          if (invMassSum <= 0) continue;

          // Positional separation
          const sepA = (overlap * invMassA) / invMassSum;
          const sepB = (overlap * invMassB) / invMassSum;
          a.x -= nx * sepA;
          a.y -= ny * sepA;
          b.x += nx * sepB;
          b.y += ny * sepB;

          // Relative velocity along normal
          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const vn = rvx * nx + rvy * ny;

          if (vn < 0) {
            const rest = Math.max(a.restitution, b.restitution);
            const jImp = (-(1 + rest) * vn) / invMassSum;
            const ix = jImp * nx;
            const iy = jImp * ny;

            if (!a.immovable) {
              a.vx -= ix * invMassA;
              a.vy -= iy * invMassA;
            }
            if (!b.immovable) {
              b.vx += ix * invMassB;
              b.vy += iy * invMassB;
            }

            // Keep inside bounds after separation
            for (const body of [a, b]) {
              if (!body.immovable) {
                body.x = clamp(body.x, bounds.left + body.radius, bounds.right - body.radius);
                body.y = clamp(body.y, bounds.top + body.radius, bounds.bottom - body.radius);
              }
            }

            callbacks.onBodyHit?.({
              a,
              b,
              x: a.x + nx * a.radius,
              y: a.y + ny * a.radius,
              nx,
              ny,
              impactSpeed: -vn,
            });
          }
        }
      }
    }
  }
}

/**
 * Casts a circle of radius `radius` from `(startX, startY)` along unit direction `(dirX, dirY)`
 * and computes the crisp trajectory including the first wall/obstacle bounce and first entity hit!
 */
export function predictTrajectory(
  startX: number,
  startY: number,
  dirX: number,
  dirY: number,
  radius: number,
  launcherId: string,
  bodies: PhysicsBody[],
  obstacles: ArenaObstacle[],
  bounds: ArenaBounds,
  maxLength = 760,
  exitGates: ExitGate[] = []
): TrajectoryResult {
  const points: Vec2[] = [{ x: startX, y: startY }];
  let bouncePoint: Vec2 | null = null;
  let firstHitBodyId: string | null = null;
  let firstHitKind: 'enemy' | 'ally' | 'pea' | null = null;
  let firstHitPoint: Vec2 | null = null;
  let hitGateId: string | null = null;

  let cx = startX;
  let cy = startY;
  let dx = dirX;
  let dy = dirY;
  const stepSize = 5;
  let traveled = 0;
  let bounced = false;
  let postBounceTraveled = 0;
  const maxPostBounce = 280;

  while (traveled < maxLength) {
    cx += dx * stepSize;
    cy += dy * stepSize;
    traveled += stepSize;
    if (bounced) {
      postBounceTraveled += stepSize;
      if (postBounceTraveled >= maxPostBounce) break;
    }

    // Check first body hit
    if (!firstHitBodyId) {
      for (const b of bodies) {
        if (!b.active || b.id === launcherId || b.kind === 'afterimage') continue;
        const hitDist = radius + b.radius;
        const ddx = b.x - cx;
        const ddy = b.y - cy;
        if (ddx * ddx + ddy * ddy <= hitDist * hitDist) {
          firstHitBodyId = b.id;
          firstHitKind = b.kind === 'hero' ? 'ally' : b.kind === 'pea' ? 'pea' : 'enemy';
          firstHitPoint = { x: cx, y: cy };
          points.push({ x: cx, y: cy });
          return { points, bouncePoint, firstHitBodyId, firstHitKind, firstHitPoint };
        }
      }
    }

    // Check wall collision (including side-wall Secret Doors & top-wall Exit Gates!)
    let hitNormal: Vec2 | null = null;
    if (cx - radius <= bounds.left) {
      if (exitGates.length > 0) {
        const lg = exitGates.find(
          (g) => g.side === 'left' && g.y !== undefined && Math.abs(cy - g.y) <= g.width * 0.5 - radius * 0.1
        );
        if (lg) {
          hitGateId = lg.nodeId;
          points.push({ x: bounds.left, y: cy });
          return { points, bouncePoint, firstHitBodyId, firstHitKind, firstHitPoint, hitGateId };
        }
      }
      cx = bounds.left + radius;
      hitNormal = { x: 1, y: 0 };
    } else if (cx + radius >= bounds.right) {
      if (exitGates.length > 0) {
        const rg = exitGates.find(
          (g) => g.side === 'right' && g.y !== undefined && Math.abs(cy - g.y) <= g.width * 0.5 - radius * 0.1
        );
        if (rg) {
          hitGateId = rg.nodeId;
          points.push({ x: bounds.right, y: cy });
          return { points, bouncePoint, firstHitBodyId, firstHitKind, firstHitPoint, hitGateId };
        }
      }
      cx = bounds.right - radius;
      hitNormal = { x: -1, y: 0 };
    } else if (cy - radius <= bounds.top) {
      if (exitGates.length > 0) {
        const gate = exitGates.find(
          (g) => (g.side ?? 'top') === 'top' && Math.abs(cx - g.x) <= g.width * 0.5 - radius * 0.15
        );
        if (gate) {
          hitGateId = gate.nodeId;
          points.push({ x: cx, y: bounds.top });
          return { points, bouncePoint, firstHitBodyId, firstHitKind, firstHitPoint, hitGateId };
        }
      }
      cy = bounds.top + radius;
      hitNormal = { x: 0, y: 1 };
    } else if (cy + radius >= bounds.bottom) {
      cy = bounds.bottom - radius;
      hitNormal = { x: 0, y: -1 };
    }

    // Check solid obstacle collisions (bumper_rect & prism_pillar)
    if (!hitNormal) {
      for (const obs of obstacles) {
        if (obs.kind === 'bumper_rect' && obs.w && obs.h) {
          const halfW = obs.w * 0.5;
          const halfH = obs.h * 0.5;
          const closestX = clamp(cx, obs.x - halfW, obs.x + halfW);
          const closestY = clamp(cy, obs.y - halfH, obs.y + halfH);
          const ox = cx - closestX;
          const oy = cy - closestY;
          const dSq = ox * ox + oy * oy;
          if (dSq < radius * radius) {
            const d = Math.max(0.001, Math.sqrt(dSq));
            hitNormal = { x: ox / d, y: oy / d };
            cx = closestX + hitNormal.x * radius;
            cy = closestY + hitNormal.y * radius;
            break;
          }
        } else if ((obs.kind === 'prism_pillar' || obs.kind === 'exit_peg') && obs.radius) {
          const ox = cx - obs.x;
          const oy = cy - obs.y;
          const minDist = radius + obs.radius;
          const dSq = ox * ox + oy * oy;
          if (dSq < minDist * minDist) {
            const d = Math.max(0.001, Math.sqrt(dSq));
            hitNormal = { x: ox / d, y: oy / d };
            cx = obs.x + hitNormal.x * minDist;
            cy = obs.y + hitNormal.y * minDist;
            break;
          }
        }
      }
    }

    if (hitNormal) {
      points.push({ x: cx, y: cy });
      if (!bounced) {
        bounced = true;
        bouncePoint = { x: cx, y: cy };
        const vn = dx * hitNormal.x + dy * hitNormal.y;
        dx = dx - 2 * vn * hitNormal.x;
        dy = dy - 2 * vn * hitNormal.y;
        const n = norm({ x: dx, y: dy });
        dx = n.x;
        dy = n.y;
      } else {
        break;
      }
    }
  }

  points.push({ x: cx, y: cy });
  return { points, bouncePoint, firstHitBodyId, firstHitKind, firstHitPoint, hitGateId };
}
