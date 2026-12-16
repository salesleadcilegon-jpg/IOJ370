// Articulated Voxel Villagers (with Personal-Space Steering, Right-Hand Passing, Bus-Stop Queueing,
// Boarding, Riding & Alighting) and Tactile World Props.

import * as THREE from "three";
import { mergeSmoothMeshInstances } from "./smooth_merge.js";
import {
  appearanceSignature,
  buildCharacterAvatarRig,
  sanitizeAppearance,
} from "./character_system.js";

const SKIN_TONES = ["#f5cfa8", "#e6b48a", "#c98e63", "#8d5838", "#f7dcc0"];
const PANTS_COLORS = ["#394a6d", "#4b4f59", "#6b4f3a", "#3d6b5e", "#54476e"];

const ISLAND_HALF_EXTENT = 163.5;
const ISLAND_SUPERELLIPSE_EXP = 3.1;

function getIslandInlandMargin(x, z) {
  const ax = Math.abs(x) / ISLAND_HALF_EXTENT;
  const az = Math.abs(z) / ISLAND_HALF_EXTENT;
  const superDist =
    Math.pow(
      Math.pow(ax, ISLAND_SUPERELLIPSE_EXP) + Math.pow(az, ISLAND_SUPERELLIPSE_EXP),
      1 / ISLAND_SUPERELLIPSE_EXP,
    ) * ISLAND_HALF_EXTENT;
  const theta = Math.atan2(z, x);
  const warp =
    9.2 * Math.cos(2 * theta + 1.55) +
    7.8 * Math.sin(3 * theta + 0.75) +
    5.6 * Math.cos(4 * theta + 3.08) +
    4.1 * Math.sin(5 * theta - 0.85) +
    2.6 * Math.cos(7 * theta + 0.4);
  return ISLAND_HALF_EXTENT + warp - superDist;
}

function clampVillagerToIsland(x, z, minMargin = 2.0) {
  if (getIslandInlandMargin(x, z) >= minMargin) return [x, z];
  const r = Math.hypot(x, z);
  if (r < 0.001) return [0, 0];
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) * 0.5;
    if (getIslandInlandMargin(x * mid, z * mid) >= minMargin) lo = mid;
    else hi = mid;
  }
  return [x * lo, z * lo];
}

function resolveVillagerAppearance(villager, index = 0) {
  if (villager?.avatar && typeof villager.avatar === "object") {
    return sanitizeAppearance({
      name: villager.smtAccount?.name || villager.name || "",
      ...villager.avatar,
    });
  }
  return sanitizeAppearance({
    name: villager?.smtAccount?.name || villager?.name || "",
    skin: villager?.skinColor || SKIN_TONES[index % SKIN_TONES.length],
    topColor: villager?.shirtColor || "#4c82d4",
    bottomColor: villager?.pantsColor || PANTS_COLORS[index % PANTS_COLORS.length],
    hatColor: villager?.hatColor || "#f5b82e",
  });
}

export function buildVillagerRig(villager, index = 0) {
  const initialAppearance = resolveVillagerAppearance(villager, index);
  const avatarRig = buildCharacterAvatarRig(initialAppearance, {
    isLocalPlayer: false,
    scale: 0.145,
    castShadow: false,
  });
  const root = avatarRig.root;

  // Generous invisible raycast collider cylinder for effortless character selection
  const hitGeo = new THREE.CylinderGeometry(0.75, 0.75, 2.25, 10);
  hitGeo.translate(0, 1.12, 0);
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.userData.villagerId = villager.id;
  root.add(hitMesh);

  root.userData.villagerId = villager.id;
  const origRigDispose = avatarRig.dispose;
  root.userData.dispose = () => {
    origRigDispose?.();
    hitGeo.dispose();
    hitMat.dispose();
    root.traverse((o) => {
      if (o.isSprite && o.material) {
        o.material.map?.dispose?.();
        o.material.dispose?.();
      }
    });
  };

  return {
    root,
    avatarRig,
    headPivot: avatarRig.headPivot,
    leftLeg: avatarRig.leftLeg,
    rightLeg: avatarRig.rightLeg,
    leftArm: avatarRig.leftArm,
    rightArm: avatarRig.rightArm,
    hitMesh,
  };
}

function createVillagerNameplateSprite(data) {
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 104;
  const ctx = canvas.getContext("2d");

  const nik = data?.smtAccount?.nik ? `${data.smtAccount.nik}` : "";
  const fullName = String(data?.smtAccount?.name || data?.name || "SMT");
  const shortName = fullName.length > 22 ? `${fullName.slice(0, 21)}…` : fullName;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Crisp rounded floating dark label
  const padX = 12;
  const r = 18;
  ctx.beginPath();
  ctx.moveTo(padX + r, 10);
  ctx.arcTo(canvas.width - padX, 10, canvas.width - padX, 94, r);
  ctx.arcTo(canvas.width - padX, 94, padX, 94, r);
  ctx.arcTo(padX, 94, padX, 10, r);
  ctx.arcTo(padX, 10, canvas.width - padX, 10, r);
  ctx.closePath();

  ctx.fillStyle = "rgba(12, 24, 32, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(74, 232, 255, 0.72)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (nik) {
    ctx.fillStyle = "#6ef0ff";
    ctx.font = "700 22px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    ctx.fillText(`NIK ${nik}`, canvas.width * 0.5, 34);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 26px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    ctx.fillText(shortName, canvas.width * 0.5, 68);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 28px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
    ctx.fillText(shortName, canvas.width * 0.5, 52);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(0, 2.48, 0);
  sprite.scale.set(2.55, 0.63, 1);
  sprite.userData.villagerId = data.id;
  return sprite;
}

