/**
 * ObstacleFactory: Spawns premium stylized ancient Mayan/Aztec 3D obstacles
 * (Totem Obelisks, Sun Temple Gates, Mossy Tree Hurdles, Gargoyle Fire Altars, Obsidian Spikes).
 */

import * as THREE from 'three';

export class ObstacleFactory {
  constructor() {
    this.initSharedGeometries();
  }

  initSharedGeometries() {
    // 1. Full-Track Obstacle Geometries (Spans all 3 lanes, width = 8.4m)
    this.fullLogGeo = new THREE.CylinderGeometry(0.44, 0.48, 8.4, 16);
    this.fullLogGeo.rotateZ(Math.PI / 2);

    this.fullArchBeamGeo = new THREE.BoxGeometry(8.6, 0.65, 0.9);
    this.fullArchPillarGeo = new THREE.BoxGeometry(0.7, 3.4, 0.7);

    // 2. Single-Lane Obstacle Geometries (Width = 2.2m)
    this.singleLogGeo = new THREE.CylinderGeometry(0.4, 0.44, 2.3, 12);
    this.singleLogGeo.rotateZ(Math.PI / 2);

    this.singleArchBeamGeo = new THREE.BoxGeometry(2.4, 0.55, 0.8);
    this.singleArchPillarGeo = new THREE.BoxGeometry(0.4, 3.2, 0.5);

    // 3. Totem Obelisk Geometries
    this.obeliskBaseGeo = new THREE.BoxGeometry(1.4, 0.5, 1.4);
    this.obeliskShaftGeo = new THREE.BoxGeometry(1.1, 2.5, 1.1);
    this.obeliskCapGeo = new THREE.ConeGeometry(0.8, 0.9, 4);
    this.obeliskCapGeo.rotateY(Math.PI / 4);
    this.maskGeo = new THREE.BoxGeometry(0.8, 0.9, 0.35);

    // 4. Fire Altar Geometries
    this.altarBaseGeo = new THREE.BoxGeometry(1.4, 0.7, 1.4);
    this.altarBowlGeo = new THREE.CylinderGeometry(0.65, 0.45, 0.6, 8);
    this.fireCoreGeo = new THREE.ConeGeometry(0.42, 1.6, 8);

    // 5. Spike Trap Geometries
    this.spikeFrameGeo = new THREE.BoxGeometry(2.3, 0.15, 2.2);
    this.spearGeo = new THREE.ConeGeometry(0.16, 0.7, 6);
  }

