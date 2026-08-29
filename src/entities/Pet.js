/**
 * Pet: Cute 3D companion entities with follower physics and passive perks.
 */

import * as THREE from 'three';

export const PET_DATA = {
  spirit_fox: {
    id: 'spirit_fox',
    name: 'Spirit Fox',
    icon: '🦊',
    perk: '+20% Coin Magnet Radius',
    price: 0, // Default starter pet
    priceType: 'coins'
  },
  baby_phoenix: {
    id: 'baby_phoenix',
    name: 'Baby Phoenix',
    icon: '🦅',
    perk: '+25% Score Multiplier',
    price: 1200,
    priceType: 'coins'
  },
  golden_pup: {
    id: 'golden_pup',
    name: 'Golden Golem Pup',
    icon: '🗿',
    perk: 'Spawns Bonus Gems every 400m',
    price: 25,
    priceType: 'gems'
  }
};

export class Pet {
  constructor(petId = 'spirit_fox') {
    this.group = new THREE.Group();
    this.petId = petId;
    this.orbitAngle = 0;
    this.targetPos = new THREE.Vector3();
    this.buildPet(petId);
  }

  buildPet(petId) {
    // Clear existing
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
    this.petId = petId;

    switch (petId) {
      case 'spirit_fox': {
        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.6,
          roughness: 0.3
        });
        const whiteMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.4
        });

        // Body
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), bodyMat);
        this.group.add(body);

        // Head
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), bodyMat);
        head.position.set(0, 0.28, 0.25);
        this.group.add(head);

        // Ears
        const earL = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 4), bodyMat);
        earL.position.set(-0.16, 0.52, 0.22);
        earL.rotation.z = 0.2;
        const earR = earL.clone();
        earR.position.set(0.16, 0.52, 0.22);
        earR.rotation.z = -0.2;
        this.group.add(earL, earR);

        // Floating fluffy tail
        this.tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 6), whiteMat);
        this.tail.position.set(0, 0.1, -0.45);
        this.tail.rotation.x = -Math.PI / 3;
        this.group.add(this.tail);
        break;
      }

      case 'baby_phoenix': {
        const fireMat = new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0xe11d48,
          emissiveIntensity: 0.8,
          roughness: 0.2
        });
        const goldMat = new THREE.MeshStandardMaterial({
          color: 0xffd700,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.5
        });

        // Body
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), fireMat);
        this.group.add(body);

        // Head with gold crest
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), fireMat);
        head.position.set(0, 0.25, 0.22);
        const crest = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.25, 4), goldMat);
        crest.position.set(0, 0.42, 0.18);
        crest.rotation.x = -0.3;
        this.group.add(head, crest);

        // Wings
        this.wingL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.25), fireMat);
        this.wingL.position.set(-0.35, 0.1, 0);
        this.wingR = this.wingL.clone();
        this.wingR.position.set(0.35, 0.1, 0);
        this.group.add(this.wingL, this.wingR);
        break;
      }

      case 'golden_pup': {
        const stoneMat = new THREE.MeshStandardMaterial({
          color: 0xd97706,
          metalness: 0.8,
          roughness: 0.3
        });
        const gemMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0xb91c1c,
          emissiveIntensity: 1.0
        });

        // Floating floating cubic golem body
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), stoneMat);
        this.group.add(body);

        // Glowing red gem eyes
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), gemMat);
        eyeL.position.set(-0.14, 0.08, 0.25);
        const eyeR = eyeL.clone();
        eyeR.position.set(0.14, 0.08, 0.25);
        this.group.add(eyeL, eyeR);

        // Floating runes
        this.runeRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 12), gemMat);
        this.runeRing.rotation.x = Math.PI / 2;
        this.group.add(this.runeRing);
        break;
      }
    }
  }

  update(delta, time, playerPos) {
    if (!playerPos) return;

    this.orbitAngle += delta * 2.0;

    // Follow smoothly beside and slightly above player shoulder
    const targetX = playerPos.x + Math.sin(this.orbitAngle) * 0.4 - 1.2;
    const targetY = playerPos.y + 1.6 + Math.cos(time * 3) * 0.2;
    const targetZ = playerPos.z + 0.6 + Math.cos(this.orbitAngle) * 0.3;

    this.group.position.x += (targetX - this.group.position.x) * 0.12;
    this.group.position.y += (targetY - this.group.position.y) * 0.12;
    this.group.position.z += (targetZ - this.group.position.z) * 0.12;

    this.group.rotation.y = Math.sin(time * 2) * 0.2;

    if (this.wingL && this.wingR) {
      const flap = Math.sin(time * 14) * 0.4;
      this.wingL.rotation.z = flap;
      this.wingR.rotation.z = -flap;
    }

    if (this.tail) {
      this.tail.rotation.y = Math.sin(time * 6) * 0.3;
    }

    if (this.runeRing) {
      this.runeRing.rotation.z = time * 2.5;
    }
  }
}