export class VillagerAgent {
  constructor(data, index) {
    this.id = data.id;
    this.data = data;
    this.index = index;
    this.rig = buildVillagerRig(data, index);
    this.group = this.rig.root;
    this.group.userData.villagerId = this.id;
    this.avatarSig = appearanceSignature(resolveVillagerAppearance(data, index));
    this.isSelected = false;

    this.nameplateSprite = createVillagerNameplateSprite(data);
    this.group.add(this.nameplateSprite);

    // Golden-angle staggered personal queue offset so villagers never target the exact same point
    const qAngle = (index * 2.399963) % (Math.PI * 2);
    const qRadius = 1.15 + (index % 4) * 0.35;
    this.queueOffsetX = Math.cos(qAngle) * qRadius;
    this.queueOffsetZ = Math.sin(qAngle) * qRadius;

    this.x = (data.homeX ?? 0) + this.queueOffsetX * 0.45;
    this.z = (data.homeZ ?? 0) + this.queueOffsetZ * 0.45;
    this.yaw = Math.atan2(-this.x, -this.z);
    this.scale = 1.0;

    this.stopIndex = index % Math.max(1, (data.stops || []).length);
    this.state = data.usesTransit ? "WALK_TO_STOP" : "STROLL";
    this.timer = (index * 1.9) % 4.5;
    this.ridingVehicleId = null;
    this.boardedStopId = null;
    this.phase = index * 1.37;
    this.avoidSide = index % 2 === 0 ? 1 : -1;
    this.smoothDirX = Math.sin(this.yaw);
    this.smoothDirZ = Math.cos(this.yaw);
    this.stuckSec = 0;
    this.initialSanitized = false;
    this.controlledByLocal = false;
    this.controlledByPeer = false;
    this.gatherDirective = null;

    this.group.position.set(this.x, 0, this.z);
  }

  setControlledByLocal(hidden) {
    this.controlledByLocal = Boolean(hidden);
    this.syncVisibility();
  }

  setControlledByPeer(hidden) {
    this.controlledByPeer = Boolean(hidden);
    this.syncVisibility();
  }

  syncVisibility() {
    const isHidden = this.controlledByLocal || this.controlledByPeer || this.state === "RIDING";
    this.group.visible = !isHidden;
  }

  setGatherDirective(directive) {
    if (directive && directive.active) {
      this.gatherDirective = {
        active: true,
        targetX: typeof directive.targetX === "number" ? directive.targetX : 7.5,
        targetZ: typeof directive.targetZ === "number" ? directive.targetZ : -2.0,
        faceX: typeof directive.faceX === "number" ? directive.faceX : 15.5,
        faceZ: typeof directive.faceZ === "number" ? directive.faceZ : -2.0,
      };
    } else {
      this.gatherDirective = null;
    }
  }

  setSelected(selected) {
    this.isSelected = Boolean(selected);
    if (this.nameplateSprite) {
      this.nameplateSprite.visible = !this.isSelected;
    }
  }

  setAppearance(nextAppearance) {
    const clean = sanitizeAppearance(nextAppearance);
    const nextSig = appearanceSignature(clean);
    if (nextSig !== this.avatarSig) {
      this.avatarSig = nextSig;
      this.rig.avatarRig.setAppearance(clean);
    }
    this.data = {
      ...this.data,
      avatar: clean,
    };
  }

  sanitizeTarget(rawX, rawZ) {
    let [tx, tz] = clampVillagerToIsland(rawX, rawZ, 2.2);
    for (let pass = 0; pass < 2; pass++) {
      for (const pond of this.ponds || []) {
        const pr = (pond.radius || 6.4) + 1.15;
        const dx = tx - pond.x;
        const dz = tz - pond.z;
        const d = Math.hypot(dx, dz);
        if (d < pr) {
          const ang = d > 0.01 ? Math.atan2(dz, dx) : (this.index * 2.399) % (Math.PI * 2);
          tx = pond.x + Math.cos(ang) * pr;
          tz = pond.z + Math.sin(ang) * pr;
        }
      }
      for (const obs of this.obstacles || []) {
        const clearR = obs.r + 0.95;
        const dx = tx - obs.x;
        const dz = tz - obs.z;
        const d = Math.hypot(dx, dz);
        if (d < clearR) {
          const ang = d > 0.01 ? Math.atan2(dz, dx) : (this.index * 2.399) % (Math.PI * 2);
          tx = obs.x + Math.cos(ang) * clearR;
          tz = obs.z + Math.sin(ang) * clearR;
        }
      }
      [tx, tz] = clampVillagerToIsland(tx, tz, 2.2);
    }
    return [tx, tz];
  }

