/**
 * Player: Procedural 3D Rigged Adventurer Character with full animation states,
 * custom skins, jumping, sliding, lane changing, and shield/glider attachments.
 */

import * as THREE from 'three';
import { Glider } from './Glider.js';

export const CHARACTER_SKINS = {
  explorer_leo: {
    id: 'explorer_leo',
    name: 'Leo Explorer',
    title: 'The Fearless Archaeologist',
    icon: '🤠',
    shirtColor: 0x8b5a2b, // Leather brown
    pantsColor: 0x4a5568, // Slate dark
    skinTone: 0xffdfba,
    hatType: 'fedora',
    accentColor: 0xd97706,
    price: 0,
    priceType: 'coins'
  },
  maya_priestess: {
    id: 'maya_priestess',
    name: 'Maya Priestess',
    title: 'Keeper of the Sun Temple',
    icon: '👑',
    shirtColor: 0x059669, // Emerald jade
    pantsColor: 0xd97706, // Gold trim
    skinTone: 0xdeb887,
    hatType: 'crown',
    accentColor: 0x10b981,
    price: 800,
    priceType: 'coins'
  },
  shadow_ninja: {
    id: 'shadow_ninja',
    name: 'Shadow Ninja',
    title: 'Silent Wind Shinobi',
    icon: '🥷',
    shirtColor: 0x18181b, // Jet black
    pantsColor: 0x27272a,
    skinTone: 0x71717a,
    hatType: 'mask',
    accentColor: 0xef4444,
    price: 1500,
    priceType: 'coins'
  },
  golden_sentinel: {
    id: 'golden_sentinel',
    name: 'Golden Sentinel',
    title: 'Ancient Temple Automaton',
    icon: '🗿',
    shirtColor: 0xf59e0b, // Polished Gold
    pantsColor: 0xd97706,
    skinTone: 0xfbbf24,
    hatType: 'helmet',
    accentColor: 0xfef08a,
    price: 30,
    priceType: 'gems'
  },
  cyber_relic: {
    id: 'cyber_relic',
    name: 'Cyber Explorer',
    title: 'Time Rift Traveler',
    icon: '⚡',
    shirtColor: 0x06b6d4, // Cyber Neon Cyan
    pantsColor: 0x0f172a,
    skinTone: 0xe2e8f0,
    hatType: 'visor',
    accentColor: 0xa855f7,
    price: 50,
    priceType: 'gems'
  }
};