  createObstacle(type, laneIndex, laneX, biome) {
    const group = new THREE.Group();
    const isFullTrack = (laneIndex === 'ALL');

    let obstacleData = {
      group,
      type, // 'JUMP', 'SLIDE', 'LANE'
      lane: laneIndex,
      bounds: new THREE.Box3(),
      active: true,
      update: null
    };

    // Biome-themed materials
    const wallColor = biome.wallColor || 0x334e38;
    const accentColor = biome.accentColor || 0xf59e0b;
    const floorColor = biome.floorColor || 0xd1c7b7;

    const stoneMat = new THREE.MeshStandardMaterial({
      color: wallColor,
      roughness: 0.8,
      metalness: 0.2
    });

    const darkStoneMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.85,
      metalness: 0.3
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.25,
      metalness: 0.9
    });

    const rubyEyeMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.2
    });

    const cyanGemMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9
    });

    switch (type) {
      // ==========================================
      // 1. ANCIENT TOTEM OBELISK (Blocks 1 Lane)
      // ==========================================
      case 'PILLAR_BLOCK': {
        // Tiered Aztec Stone Pedestal
        const base = new THREE.Mesh(this.obeliskBaseGeo, darkStoneMat);
        base.position.set(0, 0.25, 0);
        base.castShadow = true;
        group.add(base);

        // Carved Obelisk Shaft
        const shaft = new THREE.Mesh(this.obeliskShaftGeo, stoneMat);
        shaft.position.set(0, 1.7, 0);
        shaft.castShadow = true;
        group.add(shaft);

        // Carved Sun/Demon Mask Relief on Front
        const mask = new THREE.Mesh(this.maskGeo, goldMat);
        mask.position.set(0, 1.8, 0.48);
        group.add(mask);

        // Glowing Ruby Eyes on Mask
        const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.1), rubyEyeMat);
        eyeL.position.set(-0.2, 1.9, 0.68);
        const eyeR = eyeL.clone();
        eyeR.position.set(0.2, 1.9, 0.68);
        group.add(eyeL, eyeR);

        // Mayan Pyramid Capstone
        const cap = new THREE.Mesh(this.obeliskCapGeo, goldMat);
        cap.position.set(0, 3.4, 0);
        group.add(cap);

        // Floating Glowing Crystal Apex
        const floatingGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), cyanGemMat);
        floatingGem.position.set(0, 4.1, 0);
        group.add(floatingGem);

        let t = Math.random() * 10;
        obstacleData.update = (delta) => {
          t += delta * 3;
          floatingGem.rotation.y = t;
          floatingGem.position.y = 4.1 + Math.sin(t * 2) * 0.08;
        };

        obstacleData.type = 'LANE';
        obstacleData.minY = 0;
        obstacleData.maxY = 3.8;
        break;
      }

      // ==========================================
      // 2. SUN GOD TEMPLE GATE (Slide Under)
      // ==========================================
      case 'SLIDE_ARCH': {
        if (isFullTrack) {
          // Grand Temple Gate across ALL 3 Lanes (Width = 8.4m)
          const beam = new THREE.Mesh(this.fullArchBeamGeo, stoneMat);
          beam.position.set(0, 2.5, 0);
          beam.castShadow = true;
          group.add(beam);

          const pillarL = new THREE.Mesh(this.fullArchPillarGeo, darkStoneMat);
          pillarL.position.set(-4.0, 1.7, 0);
          const pillarR = new THREE.Mesh(this.fullArchPillarGeo, darkStoneMat);
          pillarR.position.set(4.0, 1.7, 0);
          group.add(pillarL, pillarR);

          // Golden Sunburst Discs across all 3 lanes
          [-2.6, 0, 2.6].forEach(x => {
            const sun = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16), goldMat);
            sun.rotateX(Math.PI / 2);
            sun.position.set(x, 2.5, 0.5);
            group.add(sun);
          });

          // Hanging glowing lanterns on side pillars
          [-3.7, 3.7].forEach(x => {
            const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 0.35), rubyEyeMat);
            lantern.position.set(x, 2.0, 0.5);
            group.add(lantern);
          });
        } else {
          // Single-Lane Temple Archway
          const beam = new THREE.Mesh(this.singleArchBeamGeo, stoneMat);
          beam.position.set(0, 2.4, 0);
          beam.castShadow = true;
          group.add(beam);

          const pillarL = new THREE.Mesh(this.singleArchPillarGeo, darkStoneMat);
          pillarL.position.set(-1.15, 1.6, 0);
          const pillarR = new THREE.Mesh(this.singleArchPillarGeo, darkStoneMat);
          pillarR.position.set(1.15, 1.6, 0);
          group.add(pillarL, pillarR);

          const sun = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 14), goldMat);
          sun.rotateX(Math.PI / 2);
          sun.position.set(0, 2.4, 0.45);
          group.add(sun);
        }

        obstacleData.type = 'SLIDE';
        obstacleData.minY = 0.9;
        obstacleData.maxY = 2.8;
        break;
      }

      // ==========================================
      // 3. MOSSY REDWOOD TRUNK (Jump Over)
      // ==========================================
      case 'JUMP_LOG': {
        const woodMat = new THREE.MeshStandardMaterial({
          color: 0x543825, // Deep rich redwood
          roughness: 0.9,
          metalness: 0.1
        });

        const mossMat = new THREE.MeshStandardMaterial({
          color: 0x22c55e, // Vibrant moss green
          roughness: 0.9
        });

        if (isFullTrack) {
          // Giant fallen ancient tree trunk spanning all 3 lanes (Width = 8.4m)
          const logMesh = new THREE.Mesh(this.fullLogGeo, woodMat);
          logMesh.position.set(0, 0.44, 0);
          logMesh.castShadow = true;
          group.add(logMesh);

          // Golden engraved Aztec binding bands
          [-2.6, 0, 2.6].forEach(x => {
            const band = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.28, 12), goldMat);
            band.rotateZ(Math.PI / 2);
            band.position.set(x, 0.44, 0);
            group.add(band);

            // Moss clumps on log
            const moss = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 6), mossMat);
            moss.position.set(x + 0.5, 0.8, 0);
            group.add(moss);
          });
        } else {
          // Single-lane jump log
          const logMesh = new THREE.Mesh(this.singleLogGeo, woodMat);
          logMesh.position.set(0, 0.42, 0);
          logMesh.castShadow = true;
          group.add(logMesh);

          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.25, 10), goldMat);
          band.rotateZ(Math.PI / 2);
          band.position.set(0, 0.42, 0);
          group.add(band);
        }

        obstacleData.type = 'JUMP';
        obstacleData.minY = 0;
        obstacleData.maxY = 0.95;
        break;
      }

      // ==========================================
      // 4. GARGOYLE DRAGON FIRE ALTAR (Blocks 1 Lane)
      // ==========================================
      case 'FIRE_STATUE': {
        // Carved Volcanic Base
        const base = new THREE.Mesh(this.altarBaseGeo, darkStoneMat);
        base.position.set(0, 0.35, 0);
        group.add(base);

        // Golden Brazier Bowl
        const bowl = new THREE.Mesh(this.altarBowlGeo, goldMat);
        bowl.position.set(0, 0.95, 0);
        group.add(bowl);

        // Animated Flame Core
        const fireMat = new THREE.MeshStandardMaterial({
          color: biome.torchColor || 0xff4500,
          emissive: biome.torchColor || 0xff4500,
          emissiveIntensity: 1.8,
          roughness: 0.1
        });
        const flame = new THREE.Mesh(this.fireCoreGeo, fireMat);
        flame.position.set(0, 1.8, 0);
        group.add(flame);

        let fireTime = Math.random() * 10;
        obstacleData.update = (delta) => {
          fireTime += delta * 7;
          const s = 1.0 + Math.sin(fireTime) * 0.25;
          flame.scale.set(s, 1.0 + Math.cos(fireTime * 1.4) * 0.2, s);
        };

        obstacleData.type = 'LANE';
        obstacleData.minY = 0;
        obstacleData.maxY = 2.5;
        break;
      }

      // ==========================================
      // 5. AZTEC OBSIDIAN SPIKE TRAP (Blocks 1 Lane)
      // ==========================================
      case 'SPIKE_PIT': {
        const frame = new THREE.Mesh(this.spikeFrameGeo, darkStoneMat);
        frame.position.set(0, 0.08, 0);
        group.add(frame);

        // Gold border corners
        const goldBorder = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 0.2), goldMat);
        goldBorder.position.set(0, 0.14, 1.0);
        const goldBorder2 = goldBorder.clone();
        goldBorder2.position.set(0, 0.14, -1.0);
        group.add(goldBorder, goldBorder2);

        const spearMat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          roughness: 0.2,
          metalness: 0.95
        });

        for (let r = -1; r <= 1; r++) {
          for (let c = -1; c <= 1; c++) {
            const spear = new THREE.Mesh(this.spearGeo, spearMat);
            spear.position.set(c * 0.65, 0.48, r * 0.65);
            group.add(spear);

            const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), rubyEyeMat);
            tip.position.set(c * 0.65, 0.88, r * 0.65);
            group.add(tip);
          }
        }

        obstacleData.type = 'JUMP';
        obstacleData.minY = 0;
        obstacleData.maxY = 0.95;
        break;
      }
    }

    group.position.x = isFullTrack ? 0 : laneX;
    return obstacleData;
  }
}