  updateFromServer(data) {
    this.data = data;
    const nextApp = resolveVillagerAppearance(data, this.index);
    const nextSig = appearanceSignature(nextApp);
    if (nextSig !== this.avatarSig) {
      this.avatarSig = nextSig;
      this.rig.avatarRig.setAppearance(nextApp);
    }
  }

  step(dt, t, activeVehicles, ponds = [], allVillagers = [], obstacles = []) {
    this.ponds = ponds;
    this.allVillagers = allVillagers;
    this.obstacles = obstacles;
    if (!this.initialSanitized && obstacles.length > 1) {
      const [sx, sz] = this.sanitizeTarget(this.x, this.z);
      this.x = sx;
      this.z = sz;
      this.initialSanitized = true;
    }

    if (this.controlledByLocal || this.controlledByPeer) {
      this.group.visible = false;
      return;
    }
    if (this.state !== "RIDING") {
      this.group.visible = true;
    }

    const stops = this.data.stops && this.data.stops.length >= 2 ? this.data.stops : [[this.x, this.z], [0, -16]];
    let movingSpeed = 0;

    if (this.gatherDirective && this.gatherDirective.active && this.state !== "RIDING") {
      const gx = this.gatherDirective.targetX;
      const gz = this.gatherDirective.targetZ;
      const ringAngle = (this.index * 2.399963) % (Math.PI * 2);
      const ringRadius = 1.65 + (this.index % 5) * 1.15;
      const spotX = gx + Math.cos(ringAngle) * ringRadius;
      const spotZ = gz + Math.sin(ringAngle) * ringRadius;
      const res = this.walkToward(spotX, spotZ, 2.85, dt, false);
      movingSpeed = res.arrived ? 0 : res.moveRatio;
      if (res.arrived) {
        const targetYaw = Math.atan2(this.gatherDirective.faceX - this.x, this.gatherDirective.faceZ - this.z);
        let diff = targetYaw - this.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.yaw += diff * Math.min(1, dt * 4.0);
        this.rig.headPivot.rotation.y = Math.sin(t * 1.3 + this.phase) * 0.16;
      }
    } else if (this.state === "RIDING") {
      const bus = activeVehicles.find((v) => v.id === this.ridingVehicleId);
      if (!bus) {
        this.state = "STROLL";
        this.group.visible = true;
        this.scale = 1.0;
      } else {
        this.x = bus.doorX;
        this.z = bus.doorZ;
        if (bus.dwellingStop && bus.dwellingStop.id !== this.boardedStopId) {
          this.ridingVehicleId = null;
          this.group.visible = true;
          this.scale = 0.25;
          // Step off with slight per-villager fan-out so alighting passengers don't stack
          const [ax, az] = this.sanitizeTarget(
            bus.doorX + this.queueOffsetX * 0.35,
            bus.doorZ + this.queueOffsetZ * 0.35,
          );
          this.x = ax;
          this.z = az;
          this.yaw = bus.yaw + Math.PI / 2;
          this.smoothDirX = Math.sin(this.yaw);
          this.smoothDirZ = Math.cos(this.yaw);
          this.stopIndex = (this.stopIndex + 1) % stops.length;
          this.state = "ALIGHT_VISIT";
          this.timer = 6.5 + (this.index % 4);
        } else {
          this.group.visible = false;
          return;
        }
      }
    } else if (this.scale < 1.0 && this.state !== "BOARDING") {
      this.scale = Math.min(1.0, this.scale + dt * 3.8);
    }

    if (!this.gatherDirective?.active && this.state === "WALK_TO_STOP") {
      const target = stops[this.stopIndex % stops.length];
      const tx = target[0] + this.queueOffsetX;
      const tz = target[1] + this.queueOffsetZ;
      const res = this.walkToward(tx, tz, 2.25, dt, false);
      movingSpeed = res.arrived ? 0 : res.moveRatio;
      if (res.arrived) {
        this.state = "WAIT_FOR_BUS";
        this.timer = 0;
      }
    } else if (!this.gatherDirective?.active && this.state === "WAIT_FOR_BUS") {
      this.timer += dt;
      this.rig.headPivot.rotation.y = Math.sin(t * 1.6 + this.phase) * 0.35;

      const nearbyStoppedBus = activeVehicles.find(
        (v) => v.dwellingStop && Math.hypot(v.x - this.x, v.z - this.z) < 8.8,
      );
      if (nearbyStoppedBus) {
        this.ridingVehicleId = nearbyStoppedBus.id;
        this.boardedStopId = nearbyStoppedBus.dwellingStop.id;
        this.state = "BOARDING";
      } else if (this.timer > 20) {
        this.stopIndex = (this.stopIndex + 1) % stops.length;
        this.state = "STROLL";
        this.timer = 4.0 + (this.index % 3);
      }
    } else if (!this.gatherDirective?.active && this.state === "BOARDING") {
      const bus = activeVehicles.find((v) => v.id === this.ridingVehicleId);
      if (!bus || !bus.dwellingStop) {
        this.state = "WAIT_FOR_BUS";
        this.scale = 1.0;
      } else {
        const res = this.walkToward(bus.doorX, bus.doorZ, 3.35, dt, true);
        movingSpeed = 1.2 * Math.max(0.35, res.moveRatio);
        if (res.arrived) {
          this.scale = Math.max(0.15, this.scale - dt * 4.5);
          if (this.scale <= 0.2) {
            this.state = "RIDING";
            this.group.visible = false;
            return;
          }
        }
      }
    } else if (!this.gatherDirective?.active && this.state === "ALIGHT_VISIT") {
      const visitSpot = stops[this.stopIndex % stops.length];
      const tx = visitSpot[0] + this.queueOffsetX * 1.15;
      const tz = visitSpot[1] + this.queueOffsetZ * 1.15;
      const res = this.walkToward(tx, tz, 2.15, dt, false);
      movingSpeed = res.arrived ? 0 : res.moveRatio;
      if (res.arrived) {
        this.timer -= dt;
        this.rig.headPivot.rotation.y = Math.sin(t * 1.8 + this.phase) * 0.3;
        if (this.timer <= 0) {
          this.stopIndex = (this.stopIndex + 1) % stops.length;
          this.state = this.data.usesTransit ? "WALK_TO_STOP" : "STROLL";
        }
      }
    } else if (!this.gatherDirective?.active) {
      const target = stops[this.stopIndex % stops.length];
      const tx = target[0] + this.queueOffsetX;
      const tz = target[1] + this.queueOffsetZ;
      const res = this.walkToward(tx, tz, 1.9, dt, false);
      movingSpeed = res.arrived ? 0 : 0.85 * res.moveRatio;
      if (res.arrived) {
        this.timer -= dt;
        if (this.timer <= 0) {
          this.stopIndex = (this.stopIndex + 1) % stops.length;
          this.timer = 3.8 + (this.index % 3);
          if (this.data.usesTransit && this.stopIndex === 0) {
            this.state = "WALK_TO_STOP";
          }
        }
      }
    }

    // Enforce hard personal-space separation even while standing/waiting
    if (this.state !== "BOARDING") {
      this.resolveCollisions(dt);
    }

    // Animate gait (pause politely and wave when selected for 3D hologram)
    if (this.isSelected) {
      this.rig.avatarRig.applyPose({
        dt,
        t: t + this.phase,
        yaw: this.yaw - Math.PI,
        pitch: 0,
        speed: 0,
        anim: "wave",
        waveTimer: 1.0,
        isFirstPerson: false,
      });
      this.rig.headPivot.rotation.y = Math.sin(t * 2.2) * 0.14;
      this.group.position.set(this.x, Math.abs(Math.sin(t * 3.0)) * 0.03, this.z);
      this.group.scale.setScalar(1.06);
      return;
    }

    const effSpeed = movingSpeed > 0.08 ? movingSpeed * 3.8 : 0;
    this.rig.avatarRig.applyPose({
      dt,
      t: t + this.phase,
      yaw: this.yaw - Math.PI,
      pitch: 0,
      speed: effSpeed,
      anim: effSpeed > 0 ? "walk" : "idle",
      waveTimer: 0,
      isFirstPerson: false,
    });
    if (effSpeed > 0) {
      this.rig.headPivot.rotation.y *= 0.85;
    }

    this.group.position.set(this.x, 0, this.z);
    this.group.scale.setScalar(this.scale);
  }