export class Player {
  constructor(skinId = 'explorer_leo') {
    this.group = new THREE.Group();
    this.currentSkin = skinId;

    // Movement state
    this.currentLane = 1; // 0: Left (-2.6), 1: Mid (0), 2: Right (2.6)
    this.lanePositions = [-2.6, 0, 2.6];
    this.targetX = 0;
    this.x = 0;

    // Physics
    this.y = 0;
    this.vy = 0;
    this.gravity = -38.0;
    this.jumpForce = 14.5;
    this.isGrounded = true;

    // State
    this.isJumping = false;
    this.isSliding = false;
    this.slideTimer = 0;
    this.slideDuration = 0.72; // seconds
    this.isFlying = false;
    this.isStumbling = false;
    this.isDead = false;

    // Hitbox / Bounds
    this.height = 1.9;
    this.radius = 0.55;

    // Glider
    this.glider = new Glider();
    this.group.add(this.glider.group);

    // Sun Shield Sphere
    const shieldGeo = new THREE.SphereGeometry(1.35, 20, 20);
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00b4d8,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.38,
      roughness: 0.1,
      metalness: 0.2
    });
    this.shieldSphere = new THREE.Mesh(shieldGeo, shieldMat);
    this.shieldSphere.position.set(0, 1.0, 0);
    this.shieldSphere.visible = false;
    this.group.add(this.shieldSphere);

    // Build mesh
    this.buildCharacter(skinId);
  }

  buildCharacter(skinId) {
    const skin = CHARACTER_SKINS[skinId] || CHARACTER_SKINS.explorer_leo;
    this.currentSkin = skinId;

    // Remove old model parts if switching skin
    if (this.modelRoot) {
      this.group.remove(this.modelRoot);
    }

    this.modelRoot = new THREE.Group();
    this.group.add(this.modelRoot);

    // Materials
    const skinMat = new THREE.MeshStandardMaterial({
      color: skin.skinTone,
      roughness: 0.6
    });

    const shirtMat = new THREE.MeshStandardMaterial({
      color: skin.shirtColor,
      roughness: 0.7
    });

    const pantsMat = new THREE.MeshStandardMaterial({
      color: skin.pantsColor,
      roughness: 0.8
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: skin.accentColor,
      metalness: 0.85,
      roughness: 0.25
    });

    // 1. Torso
    this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.5), shirtMat);
    this.torso.position.set(0, 1.25, 0);
    this.torso.castShadow = true;
    this.modelRoot.add(this.torso);

    // Backpack
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.7, 0.35), goldMat);
    backpack.position.set(0, 1.25, -0.38);
    this.modelRoot.add(backpack);

    // 2. Head
    this.head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), skinMat);
    this.head.position.set(0, 1.95, 0);
    this.head.castShadow = true;
    this.modelRoot.add(this.head);

    // Headwear based on skin
    if (skin.hatType === 'fedora') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 12), shirtMat);
      brim.position.set(0, 2.15, 0);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.35, 10), shirtMat);
      crown.position.set(0, 2.32, 0);
      this.modelRoot.add(brim, crown);
    } else if (skin.hatType === 'crown') {
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.5, 5), goldMat);
      crown.position.set(0, 2.35, 0);
      crown.rotation.x = -0.2;
      this.modelRoot.add(crown);
    } else if (skin.hatType === 'mask') {
      const bandana = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.72), goldMat);
      bandana.position.set(0, 2.05, 0);
      this.modelRoot.add(bandana);
    } else if (skin.hatType === 'helmet') {
      const helm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), goldMat);
      helm.position.set(0, 2.0, 0);
      this.modelRoot.add(helm);
    } else if (skin.hatType === 'visor') {
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 0.3), goldMat);
      visor.position.set(0, 1.98, 0.32);
      this.modelRoot.add(visor);
    }

    // 3. Limbs (Hierarchical pivot groups)
    this.leftArm = new THREE.Group();
    const armMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.8, 0.28), shirtMat);
    armMeshL.position.set(0, -0.4, 0);
    this.leftArm.add(armMeshL);
    this.leftArm.position.set(-0.58, 1.6, 0);
    this.modelRoot.add(this.leftArm);

    this.rightArm = new THREE.Group();
    const armMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.8, 0.28), shirtMat);
    armMeshR.position.set(0, -0.4, 0);
    this.rightArm.add(armMeshR);
    this.rightArm.position.set(0.58, 1.6, 0);
    this.modelRoot.add(this.rightArm);

    this.leftLeg = new THREE.Group();
    const legMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.85, 0.34), pantsMat);
    legMeshL.position.set(0, -0.42, 0);
    this.leftLeg.add(legMeshL);
    this.leftLeg.position.set(-0.25, 0.85, 0);
    this.modelRoot.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    const legMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.85, 0.34), pantsMat);
    legMeshR.position.set(0, -0.42, 0);
    this.rightLeg.add(legMeshR);
    this.rightLeg.position.set(0.25, 0.85, 0);
    this.modelRoot.add(this.rightLeg);
  }

  changeSkin(skinId) {
    this.buildCharacter(skinId);
  }

  moveLeft() {
    if (this.currentLane > 0) {
      this.currentLane--;
      this.targetX = this.lanePositions[this.currentLane];
      return true;
    }
    return false;
  }

  moveRight() {
    if (this.currentLane < 2) {
      this.currentLane++;
      this.targetX = this.lanePositions[this.currentLane];
      return true;
    }
    return false;
  }

  jump() {
    if (this.isGrounded && !this.isSliding && !this.isFlying) {
      this.vy = this.jumpForce;
      this.isGrounded = false;
      this.isJumping = true;
      return true;
    }
    return false;
  }

  slide() {
    if (!this.isFlying && !this.isDead) {
      if (!this.isGrounded) {
        // Fast drop down from jump
        this.vy = -20;
      }
      this.isSliding = true;
      this.slideTimer = this.slideDuration;
      return true;
    }
    return false;
  }

  stumble() {
    this.isStumbling = true;
    setTimeout(() => {
      this.isStumbling = false;
    }, 1500);
  }

  setShieldActive(active) {
    this.shieldSphere.visible = active;
  }

  setFlightActive(active) {
    this.isFlying = active;
    if (active) {
      this.glider.show();
    } else {
      this.glider.hide();
    }
  }

  reset() {
    this.currentLane = 1;
    this.targetX = 0;
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.vy = 0;
    this.isGrounded = true;
    this.isJumping = false;
    this.isSliding = false;
    this.slideTimer = 0;
    this.isFlying = false;
    this.isStumbling = false;
    this.isDead = false;
    this.setShieldActive(false);
    this.setFlightActive(false);
    this.group.rotation.set(0, 0, 0);
    this.group.position.set(0, 0, 0);
  }

  update(delta, time, speed) {
    if (this.isDead) {
      this.group.position.y = Math.max(0, this.group.position.y - delta * 5);
      return;
    }

    // 1. Smooth Lane Change interpolation
    this.x += (this.targetX - this.x) * delta * 18;
    const laneDeltaX = this.targetX - this.x;
    const rollBank = -laneDeltaX * 0.15; // Dynamic banking into lane turns

    // 2. Vertical Physics & Flight
    if (this.isFlying) {
      const targetFlightY = 5.2;
      this.y += (targetFlightY - this.y) * delta * 4;
      this.glider.update(delta, time);
    } else {
      if (!this.isGrounded) {
        this.vy += this.gravity * delta;
        this.y += this.vy * delta;

        if (this.y <= 0) {
          this.y = 0;
          this.vy = 0;
          this.isGrounded = true;
          this.isJumping = false;
        }
      }
    }

    // 3. Sliding Timer
    if (this.isSliding) {
      this.slideTimer -= delta;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
      }
    }

    // Apply 3D Position & Banking
    this.group.position.set(this.x, this.y, this.z || 0);
    this.group.rotation.z = rollBank;

    // 4. Procedural Bone Animations
    this.animateCharacter(delta, time, speed);
  }

  animateCharacter(delta, time, speed) {
    if (this.isDead) return;

    if (this.isFlying) {
      // Glider flying pose
      this.modelRoot.position.set(0, 0, 0);
      this.modelRoot.rotation.set(Math.PI / 4, 0, 0);
      this.leftArm.rotation.set(-1.2, 0, 0.4);
      this.rightArm.rotation.set(-1.2, 0, -0.4);
      this.leftLeg.rotation.set(0.3, 0, 0);
      this.rightLeg.rotation.set(0.3, 0, 0);
    } else if (this.isSliding) {
      // Slide pose: Crouch low, tilt back, legs extended forward
      this.modelRoot.position.set(0, -0.6, 0);
      this.modelRoot.rotation.set(-0.8, 0, 0);
      this.leftLeg.rotation.set(-1.4, 0, 0);
      this.rightLeg.rotation.set(-1.2, 0, 0);
      this.leftArm.rotation.set(0.8, 0, -0.4);
      this.rightArm.rotation.set(0.8, 0, 0.4);
    } else if (this.isJumping) {
      // Leap Jump pose: High knees, arms raised
      this.modelRoot.position.set(0, 0, 0);
      this.modelRoot.rotation.set(0, 0, 0);
      this.leftArm.rotation.set(-2.0, 0, 0.3);
      this.rightArm.rotation.set(-2.0, 0, -0.3);
      this.leftLeg.rotation.set(-0.8, 0, 0);
      this.rightLeg.rotation.set(0.6, 0, 0);
    } else {
      // Running Cycle
      this.modelRoot.position.set(0, 0, 0);
      this.modelRoot.rotation.set(0.12, 0, 0); // Slight athletic forward lean

      const runFreq = time * (speed * 0.9);
      const armSwing = Math.sin(runFreq) * 0.95;
      const legSwing = Math.sin(runFreq) * 1.1;

      this.leftArm.rotation.set(-armSwing, 0, 0);
      this.rightArm.rotation.set(armSwing, 0, 0);
      this.leftLeg.rotation.set(legSwing, 0, 0);
      this.rightLeg.rotation.set(-legSwing, 0, 0);

      // Head bobbing
      this.head.position.y = 1.95 + Math.abs(Math.sin(runFreq * 2)) * 0.08;
    }

    // Shield glow pulsation
    if (this.shieldSphere.visible) {
      this.shieldSphere.rotation.y = time * 2;
      this.shieldSphere.rotation.z = Math.sin(time * 3) * 0.2;
    }
  }
}
