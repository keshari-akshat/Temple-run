/**
 * Guardian: Mythical Obsidian Jaguar Golem that pursues the player.
 * Lunges forward and roars when the player stumbles!
 */

import * as THREE from 'three';

export class Guardian {
  constructor() {
    this.group = new THREE.Group();
    this.buildMesh();

    this.defaultDistance = 7.5; // Distance behind player
    this.currentDistance = 7.5;
    this.targetDistance = 7.5;
    this.sideOffset = -2.6; // Runs on the side flank
    this.targetSideOffset = -2.6;
    this.isRoaring = false;
  }

  buildMesh() {
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.85,
      metalness: 0.3
    });

    const lavaMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.2
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.9,
      roughness: 0.2
    });

    // Main Torso / Shoulders
    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.0), stoneMat);
    torso.position.set(0, 1.8, 0);
    this.group.add(torso);

    // Glowing Chest Core Rune
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.4), lavaMat);
    core.position.set(0, 1.8, 1.05);
    this.group.add(core);

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.5), stoneMat);
    head.position.set(0, 2.7, 0.6);
    this.group.add(head);

    // Glowing Eyes
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.15, 0.1), lavaMat);
    eyeL.position.set(-0.4, 2.8, 1.4);
    const eyeR = eyeL.clone();
    eyeR.position.set(0.4, 2.8, 1.4);
    this.group.add(eyeL, eyeR);

    // Horns / Golden Crest
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.8, 4), goldMat);
    hornL.position.set(-0.6, 3.5, 0.3);
    hornL.rotation.z = 0.4;
    hornL.rotation.x = -0.3;
    const hornR = hornL.clone();
    hornR.position.set(0.6, 3.5, 0.3);
    hornR.rotation.z = -0.4;
    hornR.rotation.x = -0.3;
    this.group.add(hornL, hornR);

    // Limbs (Arms & Legs for running animation)
    this.leftArm = new THREE.Group();
    const armGeo = new THREE.BoxGeometry(0.7, 1.8, 0.7);
    const armMeshL = new THREE.Mesh(armGeo, stoneMat);
    armMeshL.position.set(0, -0.9, 0);
    this.leftArm.add(armMeshL);
    this.leftArm.position.set(-1.6, 2.2, 0.2);
    this.group.add(this.leftArm);

    this.rightArm = new THREE.Group();
    const armMeshR = new THREE.Mesh(armGeo, stoneMat);
    armMeshR.position.set(0, -0.9, 0);
    this.rightArm.add(armMeshR);
    this.rightArm.position.set(1.6, 2.2, 0.2);
    this.group.add(this.rightArm);

    this.leftLeg = new THREE.Group();
    const legGeo = new THREE.BoxGeometry(0.75, 1.5, 0.75);
    const legMeshL = new THREE.Mesh(legGeo, stoneMat);
    legMeshL.position.set(0, -0.75, 0);
    this.leftLeg.add(legMeshL);
    this.leftLeg.position.set(-0.7, 1.0, -0.2);
    this.group.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    const legMeshR = new THREE.Mesh(legGeo, stoneMat);
    legMeshR.position.set(0, -0.75, 0);
    this.rightLeg.add(legMeshR);
    this.rightLeg.position.set(0.7, 1.0, -0.2);
    this.group.add(this.rightLeg);
  }

  setStumble() {
    this.targetDistance = 3.6; // Surges closer on flank!
    this.targetSideOffset = -2.0;
    setTimeout(() => {
      this.targetDistance = this.defaultDistance;
      this.targetSideOffset = -2.6;
    }, 2200);
  }

  reset() {
    this.currentDistance = this.defaultDistance;
    this.targetDistance = this.defaultDistance;
    this.sideOffset = -2.6;
    this.targetSideOffset = -2.6;
  }

  update(delta, time, playerPos, speed) {
    if (!playerPos) return;

    // Smoothly interpolate distance behind player & side offset
    this.currentDistance += (this.targetDistance - this.currentDistance) * delta * 2.5;
    this.sideOffset += (this.targetSideOffset - this.sideOffset) * delta * 3;

    // Follow player with side offset so it NEVER blocks center view
    const targetX = playerPos.x + this.sideOffset;
    this.group.position.x += (targetX - this.group.position.x) * delta * 6;
    this.group.position.y = playerPos.y;
    this.group.position.z = playerPos.z + this.currentDistance;

    // Heavy stomping run animation
    const runCycle = time * (speed * 0.75);
    this.leftArm.rotation.x = Math.sin(runCycle) * 0.8;
    this.rightArm.rotation.x = -Math.sin(runCycle) * 0.8;
    this.leftLeg.rotation.x = -Math.sin(runCycle) * 0.8;
    this.rightLeg.rotation.x = Math.sin(runCycle) * 0.8;

    // Body bobbing
    this.group.position.y += Math.abs(Math.sin(runCycle * 2)) * 0.25;
  }
}