  walkToward(rawTx, rawTz, speed, dt, isBoarding = false) {
    const [tx, tz] = isBoarding ? [rawTx, rawTz] : this.sanitizeTarget(rawTx, rawTz);
    const dx = tx - this.x;
    const dz = tz - this.z;
    const dist = Math.hypot(dx, dz);
    const arriveTol = isBoarding ? 0.45 : 0.65;
    if (dist < arriveTol) {
      this.stuckSec = 0;
      return { arrived: true, moveRatio: 0 };
    }

    const goalUx = dx / dist;
    const goalUz = dz / dist;
    let steerX = goalUx;
    let steerZ = goalUz;

    // Social-force personal-space repulsion + right-hand passing rule
    if (!isBoarding && this.allVillagers) {
      for (const other of this.allVillagers) {
        if (other === this || !other.group.visible || other.state === "RIDING") continue;
        const vx = this.x - other.x;
        const vz = this.z - other.z;
        const d = Math.hypot(vx, vz);
        if (d < 3.2 && d > 0.0001) {
          const ux = vx / d;
          const uz = vz / d;
          const prox = (3.2 - d) / 3.2;
          const repel = prox * prox * 1.45;
          const rightPass = prox * 0.85;
          steerX += ux * repel - uz * rightPass;
          steerZ += uz * repel + ux * rightPass;
        }
      }
    }

    // Smoothly skirt around stationary buildings & town signboard with hysteresis (no 60Hz sign-flipping!)
    if (!isBoarding && this.obstacles) {
      for (const obs of this.obstacles) {
        const vx = this.x - obs.x;
        const vz = this.z - obs.z;
        const d = Math.hypot(vx, vz);
        const avoidR = obs.r + 1.55;
        if (d < avoidR && d > 0.001) {
          const ux = vx / d;
          const uz = vz / d;
          const prox = (avoidR - d) / avoidR;
          const t1x = -uz;
          const t1z = ux;
          const dot = t1x * goalUx + t1z * goalUz;
          if (Math.abs(dot) > 0.38 && d > obs.r + 0.35) {
            this.avoidSide = dot >= 0 ? 1 : -1;
          }
          const sign = Math.abs(dot) > 0.55 ? (dot >= 0 ? 1 : -1) : this.avoidSide;
          steerX += ux * prox * 1.25 + t1x * sign * prox * 1.65;
          steerZ += uz * prox * 1.25 + t1z * sign * prox * 1.65;
        }
      }
    }

    const sLen = Math.hypot(steerX, steerZ) || 1;
    steerX /= sLen;
    steerZ /= sLen;

    const prevX = this.x;
    const prevZ = this.z;
    const stepLen = Math.min(dist, speed * dt);
    this.x += steerX * stepLen;
    this.z += steerZ * stepLen;

    this.resolveCollisions(dt, isBoarding);

    const actualDx = this.x - prevX;
    const actualDz = this.z - prevZ;
    const actualMove = Math.hypot(actualDx, actualDz);
    const fwdProgress = actualDx * steerX + actualDz * steerZ;
    const moveRatio =
      stepLen > 1e-4 ? Math.max(0, Math.min(1, Math.max(0, fwdProgress > -0.002 ? actualMove : 0) / stepLen)) : 0;

    // Smooth facing direction without ever snapping to single-frame collision pushback
    const blend = Math.min(1, dt * 7.5);
    this.smoothDirX += (steerX - this.smoothDirX) * blend;
    this.smoothDirZ += (steerZ - this.smoothDirZ) * blend;
    const smLen = Math.hypot(this.smoothDirX, this.smoothDirZ) || 1;
    this.smoothDirX /= smLen;
    this.smoothDirZ /= smLen;

    if (moveRatio > 0.12) {
      const targetYaw = Math.atan2(this.smoothDirX, this.smoothDirZ);
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const maxTurn = dt * 5.2;
      this.yaw += Math.max(-maxTurn, Math.min(maxTurn, diff * Math.min(1, dt * 6.5)));
    }

    if (!isBoarding) {
      if (moveRatio < 0.28) {
        this.stuckSec += dt;
        if (this.stuckSec >= 0.65) {
          this.stuckSec = 0;
          this.avoidSide *= -1;
          return { arrived: true, moveRatio: 0 };
        }
      } else {
        this.stuckSec = Math.max(0, this.stuckSec - dt * 1.5);
      }
    }

    const reached = Math.hypot(tx - this.x, tz - this.z) <= arriveTol;
    if (reached) this.stuckSec = 0;
    return { arrived: reached, moveRatio };
  }

