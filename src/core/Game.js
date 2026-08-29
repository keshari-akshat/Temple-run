/**
 * Game: Core Engine, 3D Scene setup, Collision Detection, and State Management.
 */

import * as THREE from 'three';
import { Storage } from './Storage.js';
import { InputManager } from './InputManager.js';
import { CameraController } from './CameraController.js';
import { SoundSynth } from '../audio/SoundSynth.js';
import { Music } from '../audio/MusicEngine.js';
import { WorldManager } from '../world/WorldManager.js';
import { Player } from '../entities/Player.js';
import { Guardian } from '../entities/Guardian.js';
import { Pet } from '../entities/Pet.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { PowerUpManager } from '../systems/PowerUpManager.js';
import { MissionManager } from '../systems/MissionManager.js';

export class Game {
  constructor() {
    this.state = 'MENU'; // 'MENU', 'PLAYING', 'PAUSED', 'REVIVE', 'GAMEOVER'
    this.container = document.getElementById('game-container');

    // 3D Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x38bdf8);
    this.scene.fog = new THREE.Fog(0x60a5fa, 45, 240);

    // Camera
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(62, aspect, 0.1, 400);
    this.cameraController = new CameraController(this.camera);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Lighting
    this.initLights();

    // Subsystems
    this.particles = new ParticleSystem(this.scene);
    this.world = new WorldManager(this.scene, this.particles);
    this.world.onBiomeChange = (biome) => {
      this.updateBiomeAtmosphere(biome);
      Music.setBiome(biome.id);
      SoundSynth.playFanfare();
      if (this.ui) {
        this.ui.showToast(`Entering: ${biome.name} ${biome.icon}!`, '#' + (biome.accentColor || 0xf59e0b).toString(16).padStart(6, '0'));
      }
    };
    this.player = new Player(Storage.get('selectedCharacter'));
    this.guardian = new Guardian();
    this.pet = new Pet(Storage.get('selectedPet'));

    this.scene.add(this.player.group);
    this.scene.add(this.guardian.group);
    this.scene.add(this.pet.group);

    this.powerups = new PowerUpManager(this);
    this.missions = new MissionManager(this);
    this.inputs = new InputManager(this);

    // Gameplay metrics
    this.score = 0;
    this.distance = 0;
    this.runCoins = 0;
    this.runGems = 0;
    this.comboCount = 0;
    this.speed = 15.0; // Base run speed
    this.baseSpeed = 15.0;
    this.maxSpeed = 32.0;
    this.playerZ = 0;

    this.lastTime = performance.now();
    this.clock = new THREE.Clock();

    // Resize handler
    window.addEventListener('resize', () => this.onResize());

    // Setup initial world
    this.world.init();

    // Start render loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  setUI(ui) {
    this.ui = ui;
  }

