/**
 * CollectibleFactory: Spawns 3D animated collectibles and power-ups.
 */

import * as THREE from 'three';

export class CollectibleFactory {
  constructor() {
    this.initGeometries();
    this.initMaterials();
  }

  initGeometries() {
    // Coin geometry: Flattened cylinder with beveled edge
    this.coinGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.12, 16);
    this.coinGeo.rotateX(Math.PI / 2);

    // Gem geometry: Octahedron
    this.gemGeo = new THREE.OctahedronGeometry(0.45, 0);

    // Power-up orb geometry
    this.orbGeo = new THREE.SphereGeometry(0.55, 16, 16);
    this.ringGeo = new THREE.TorusGeometry(0.75, 0.08, 8, 24);

    // Chest geometry
    this.chestBaseGeo = new THREE.BoxGeometry(0.9, 0.6, 0.7);
    this.chestLidGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.9, 12, 1, false, 0, Math.PI);
    this.chestLidGeo.rotateZ(Math.PI / 2);
  }

  initMaterials() {
    // Shiny gold coin material
    this.coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      metalness: 0.95,
      roughness: 0.2
    });

    // Radiant ruby gem material
    this.gemMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.8,
      metalness: 0.2,
      roughness: 0.1,
      transparent: true,
      opacity: 0.9
    });

    // Power-up materials
    this.powerUpMats = {
      magnet: new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.9,
        metalness: 0.5,
        roughness: 0.2
      }),
      shield: new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.9,
        metalness: 0.4,
        roughness: 0.2
      }),
      glider: new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.9,
        metalness: 0.4,
        roughness: 0.2
      }),
      multiplier: new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x7e22ce,
        emissiveIntensity: 0.9,
        metalness: 0.4,
        roughness: 0.2
      }),
      slowmo: new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.9,
        metalness: 0.4,
        roughness: 0.2
      })
    };

    // Chest materials
    this.chestWoodMat = new THREE.MeshStandardMaterial({
      color: 0x582f0e,
      roughness: 0.8,
      metalness: 0.1
    });
    this.chestGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.9,
      roughness: 0.2
    });
  }

  createCoin(laneX, y = 0.9, z = 0) {
    const mesh = new THREE.Mesh(this.coinGeo, this.coinMat);
    mesh.position.set(laneX, y, z);
    mesh.castShadow = false;

    return {
      type: 'COIN',
      value: 1,
      mesh,
      collected: false,
      update: (delta, time) => {
        mesh.rotation.y = time * 3.2;
        mesh.position.y = y + Math.sin(time * 4 + laneX) * 0.12;
      }
    };
  }

  createGem(laneX, y = 1.0, z = 0) {
    const mesh = new THREE.Mesh(this.gemGeo, this.gemMat);
    mesh.position.set(laneX, y, z);

    return {
      type: 'GEM',
      value: 1,
      mesh,
      collected: false,
      update: (delta, time) => {
        mesh.rotation.y = time * 2.5;
        mesh.rotation.x = Math.sin(time * 2) * 0.3;
        mesh.position.y = y + Math.sin(time * 3) * 0.15;
      }
    };
  }

  createMysteryChest(laneX, y = 0.5, z = 0) {
    const group = new THREE.Group();

    const base = new THREE.Mesh(this.chestBaseGeo, this.chestWoodMat);
    base.position.set(0, 0.3, 0);
    group.add(base);

    const lid = new THREE.Mesh(this.chestLidGeo, this.chestWoodMat);
    lid.position.set(0, 0.6, 0);
    group.add(lid);

    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.2), this.chestGoldMat);
    lock.position.set(0, 0.45, 0.38);
    group.add(lock);

    group.position.set(laneX, y, z);

    return {
      type: 'CHEST',
      mesh: group,
      collected: false,
      update: (delta, time) => {
        group.rotation.y = Math.sin(time * 1.5) * 0.2;
        group.position.y = y + Math.sin(time * 2.5) * 0.1;
      }
    };
  }

  createPowerUp(powerType, laneX, y = 1.1, z = 0) {
    const group = new THREE.Group();
    const mat = this.powerUpMats[powerType] || this.powerUpMats.magnet;

    const core = new THREE.Mesh(this.orbGeo, mat);
    group.add(core);

    const ring = new THREE.Mesh(this.ringGeo, this.chestGoldMat);
    group.add(ring);

    group.position.set(laneX, y, z);

    return {
      type: 'POWERUP',
      powerType, // 'magnet', 'shield', 'glider', 'multiplier', 'slowmo'
      mesh: group,
      collected: false,
      update: (delta, time) => {
        core.rotation.y = time * 3;
        ring.rotation.x = time * 2.5;
        ring.rotation.y = time * 2;
        group.position.y = y + Math.sin(time * 3) * 0.18;
      }
    };
  }
}