  resolveCollisions(dt, isBoarding = false) {
    // Keep on the island plateau
    const [ix, iz] = clampVillagerToIsland(this.x, this.z, 1.8);
    this.x = ix;
    this.z = iz;

    // Keep dry outside ponds
    for (const pond of this.ponds || []) {
      const pr = (pond.radius || 6.4) + 0.9;
      const pdx = this.x - pond.x;
      const pdz = this.z - pond.z;
      const pd = Math.hypot(pdx, pdz);
      if (pd < pr && pd > 0.001) {
        this.x = pond.x + (pdx / pd) * pr;
        this.z = pond.z + (pdz / pd) * pr;
      }
    }

    // Keep outside stationary building footprints & city sign
    if (!isBoarding && this.obstacles) {
      for (const obs of this.obstacles) {
        const odx = this.x - obs.x;
        const odz = this.z - obs.z;
        const od = Math.hypot(odx, odz);
        if (od < obs.r && od > 0.001) {
          this.x = obs.x + (odx / od) * obs.r;
          this.z = obs.z + (odz / od) * obs.r;
        }
      }
    }

    // Non-overlapping personal space between villagers
    if (!isBoarding && this.allVillagers) {
      const minSep = 1.5;
      for (const other of this.allVillagers) {
        if (other === this || !other.group.visible || other.state === "RIDING") continue;
        let dx = this.x - other.x;
        let dz = this.z - other.z;
        let d = Math.hypot(dx, dz);
        if (d < minSep) {
          if (d < 0.001) {
            const ang = (this.index * 2.399) % (Math.PI * 2);
            dx = Math.cos(ang);
            dz = Math.sin(ang);
            d = 1;
          }
          const push = Math.min((minSep - d) * 0.55, dt * 4.5 + 0.08);
          this.x += (dx / d) * push;
          this.z += (dz / d) * push;
        }
      }
    }
  }

