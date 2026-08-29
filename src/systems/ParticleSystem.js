/**
 * ParticleSystem: High-performance particle effects using Three.js Points and Instanced meshes.
 */

import * as THREE from 'three';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.bursts = [];

    // 1. Ambient Environment Particle Field
    this.ambientCount = 350;
    this.ambientGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.ambientCount * 3);
    const velocities = new Float32Array(this.ambientCount * 3);

    for (let i = 0; i < this.ambientCount; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = Math.random() * 15 + 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80;

      velocities[i * 3 + 0] = (Math.random() - 0.5) * 0.4;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
    }

    this.ambientGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.ambientVelocities = velocities;

    this.ambientMaterial = new THREE.PointsMaterial({
      color: 0xa3e635,
      size: 0.35,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.ambientPoints = new THREE.Points(this.ambientGeometry, this.ambientMaterial);
    this.scene.add(this.ambientPoints);

    // 2. Speed Wind Lines (Visible at high speeds or Glider mode)
    this.speedLineCount = 80;
    this.speedLineGeometry = new THREE.BufferGeometry();
    const linePos = new Float32Array(this.speedLineCount * 3);
    for (let i = 0; i < this.speedLineCount; i++) {
      linePos[i * 3 + 0] = (Math.random() - 0.5) * 16;
      linePos[i * 3 + 1] = Math.random() * 8 + 0.5;
      linePos[i * 3 + 2] = -Math.random() * 40;
    }
    this.speedLineGeometry.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    this.speedLineMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.25,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending
    });
    this.speedLines = new THREE.Points(this.speedLineGeometry, this.speedLineMaterial);
    this.scene.add(this.speedLines);
  }

  setBiomeTheme(biome) {
    if (this.ambientMaterial) {
      this.ambientMaterial.color.setHex(biome.particleColor);
    }
  }

  update(delta, playerPos, speed) {
    // 1. Move ambient particles relative to player
    if (this.ambientPoints && playerPos) {
      const posAttr = this.ambientGeometry.attributes.position;
      const arr = posAttr.array;

      for (let i = 0; i < this.ambientCount; i++) {
        arr[i * 3 + 0] += this.ambientVelocities[i * 3 + 0] * delta;
        arr[i * 3 + 1] += this.ambientVelocities[i * 3 + 1] * delta;
        arr[i * 3 + 2] += this.ambientVelocities[i * 3 + 2] * delta;

        // Wrap around player
        const dx = arr[i * 3 + 0] - playerPos.x;
        const dy = arr[i * 3 + 1] - playerPos.y;
        const dz = arr[i * 3 + 2] - playerPos.z;

        if (Math.abs(dx) > 25) arr[i * 3 + 0] = playerPos.x - Math.sign(dx) * 20;
        if (arr[i * 3 + 1] > playerPos.y + 15) arr[i * 3 + 1] = playerPos.y;
        if (arr[i * 3 + 1] < playerPos.y - 2) arr[i * 3 + 1] = playerPos.y + 12;
        if (Math.abs(dz) > 45) arr[i * 3 + 2] = playerPos.z - Math.sign(dz) * 40;
      }
      posAttr.needsUpdate = true;
    }

    // 2. Update speed lines
    if (this.speedLines && playerPos) {
      const targetOpacity = speed > 22 ? Math.min(0.85, (speed - 22) / 15) : 0.0;
      this.speedLineMaterial.opacity += (targetOpacity - this.speedLineMaterial.opacity) * 0.1;

      const posAttr = this.speedLineGeometry.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < this.speedLineCount; i++) {
        arr[i * 3 + 2] += (speed * 1.5) * delta;
        if (arr[i * 3 + 2] > playerPos.z + 10) {
          arr[i * 3 + 0] = playerPos.x + (Math.random() - 0.5) * 14;
          arr[i * 3 + 1] = playerPos.y + Math.random() * 6;
          arr[i * 3 + 2] = playerPos.z - 35 - Math.random() * 20;
        }
      }
      posAttr.needsUpdate = true;
    }

    // 3. Update burst particle systems
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const burst = this.bursts[i];
      burst.life += delta;

      const progress = burst.life / burst.maxLife;
      if (progress >= 1.0) {
        this.scene.remove(burst.mesh);
        burst.geometry.dispose();
        burst.material.dispose();
        this.bursts.splice(i, 1);
        continue;
      }

      burst.material.opacity = (1.0 - progress) * burst.initialOpacity;
      const posAttr = burst.geometry.attributes.position;
      const arr = posAttr.array;

      for (let j = 0; j < burst.count; j++) {
        arr[j * 3 + 0] += burst.velocities[j * 3 + 0] * delta;
        arr[j * 3 + 1] += burst.velocities[j * 3 + 1] * delta;
        arr[j * 3 + 2] += burst.velocities[j * 3 + 2] * delta;

        // Apply gravity
        burst.velocities[j * 3 + 1] -= 9.8 * delta * 0.5;
      }
      posAttr.needsUpdate = true;
    }
  }

  spawnBurst(x, y, z, colorHex = 0xffd700, count = 24, speed = 6) {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = (0.4 + Math.random() * 0.8) * speed;

      velocities[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * spd;
      velocities[i * 3 + 1] = Math.cos(phi) * spd + 1.5;
      velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * spd;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: colorHex,
      size: 0.45,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const mesh = new THREE.Points(geometry, material);
    this.scene.add(mesh);

    this.bursts.push({
      mesh,
      geometry,
      material,
      velocities,
      count,
      life: 0,
      maxLife: 0.65,
      initialOpacity: 1.0
    });
  }

  spawnCoinBurst(x, y, z) {
    this.spawnBurst(x, y, z, 0xffd700, 20, 5);
  }

  spawnGemBurst(x, y, z) {
    this.spawnBurst(x, y, z, 0x38bdf8, 30, 7);
  }

  spawnCrashBurst(x, y, z) {
    this.spawnBurst(x, y, z, 0xff3b30, 45, 10);
    this.spawnBurst(x, y, z, 0xf59e0b, 30, 8);
  }

  spawnShieldBurst(x, y, z) {
    this.spawnBurst(x, y, z, 0x00f0ff, 40, 9);
  }
}