  initLights() {
    this.ambientLight = new THREE.AmbientLight(0x98fbc8, 0.8);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xfff0b3, 1.6);
    this.dirLight.position.set(20, 40, 20);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 1024;
    this.dirLight.shadow.mapSize.height = 1024;
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 120;
    const d = 25;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.scene.add(this.dirLight);
  }

  updateBiomeAtmosphere(biome) {
    this.scene.background.setHex(biome.skyColor);
    this.scene.fog.color.setHex(biome.fogColor);
    this.ambientLight.color.setHex(biome.ambientLightColor);
    this.ambientLight.intensity = biome.ambientIntensity;
    this.dirLight.color.setHex(biome.dirLightColor);
    this.dirLight.intensity = biome.dirLightIntensity;
  }

  startRun() {
    SoundSynth.resume();
    Music.start();

    this.state = 'PLAYING';
    this.score = 0;
    this.distance = 0;
    this.runCoins = 0;
    this.runGems = 0;
    this.comboCount = 0;
    this.speed = this.baseSpeed;
    this.playerZ = 0;

    this.player.reset();
    this.guardian.reset();
    this.powerups.reset();
    this.cameraController.reset();

    this.world.init();
    this.updateBiomeAtmosphere(this.world.currentBiome);
    Music.setBiome(this.world.currentBiome.id);

    if (this.ui) {
      this.ui.showHUD();
    }
  }

  pause() {
    if (this.state !== 'PLAYING') return;
    this.state = 'PAUSED';
    Music.stop();
    if (this.ui) this.ui.showPauseModal();
  }

  resume() {
    if (this.state !== 'PAUSED') return;
    this.state = 'PLAYING';
    Music.start();
    this.lastTime = performance.now();
    if (this.ui) this.ui.hidePauseModal();
  }

  handleAction(action) {
    if (this.state !== 'PLAYING') return;

    // Check if player is near a 90-degree corner
    const turnInfo = this.world.getUpcomingTurn(this.playerZ, 6.0);

    switch (action) {
      case 'LEFT':
        if (turnInfo && turnInfo.type === 'TURN_LEFT') {
          this.executeTurn('LEFT');
        } else {
          if (this.player.moveLeft()) {
            SoundSynth.playTurn();
            this.inputs.triggerHaptic('light');
          }
        }
        break;

      case 'RIGHT':
        if (turnInfo && turnInfo.type === 'TURN_RIGHT') {
          this.executeTurn('RIGHT');
        } else {
          if (this.player.moveRight()) {
            SoundSynth.playTurn();
            this.inputs.triggerHaptic('light');
          }
        }
        break;

      case 'JUMP':
        if (this.player.jump()) {
          SoundSynth.playJump();
          this.inputs.triggerHaptic('medium');
          this.missions.recordEvent('jump_over', 1);
        }
        break;

      case 'SLIDE':
        if (this.player.slide()) {
          SoundSynth.playSlide();
          this.inputs.triggerHaptic('medium');
          this.missions.recordEvent('slide_under', 1);
        }
        break;
    }
  }

  executeTurn(direction) {
    SoundSynth.playTurn();
    this.inputs.triggerHaptic('heavy');
    this.cameraController.addShake(0.3);
    this.score += 200;
    if (this.ui) this.ui.showToast('Sharp Turn +200!', '#f59e0b');
  }

  handleTilt(gamma) {
    if (this.state !== 'PLAYING') return;
    if (gamma < -18) this.player.moveLeft();
    else if (gamma > 18) this.player.moveRight();
  }

  checkCollisions() {
    if (this.player.isDead) return;

    const playerPos = this.player.group.position;
    const playerZ = this.playerZ;
    const playerX = playerPos.x;
    const playerY = this.player.y;

    // 1. Precise 3D Obstacle Collision Check
    for (let i = 0; i < this.world.activeObstacles.length; i++) {
      const obs = this.world.activeObstacles[i];
      if (obs.cleared) continue;

      const obsZ = obs.group.position.z;
      const dz = Math.abs(obsZ - playerZ);

      // Once player is safely past the obstacle into negative Z, mark as cleared
      if (playerZ < obsZ - 1.2) {
        obs.cleared = true;
        continue;
      }

      // Check if player is currently in the collision Z window (depth <= 1.0m)
      if (dz <= 1.0) {
        // Sky Glider flight mode is 100% immune to ground obstacles
        if (this.player.isFlying) continue;

        let isXOverlap = false;

        if (obs.lane === 'ALL') {
          // Full-track width obstacle (Jump Log or Slide Arch)
          isXOverlap = Math.abs(playerX) < 3.6;
        } else {
          // Single-lane obstacle: Check actual physical distance in X
          // Lanes are 2.6m apart. A hit requires being physically within 1.0m of obstacle center
          const obsX = obs.group.position.x;
          const dx = Math.abs(playerX - obsX);
          isXOverlap = (dx < 1.0);
        }

        if (isXOverlap) {
          let hit = false;

          if (obs.type === 'JUMP') {
            // Jump obstacle (log/spikes): Cleared if player is airborne or jumping
            if (!this.player.isJumping && playerY < 0.45) {
              hit = true;
            }
          } else if (obs.type === 'SLIDE') {
            // Slide arch: Cleared if player is sliding low
            if (!this.player.isSliding) {
              hit = true;
            }
          } else if (obs.type === 'LANE' || obs.type === 'SWING') {
            // Single lane static obstacle (Pillar or Fire Statue)
            hit = true;
          }

          if (hit) {
            obs.cleared = true;
            this.handleObstacleHit(obs);
            return;
          }
        }
      }
    }

    // 2. Collectibles Pickups (Generous, reliable collection range)
    for (let i = 0; i < this.world.activeCollectibles.length; i++) {
      const col = this.world.activeCollectibles[i];
      if (col.collected) continue;

      const colPos = col.mesh.position;
      const dx = Math.abs(colPos.x - playerX);
      const dy = Math.abs(colPos.y - (playerY + 0.9));
      const dz = Math.abs(colPos.z - playerZ);

      if (dx < 1.6 && dy < 2.6 && dz < 1.8) {
        this.collectItem(col);
      }
    }
  }

  handleObstacleHit(obs) {
    // Check Sun Shield
    if (this.powerups.consumeShield()) {
      this.cameraController.addShake(0.5);
      this.inputs.triggerHaptic('heavy');
      if (this.ui) this.ui.showToast('Shield Absorbed Impact!', '#00f0ff');
      return;
    }

    // Player Crash / Game Over
    this.player.isDead = true;
    this.cameraController.addShake(0.9);
    this.inputs.triggerHaptic('heavy');
    SoundSynth.playCrash();
    this.particles.spawnCrashBurst(this.player.group.position.x, this.player.y + 1, this.playerZ);

    Music.stop();

    setTimeout(() => {
      this.triggerGameOverSequence();
    }, 650);
  }

  collectItem(col) {
    col.collected = true;
    this.scene.remove(col.mesh);

    const pos = col.mesh.position;

    if (col.type === 'COIN') {
      SoundSynth.playCoin();
      this.particles.spawnCoinBurst(pos.x, pos.y, pos.z);
      this.runCoins++;
      this.comboCount++;
      const bonus = this.powerups.getMultiplier();
      this.score += 50 * bonus;
      this.missions.recordEvent('collect_coins', 1);
    } else if (col.type === 'GEM') {
      SoundSynth.playGem();
      this.particles.spawnGemBurst(pos.x, pos.y, pos.z);
      this.runGems++;
      this.score += 500;
      this.missions.recordEvent('collect_gems', 1);
      if (this.ui) this.ui.showToast('+1 Rare Gem!', '#38bdf8');
    } else if (col.type === 'CHEST') {
      SoundSynth.playFanfare();
      this.particles.spawnGemBurst(pos.x, pos.y, pos.z);
      const coinReward = 100 + Math.floor(Math.random() * 150);
      const gemReward = Math.random() > 0.5 ? 2 : 1;
      this.runCoins += coinReward;
      this.runGems += gemReward;
      if (this.ui) this.ui.showToast(`Mystery Chest: +${coinReward}🪙 +${gemReward}💎!`, '#ffd700');
    } else if (col.type === 'POWERUP') {
      this.powerups.activate(col.powerType);
      this.missions.recordEvent('collect_powerup', 1);
    }
  }

  triggerGameOverSequence() {
    const currentGems = Storage.get('gems');
    if (currentGems >= 2 && this.state !== 'REVIVE') {
      // Offer revive option
      this.state = 'REVIVE';
      if (this.ui) this.ui.showReviveModal();
    } else {
      this.finishGameOver();
    }
  }

  revivePlayer() {
    if (Storage.spendGems(2)) {
      this.state = 'PLAYING';
      this.player.isDead = false;
      this.player.y = 0;
      this.player.vy = 0;
      this.powerups.activate('shield'); // Free safety shield on revive
      Music.start();
      if (this.ui) {
        this.ui.hideReviveModal();
        this.ui.showToast('Revived with Sun Aegis!', '#00f0ff');
      }
    }
  }

  finishGameOver() {
    this.state = 'GAMEOVER';

    // Deposit earned currencies
    Storage.addCoins(this.runCoins);
    Storage.addGems(this.runGems);

    const { isNewHigh, highScore } = Storage.recordRun(this.score, Math.floor(this.distance), this.runCoins);

    if (this.ui) {
      this.ui.showGameOverScreen({
        score: this.score,
        distance: Math.floor(this.distance),
        coins: this.runCoins,
        gems: this.runGems,
        isNewHigh,
        highScore
      });
    }
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate(now) {
    requestAnimationFrame(this.animate);

    const delta = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const time = this.clock.getElapsedTime();

    if (this.state === 'PLAYING') {
      const timeDilation = this.powerups.getTimeDilation();
      const effDelta = delta * timeDilation;

      // Speed progression
      this.speed = Math.min(this.maxSpeed, this.baseSpeed + (this.distance / 220) * 1.0);
      Music.setSpeed(this.speed / this.baseSpeed);

      // Move player forward into negative Z
      const moveDist = this.speed * effDelta;
      this.playerZ -= moveDist;
      this.player.z = this.playerZ;
      this.distance += moveDist;

      // Update directional light to follow player
      this.dirLight.position.set(this.player.x + 18, 32, this.playerZ + 18);
      this.dirLight.target.position.set(this.player.x, 0, this.playerZ);
      this.dirLight.target.updateMatrixWorld();

      // Distance score
      const petBonus = Storage.get('selectedPet') === 'baby_phoenix' ? 1.25 : 1.0;
      this.score += Math.floor(moveDist * 10 * this.powerups.getMultiplier() * petBonus);
      this.missions.recordEvent('distance', Math.floor(moveDist));

      // Entity updates
      this.player.update(effDelta, time, this.speed);
      this.guardian.update(effDelta, time, this.player.group.position, this.speed);
      this.pet.update(effDelta, time, this.player.group.position);

      // Subsystems
      this.powerups.update(effDelta);
      this.world.update(this.playerZ, this.distance, effDelta, time);
      this.particles.update(effDelta, this.player.group.position, this.speed);
      this.cameraController.update(effDelta, this.player.group.position, this.playerZ, this.speed, this.player.isSliding);

      // Check collision
      this.checkCollisions();

      // UI HUD update
      if (this.ui) {
        this.ui.updateHUD({
          score: this.score,
          distance: Math.floor(this.distance),
          coins: this.runCoins,
          gems: this.runGems,
          activePowerUps: this.powerups.activePowerUps,
          biome: this.world.currentBiome
        });
      }
    } else if (this.state === 'MENU') {
      // Rotate turntable preview in main menu
      this.player.z = 0;
      this.player.group.position.set(0, 0, 0);
      this.player.group.rotation.y = time * 0.8;
      this.player.update(delta, time, 10);
      this.pet.update(delta, time, this.player.group.position);
      this.guardian.group.position.set(0, -100, 0); // Hide guardian under floor during menu
      this.camera.position.set(0, 2.0, 4.2);
      this.camera.lookAt(0, 1.4, 0);
    }

    this.renderer.render(this.scene, this.camera);
  }
}