  dispose() {
    this.rig.root.userData.dispose?.();
  }
}

const propProtoCache = new Map();
let sharedPondWaterMat = null;

function getSharedPondWaterMaterial() {
  if (!sharedPondWaterMat) {
    sharedPondWaterMat = new THREE.MeshPhysicalMaterial({
      color: "#45b7e8",
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
      emissive: new THREE.Color("#16648a"),
      emissiveIntensity: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
  }
  return sharedPondWaterMat;
}

function makePropPart(geo, color, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emit || 0,
  });
  const m = new THREE.Mesh(geo, mat);
  if (opts.pos) m.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
  if (opts.rot) m.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
  if (opts.scale) m.scale.set(opts.scale[0], opts.scale[1], opts.scale[2]);
  if (opts.emit) m.userData.emitStrength = opts.emit;
  return m;
}

function getPondPropProtos(radius) {
  const r = radius || 6.4;
  const cacheKey = `pixar-pond:${Math.round(r * 10)}`;
  let cached = propProtoCache.get(cacheKey);
  if (!cached) {
    const rimGroup = new THREE.Group();
    const stoneColors = ["#c8c2b4", "#b4afa2", "#d8d1c2", "#9e9a8f"];
    const rockGeo = new THREE.SphereGeometry(1, 10, 8);
    const stoneCount = Math.max(24, Math.round(r * 5.2));
    for (let i = 0; i < stoneCount; i++) {
      const ang = (i / stoneCount) * Math.PI * 2;
      const jitterR = r + (((i * 17) % 5) - 2) * 0.08;
      const sx = 0.42 + ((i * 7) % 4) * 0.09;
      const sy = 0.22 + ((i * 13) % 3) * 0.07;
      const sz = 0.38 + ((i * 11) % 4) * 0.08;
      const col = stoneColors[i % stoneColors.length];
      rimGroup.add(
        makePropPart(rockGeo, col, {
          pos: [Math.cos(ang) * jitterR, sy * 0.55, Math.sin(ang) * jitterR],
          rot: [0, -ang + 0.3, 0],
          scale: [sx, sy, sz],
        }),
      );
      if (i % 3 === 0) {
        // Lush mossy grass accent tucked beside pond stones
        rimGroup.add(
          makePropPart(rockGeo, i % 6 === 0 ? "#72ba59" : "#5da64a", {
            pos: [Math.cos(ang + 0.06) * (jitterR + 0.28), 0.12, Math.sin(ang + 0.06) * (jitterR + 0.28)],
            scale: [0.34, 0.16, 0.3],
          }),
        );
      }
    }

    const padGroup = new THREE.Group();
    const padGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.04, 18, 1, false, 0.22, Math.PI * 1.84);
    const petalGeo = new THREE.SphereGeometry(0.11, 8, 6);
    const pads = [
      [-r * 0.38, -r * 0.24, true, 0.95],
      [r * 0.34, r * 0.28, false, 0.85],
      [-r * 0.14, r * 0.44, true, 1.05],
      [r * 0.4, -r * 0.18, false, 0.82],
    ];
    for (let idx = 0; idx < pads.length; idx++) {
      const [lx, lz, hasFlower, sc] = pads[idx];
      padGroup.add(
        makePropPart(padGeo, idx % 2 === 0 ? "#5cb656" : "#4da248", {
          pos: [lx, 0.18, lz],
          rot: [0, idx * 1.3, 0],
          scale: [sc, 1, sc],
        }),
      );
      if (hasFlower) {
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          padGroup.add(
            makePropPart(petalGeo, "#f7a3c1", {
              pos: [lx + Math.cos(pa) * 0.12, 0.24, lz + Math.sin(pa) * 0.12],
              scale: [1.1, 0.72, 0.85],
            }),
          );
        }
        padGroup.add(
          makePropPart(petalGeo, "#f6d55c", {
            pos: [lx, 0.27, lz],
            scale: [0.8, 0.8, 0.8],
          }),
        );
      }
    }

    const waterR = Math.max(1.2, r - 0.12);
    cached = { rimMesh: rimGroup, padMesh: padGroup, waterR };
    propProtoCache.set(cacheKey, cached);
  }
  return cached;
}

