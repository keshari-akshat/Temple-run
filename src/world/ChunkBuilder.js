/**
 * ChunkBuilder: Constructs 3D procedural track chunks with rich biome scenery,
 * lush ancient jungle trees, palms, temple ruins, glowing crystals, and torches.
 */

import * as THREE from 'three';

export class ChunkBuilder {
  constructor() {
    this.initGeometries();
  }

  initGeometries() {
    // Shared track geometries
    this.floorTileGeo = new THREE.BoxGeometry(8.2, 0.8, 24);
    this.sideWallGeo = new THREE.BoxGeometry(0.8, 2.4, 24);
    this.pillarGeo = new THREE.CylinderGeometry(0.55, 0.65, 4.2, 8);
    this.pillarCapGeo = new THREE.BoxGeometry(1.4, 0.4, 1.4);
    this.bridgePlankGeo = new THREE.BoxGeometry(8.0, 0.3, 1.2);
    this.ropeRailGeo = new THREE.CylinderGeometry(0.08, 0.08, 24, 6);
    this.ropeRailGeo.rotateX(Math.PI / 2);
    this.torchBaseGeo = new THREE.CylinderGeometry(0.12, 0.18, 0.8, 6);
    this.torchFlameGeo = new THREE.ConeGeometry(0.2, 0.5, 6);

    // Scenery: Jungle Trees
    this.treeTrunkGeo = new THREE.CylinderGeometry(0.45, 0.7, 7.5, 8);
    this.foliageGeo1 = new THREE.ConeGeometry(2.6, 3.4, 7);
    this.foliageGeo2 = new THREE.ConeGeometry(1.9, 2.6, 7);
    this.foliageGeo3 = new THREE.ConeGeometry(1.3, 2.0, 6);

    // Scenery: Palm Fronds
    this.palmTrunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 6.2, 8);
    this.palmLeafGeo = new THREE.BoxGeometry(2.6, 0.08, 0.65);

