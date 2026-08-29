/**
 * CameraController: Dynamic 3rd-person chase camera with FOV speed scaling,
 * landing shocks, screen shake, and smooth turning interpolation.
 */

import * as THREE from 'three';

export class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.baseFov = 62;
    this.camera.fov = this.baseFov;

    // Follow offsets
    this.offset = new THREE.Vector3(0, 4.4, 5.6);
    this.lookAheadDistance = 12.0;

    // Shake
    this.shakeIntensity = 0;
    this.shakeDecay = 4.0;
  }

  addShake(intensity = 0.4) {
    this.shakeIntensity = Math.min(1.2, this.shakeIntensity + intensity);
  }

  update(delta, playerPos, playerZ, speed, isSliding) {
    if (!playerPos) return;

    // 1. Dynamic FOV scaling based on speed
    const targetFov = this.baseFov + Math.min(18, (speed - 12) * 0.7);
    this.camera.fov += (targetFov - this.camera.fov) * delta * 4;
    this.camera.updateProjectionMatrix();

    // 2. Camera target follow position
    const targetX = playerPos.x * 0.4;
    const targetY = isSliding ? 3.0 : 4.4 + Math.max(0, playerPos.y * 0.4);
    const targetZ = playerZ + this.offset.z;

    this.camera.position.x += (targetX - this.camera.position.x) * delta * 14;
    this.camera.position.y += (targetY - this.camera.position.y) * delta * 10;
    this.camera.position.z = targetZ;

    // 3. Apply screen shake
    if (this.shakeIntensity > 0.001) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.x += sx;
      this.camera.position.y += sy;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - delta * this.shakeDecay);
    }

    // 4. Look ahead along the track
    const lookTarget = new THREE.Vector3(
      playerPos.x * 0.2,
      1.3 + playerPos.y * 0.2,
      playerZ - this.lookAheadDistance
    );
    this.camera.lookAt(lookTarget);
  }

  reset() {
    this.shakeIntensity = 0;
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();
  }
}