function getStandardPropProtoMesh(prop) {
  if (prop.kind === "bus_stop") {
    let m = propProtoCache.get("pixar-bus_stop");
    if (!m) {
      const g = new THREE.Group();
      const postGeo = new THREE.CylinderGeometry(0.08, 0.09, 2.0, 12);
      const baseGeo = new THREE.CylinderGeometry(1.35, 1.4, 0.18, 20);
      const roofGeo = new THREE.CylinderGeometry(0.95, 1.15, 0.16, 16);
      const plankGeo = new THREE.CapsuleGeometry(0.08, 1.25, 4, 10);
      const signGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.1, 16);

      g.add(makePropPart(baseGeo, "#d4cec0", { pos: [0, 0.09, 0], scale: [1.0, 1, 0.56] }));
      g.add(makePropPart(postGeo, "#5c3f28", { pos: [-0.75, 1.1, -0.35] }));
      g.add(makePropPart(postGeo, "#5c3f28", { pos: [0.75, 1.1, -0.35] }));
      g.add(makePropPart(new THREE.BoxGeometry(1.42, 1.32, 0.06), "#9dd6ea", { pos: [0, 1.05, -0.35] }));
      g.add(makePropPart(roofGeo, "#d6684f", { pos: [0, 2.15, -0.08], scale: [1.18, 1, 0.7] }));
      g.add(makePropPart(plankGeo, "#b8824d", { pos: [0, 0.54, -0.06], rot: [0, 0, Math.PI * 0.5] }));
      g.add(makePropPart(new THREE.CylinderGeometry(0.055, 0.06, 2.2, 10), "#3c434f", { pos: [1.1, 1.1, 0.28] }));
      g.add(
        makePropPart(signGeo, "#f6c945", {
          pos: [1.1, 2.25, 0.28],
          rot: [Math.PI * 0.5, 0, 0],
          emissive: "#f6c945",
          emit: 0.45,
        }),
      );
      m = g;
      propProtoCache.set("pixar-bus_stop", m);
    }
    return m;
  }

  if (prop.kind === "lamp_post") {
    let m = propProtoCache.get("pixar-lamp_post");
    if (!m) {
      const g = new THREE.Group();
      g.add(makePropPart(new THREE.CylinderGeometry(0.14, 0.24, 0.36, 14), "#2b323d", { pos: [0, 0.18, 0] }));
      g.add(makePropPart(new THREE.CylinderGeometry(0.06, 0.09, 2.2, 12), "#363e4a", { pos: [0, 1.38, 0] }));
      g.add(
        makePropPart(new THREE.TorusGeometry(0.24, 0.045, 8, 14, Math.PI * 0.85), "#363e4a", {
          pos: [0.24, 2.42, 0],
        }),
      );
      g.add(makePropPart(new THREE.ConeGeometry(0.2, 0.16, 12), "#2b323d", { pos: [0.46, 2.46, 0] }));
      g.add(
        makePropPart(new THREE.SphereGeometry(0.16, 12, 10), "#ffdf8c", {
          pos: [0.46, 2.28, 0],
          emissive: "#ffdf8c",
          emit: 1.45,
        }),
      );
      m = g;
      propProtoCache.set("pixar-lamp_post", m);
    }
    return m;
  }

  if (prop.kind === "bench") {
    let m = propProtoCache.get("pixar-bench");
    if (!m) {
      const g = new THREE.Group();
      const legGeo = new THREE.CapsuleGeometry(0.05, 0.42, 4, 8);
      const seatGeo = new THREE.CapsuleGeometry(0.08, 1.4, 6, 10);
      g.add(makePropPart(legGeo, "#2d333d", { pos: [-0.62, 0.26, -0.14] }));
      g.add(makePropPart(legGeo, "#2d333d", { pos: [-0.62, 0.26, 0.16] }));
      g.add(makePropPart(legGeo, "#2d333d", { pos: [0.62, 0.26, -0.14] }));
      g.add(makePropPart(legGeo, "#2d333d", { pos: [0.62, 0.26, 0.16] }));
      g.add(makePropPart(seatGeo, "#b8824d", { pos: [0, 0.48, 0.08], rot: [0, 0, Math.PI * 0.5] }));
      g.add(makePropPart(seatGeo, "#c9945d", { pos: [0, 0.48, -0.1], rot: [0, 0, Math.PI * 0.5] }));
      g.add(makePropPart(seatGeo, "#d4a36d", { pos: [0, 0.8, -0.22], rot: [0, 0, Math.PI * 0.5] }));
      m = g;
      propProtoCache.set("pixar-bench", m);
    }
    return m;
  }

  if (prop.kind === "signpost") {
    let m = propProtoCache.get("pixar-signpost");
    if (!m) {
      const g = new THREE.Group();
      g.add(makePropPart(new THREE.CylinderGeometry(0.09, 0.11, 2.0, 12), "#5c3f28", { pos: [0, 1.0, 0] }));
      g.add(makePropPart(new THREE.CapsuleGeometry(0.14, 0.95, 6, 10), "#f5ecd7", { pos: [0.06, 1.68, 0.08], rot: [0, 0, Math.PI * 0.5] }));
      g.add(makePropPart(new THREE.CapsuleGeometry(0.12, 0.85, 6, 10), "#b8824d", { pos: [0.22, 1.24, -0.06], rot: [0, 0, Math.PI * 0.5] }));
      m = g;
      propProtoCache.set("pixar-signpost", m);
    }
    return m;
  }

  const rawSeed = Math.abs(Math.round((prop.x || 1) * 13 + (prop.z || 1) * 29)) + 91;
  const variant = rawSeed % 8;
  const key = `pixar-flower:${variant}`;
  let m = propProtoCache.get(key);
  if (!m) {
    const g = new THREE.Group();
    const blossoms = ["#f6d55c", "#ec8db0", "#fcfaf5", "#ffb642"];
    const b1 = blossoms[variant % blossoms.length];
    const b2 = blossoms[(variant + 1) % blossoms.length];
    const moundGeo = new THREE.SphereGeometry(1, 10, 8);
    g.add(makePropPart(moundGeo, "#6ab954", { pos: [0, 0.15, 0], scale: [0.46, 0.24, 0.42] }));
    g.add(makePropPart(moundGeo, "#7dcc63", { pos: [0.28, 0.12, 0.14], scale: [0.32, 0.2, 0.3] }));
    g.add(makePropPart(moundGeo, "#559e44", { pos: [-0.26, 0.11, 0.12], scale: [0.28, 0.18, 0.26] }));

    const bloomGeo = new THREE.SphereGeometry(0.085, 8, 6);
    g.add(makePropPart(bloomGeo, b1, { pos: [-0.14, 0.38, 0.04], scale: [1.1, 0.85, 1.1] }));
    g.add(makePropPart(bloomGeo, b1, { pos: [0.06, 0.4, 0.16], scale: [1.0, 0.85, 1.0] }));
    g.add(makePropPart(bloomGeo, b2, { pos: [0.26, 0.32, 0.12], scale: [1.0, 0.85, 1.0] }));
    g.add(makePropPart(bloomGeo, b2, { pos: [-0.24, 0.29, 0.14], scale: [0.95, 0.8, 0.95] }));
    m = g;
    propProtoCache.set(key, m);
  }
  return m;
}