    // Scenery: Ruins & Crystals
    this.ruinBlockGeo = new THREE.BoxGeometry(2.2, 2.2, 2.2);
    this.crystalGeo = new THREE.OctahedronGeometry(1.2, 0);
  }

  buildChunk(type, biome) {
    const group = new THREE.Group();

    // Biome-specific materials
    const floorMat = new THREE.MeshStandardMaterial({
      color: biome.floorColor,
      roughness: 0.75,
      metalness: 0.2
    });

    const wallMat = new THREE.MeshStandardMaterial({
      color: biome.wallColor,
      roughness: 0.8,
      metalness: 0.2
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: biome.accentColor,
      roughness: 0.25,
      metalness: 0.9
    });

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x4a2e18, // Rich dark bark
      roughness: 0.9
    });

    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x15803d, // Lush vibrant jungle green
      roughness: 0.8
    });

    const leafLightMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e, // Bright canopy green
      roughness: 0.75
    });

    const torchFlameMat = new THREE.MeshBasicMaterial({
      color: biome.torchColor || 0xff6600
    });

    switch (type) {
      case 'STRAIGHT':
      case 'TUNNEL': {
        // 1. Main Pathway Floor
        const floor = new THREE.Mesh(this.floorTileGeo, floorMat);
        floor.position.set(0, -0.4, 0);
        floor.receiveShadow = true;
        group.add(floor);

        // 2. Side Walls with Gold Trim
        const leftWall = new THREE.Mesh(this.sideWallGeo, wallMat);
        leftWall.position.set(-4.2, 0.45, 0);
        leftWall.receiveShadow = true;
        const rightWall = new THREE.Mesh(this.sideWallGeo, wallMat);
        rightWall.position.set(4.2, 0.45, 0);
        rightWall.receiveShadow = true;
        group.add(leftWall, rightWall);

        const goldCurbL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 24), goldMat);
        goldCurbL.position.set(-3.75, 0.45, 0);
        const goldCurbR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 24), goldMat);
        goldCurbR.position.set(3.75, 0.45, 0);
        group.add(goldCurbL, goldCurbR);

        // 3. Side Pillars & Torches
        [-8, 0, 8].forEach((zPos, idx) => {
          const pLeft = new THREE.Mesh(this.pillarGeo, wallMat);
          pLeft.position.set(-5.0, 1.8, zPos);
          pLeft.castShadow = true;
          const capLeft = new THREE.Mesh(this.pillarCapGeo, goldMat);
          capLeft.position.set(-5.0, 4.0, zPos);
          group.add(pLeft, capLeft);

          const pRight = new THREE.Mesh(this.pillarGeo, wallMat);
          pRight.position.set(5.0, 1.8, zPos);
          pRight.castShadow = true;
          const capRight = new THREE.Mesh(this.pillarCapGeo, goldMat);
          capRight.position.set(5.0, 4.0, zPos);
          group.add(pRight, capRight);

          // Wall Torches
          if (idx % 2 === 0) {
            const torchL = new THREE.Mesh(this.torchBaseGeo, goldMat);
            torchL.position.set(-4.1, 2.2, zPos);
            torchL.rotation.z = -0.35;
            const flameL = new THREE.Mesh(this.torchFlameGeo, torchFlameMat);
            flameL.position.set(-3.95, 2.65, zPos);
            group.add(torchL, flameL);

            const torchR = new THREE.Mesh(this.torchBaseGeo, goldMat);
            torchR.position.set(4.1, 2.2, zPos);
            torchR.rotation.z = 0.35;
            const flameR = new THREE.Mesh(this.torchFlameGeo, torchFlameMat);
            flameR.position.set(3.95, 2.65, zPos);
            group.add(torchR, flameR);
          }
        });

        // 4. Scenery on Outer Sides (Lush Jungle Trees, Ruins, Crystals)
        this.addOuterScenery(group, biome, woodMat, leafMat, leafLightMat, wallMat, goldMat);

        // Tunnel roof if in Cave
        if (type === 'TUNNEL' || biome.id === 'cave') {
          const roof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.0, 24), wallMat);
          roof.position.set(0, 5.2, 0);
          group.add(roof);

          for (let i = -10; i <= 10; i += 5) {
            const stalactite = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 6), goldMat);
            stalactite.rotation.x = Math.PI;
            stalactite.position.set((Math.random() - 0.5) * 6, 4.1, i);
            group.add(stalactite);
          }
        }
        break;
      }

      case 'SKY_BRIDGE': {
        // Wooden planks suspended across chasm
        const plankMat = new THREE.MeshStandardMaterial({
          color: 0x854d0e,
          roughness: 0.85
        });
        const ropeMat = new THREE.MeshStandardMaterial({
          color: 0xd97706,
          roughness: 0.7,
          metalness: 0.5
        });

        for (let z = -11; z <= 11; z += 1.8) {
          const plank = new THREE.Mesh(this.bridgePlankGeo, plankMat);
          plank.position.set(0, -0.1 + Math.sin(z * 0.15) * 0.15, z);
          group.add(plank);
        }

        const ropeL = new THREE.Mesh(this.ropeRailGeo, ropeMat);
        ropeL.position.set(-4.0, 1.2, 0);
        const ropeR = new THREE.Mesh(this.ropeRailGeo, ropeMat);
        ropeR.position.set(4.0, 1.2, 0);
        group.add(ropeL, ropeR);

        // Floating Sky Clouds / Ruins on Sides
        [-8, 8].forEach(zPos => {
          const cloud = new THREE.Mesh(new THREE.SphereGeometry(2.4, 8, 8), new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.9,
            transparent: true,
            opacity: 0.85
          }));
          cloud.position.set(-8.5, 0.5, zPos);
          cloud.scale.set(1.5, 0.7, 1.2);
          const cloudR = cloud.clone();
          cloudR.position.set(8.5, 0.5, zPos);
          group.add(cloud, cloudR);
        });
        break;
      }
    }

    return {
      group,
      type,
      biome,
      length: 24
    };
  }

  addOuterScenery(group, biome, woodMat, leafMat, leafLightMat, wallMat, goldMat) {
    if (biome.id === 'jungle') {
      // 🌿 Lush Ancient Jungle Trees along both flanks
      [-9.0, 9.0].forEach((sideX, sIdx) => {
        [-7, 7].forEach((zPos, zIdx) => {
          const tree = new THREE.Group();

          // Trunk
          const trunk = new THREE.Mesh(this.treeTrunkGeo, woodMat);
          trunk.position.set(0, 3.5, 0);
          trunk.rotation.z = (sideX < 0 ? -0.08 : 0.08);
          trunk.castShadow = true;
          tree.add(trunk);

          // Tiered Foliage Cones
          const c1 = new THREE.Mesh(this.foliageGeo1, leafMat);
          c1.position.set(0, 6.2, 0);
          c1.castShadow = true;
          const c2 = new THREE.Mesh(this.foliageGeo2, leafLightMat);
          c2.position.set(0, 7.8, 0);
          c2.castShadow = true;
          const c3 = new THREE.Mesh(this.foliageGeo3, leafMat);
          c3.position.set(0, 9.2, 0);
          tree.add(c1, c2, c3);

          tree.position.set(sideX, -0.4, zPos);
          group.add(tree);
        });

        // Tropical Palm Tree in between
        const palm = new THREE.Group();
        const pTrunk = new THREE.Mesh(this.palmTrunkGeo, woodMat);
        pTrunk.position.set(0, 3.0, 0);
        pTrunk.rotation.z = (sideX < 0 ? -0.15 : 0.15);
        palm.add(pTrunk);

        for (let a = 0; a < 6; a++) {
          const leaf = new THREE.Mesh(this.palmLeafGeo, leafLightMat);
          leaf.position.set(0, 6.0, 0);
          leaf.rotation.y = (a * Math.PI) / 3;
          leaf.rotation.z = (sideX < 0 ? -0.4 : 0.4);
          palm.add(leaf);
        }
        palm.position.set(sideX * 1.15, -0.4, 0);
        group.add(palm);
      });
    } else if (biome.id === 'temple') {
      // 🏛️ Ancient Sandstone Ruins & Pyramid Steps
      [-8.5, 8.5].forEach((sideX) => {
        [-6, 6].forEach((zPos) => {
          const ruin = new THREE.Mesh(this.ruinBlockGeo, wallMat);
          ruin.position.set(sideX, 0.8, zPos);
          ruin.rotation.y = Math.PI / 4;
          const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 2.3), goldMat);
          goldTrim.position.set(sideX, 2.0, zPos);
          group.add(ruin, goldTrim);
        });
      });
    } else if (biome.id === 'cave') {
      // 💎 Glowing Bioluminescent Crystal Formations
      [-8.0, 8.0].forEach((sideX) => {
        const crystalMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 1.2
        });
        const crystal = new THREE.Mesh(this.crystalGeo, crystalMat);
        crystal.position.set(sideX, 1.8, 0);
        crystal.scale.set(1.2, 2.4, 1.2);
        group.add(crystal);
      });
    } else if (biome.id === 'lava') {
      // 🌋 Volcanic Basalt Towers
      [-8.0, 8.0].forEach((sideX) => {
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5.0, 6), wallMat);
        spire.position.set(sideX, 2.2, 0);
        group.add(spire);
      });
    }
  }
}
