/**
 * Glider: 3D Ancient Winged Glider for aerial flight power-up
 */

import * as THREE from 'three';

export class Glider {
  constructor() {
    this.group = new THREE.Group();
    this.buildMesh();
    this.visible = false;
    this.group.visible = false;
  }

  buildMesh() {
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.4,
      metalness: 0.6,
      roughness: 0.3,
      side: THREE.DoubleSide
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.9,
      roughness: 0.2
    });

    // Central harness
    const harness = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.4, 8), frameMat);
    harness.rotateZ(Math.PI / 2);
    harness.position.set(0, 0.4, -0.2);
    this.group.add(harness);

    // Left Wing
    this.leftWing = new THREE.Group();
    const leftShape = new THREE.Shape();
    leftShape.moveTo(0, 0);
    leftShape.lineTo(-2.8, 0.6);
    leftShape.lineTo(-3.4, -0.8);
    leftShape.lineTo(0, -0.4);
    leftShape.closePath();

    const leftGeo = new THREE.ShapeGeometry(leftShape);
    const leftMesh = new THREE.Mesh(leftGeo, wingMat);
    leftMesh.rotateX(Math.PI / 2);
    this.leftWing.add(leftMesh);
    this.leftWing.position.set(-0.6, 0.4, -0.2);
    this.group.add(this.leftWing);

    // Right Wing
    this.rightWing = new THREE.Group();
    const rightShape = new THREE.Shape();
    rightShape.moveTo(0, 0);
    rightShape.lineTo(2.8, 0.6);
    rightShape.lineTo(3.4, -0.8);
    rightShape.lineTo(0, -0.4);
    rightShape.closePath();

    const rightGeo = new THREE.ShapeGeometry(rightShape);
    const rightMesh = new THREE.Mesh(rightGeo, wingMat);
    rightMesh.rotateX(Math.PI / 2);
    this.rightWing.add(rightMesh);
    this.rightWing.position.set(0.6, 0.4, -0.2);
    this.group.add(this.rightWing);
  }

  show() {
    this.visible = true;
    this.group.visible = true;
  }

  hide() {
    this.visible = false;
    this.group.visible = false;
  }

  update(delta, time) {
    if (!this.visible) return;
    const flap = Math.sin(time * 12) * 0.15;
    this.leftWing.rotation.z = flap;
    this.rightWing.rotation.z = -flap;
  }
}