/**
 * Batch all static WorldProps into minimal GPU draw calls (1 shadow-casting smooth Pixar mesh,
 * 1 non-shadow blossom/lilypad mesh, and glossy pond water surfaces).
 */
export function buildBatchedWorldProps(props, targetGroup) {
  const shadowEntries = [];
  const noShadowEntries = [];

  for (const prop of props || []) {
    const px = prop.x || 0;
    const pz = prop.z || 0;
    const rotY = prop.yaw || 0;
    if (prop.kind === "pond") {
      const { rimMesh, padMesh, waterR } = getPondPropProtos(prop.radius);
      shadowEntries.push({ mesh: rimMesh, x: px, y: 0, z: pz, rotY });
      noShadowEntries.push({ mesh: padMesh, x: px, y: 0.05, z: pz, rotY });

      const waterGeo = new THREE.CylinderGeometry(waterR, waterR, 0.2, 40);
      const water = new THREE.Mesh(waterGeo, getSharedPondWaterMaterial());
      water.position.set(px, 0.11, pz);
      water.rotation.y = rotY;
      water.receiveShadow = true;
      water.matrixAutoUpdate = false;
      water.updateMatrix();
      water.userData.sharedMaterial = true;
      targetGroup.add(water);
    } else {
      const protoMesh = getStandardPropProtoMesh(prop);
      const casts =
        prop.kind === "bus_stop" ||
        prop.kind === "lamp_post" ||
        prop.kind === "bench" ||
        prop.kind === "signpost";
      if (casts) {
        shadowEntries.push({ mesh: protoMesh, x: px, y: 0, z: pz, rotY });
      } else {
        noShadowEntries.push({ mesh: protoMesh, x: px, y: 0, z: pz, rotY });
      }
    }
  }

  const mergedShadow = mergeSmoothMeshInstances(shadowEntries, {
    castShadow: true,
    receiveShadow: true,
  });
  if (mergedShadow) targetGroup.add(mergedShadow);

  const mergedNoShadow = mergeSmoothMeshInstances(noShadowEntries, {
    castShadow: false,
    receiveShadow: true,
  });
  if (mergedNoShadow) targetGroup.add(mergedNoShadow);
}

/**
 * Build sculpted Pixar 3D WorldProps (single-prop helper kept for compatibility).
 */
export function buildWorldPropMesh(prop) {
  const group = new THREE.Group();
  if (prop.kind === "pond") {
    const { rimMesh, padMesh, waterR } = getPondPropProtos(prop.radius);
    const rim = rimMesh.clone();
    rim.userData.sharedProto = true;
    group.add(rim);

    const waterGeo = new THREE.CylinderGeometry(waterR, waterR, 0.2, 40);
    const water = new THREE.Mesh(waterGeo, getSharedPondWaterMaterial());
    water.position.y = 0.11;
    water.receiveShadow = true;
    water.userData.sharedMaterial = true;
    group.add(water);

    const pad = padMesh.clone();
    pad.position.y = 0.05;
    pad.userData.sharedProto = true;
    group.add(pad);
  } else {
    const proto = getStandardPropProtoMesh(prop).clone();
    proto.userData.sharedProto = true;
    group.add(proto);
  }

  group.position.set(prop.x, 0, prop.z);
  group.rotation.y = prop.yaw || 0;
  return group;
}
