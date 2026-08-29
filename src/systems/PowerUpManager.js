/**
 * PowerUpManager: Handles active buffs, durations, magnet physics, and upgrades.
 */

import { Storage } from '../core/Storage.js';
import { SoundSynth } from '../audio/SoundSynth.js';

export const POWER_UP_CONFIG = {
  magnet: {
    id: 'magnet',
    name: 'Relic Magnet',
    icon: '🧲',
    color: '#f59e0b',
    baseDuration: 8.0,
    upgradeCost: [0, 300, 700, 1500, 3000]
  },
  shield: {
    id: 'shield',
    name: 'Sun Shield',
    icon: '🛡️',
    color: '#06b6d4',
    baseDuration: 12.0,
    upgradeCost: [0, 400, 900, 1800, 3500]
  },
  glider: {
    id: 'glider',
    name: 'Sky Glider',
    icon: '🦅',
    color: '#10b981',
    baseDuration: 7.0,
    upgradeCost: [0, 500, 1100, 2200, 4000]
  },
  multiplier: {
    id: 'multiplier',
    name: '2X Score Boost',
    icon: '⚡',
    color: '#a855f7',
    baseDuration: 10.0,
    upgradeCost: [0, 350, 800, 1600, 3200]
  },
  slowmo: {
    id: 'slowmo',
    name: 'Chrono Dilator',
    icon: '⏳',
    color: '#f43f5e',
    baseDuration: 6.0,
    upgradeCost: [0, 450, 1000, 2000, 3800]
  }
};

export class PowerUpManager {
  constructor(game) {
    this.game = game;
    this.activePowerUps = {};
  }

  activate(type) {
    const config = POWER_UP_CONFIG[type];
    if (!config) return;

    const levels = Storage.get('powerUpLevels') || {};
    const level = levels[type] || 1;
    const duration = config.baseDuration + (level - 1) * 2.5;

    this.activePowerUps[type] = {
      duration,
      remaining: duration,
      config
    };

    SoundSynth.playPowerUp();

    if (type === 'shield') {
      this.game.player.setShieldActive(true);
    } else if (type === 'glider') {
      this.game.player.setFlightActive(true);
    }

    if (this.game.ui) {
      this.game.ui.showToast(`Active: ${config.name}!`, config.color);
    }
  }

  isActive(type) {
    return !!(this.activePowerUps[type] && this.activePowerUps[type].remaining > 0);
  }

  getMultiplier() {
    return this.isActive('multiplier') ? 2.0 : 1.0;
  }

  getTimeDilation() {
    return this.isActive('slowmo') ? 0.65 : 1.0;
  }

  consumeShield() {
    if (this.isActive('shield')) {
      delete this.activePowerUps.shield;
      this.game.player.setShieldActive(false);
      SoundSynth.playShieldShatter();
      this.game.particles.spawnShieldBurst(this.game.player.group.position.x, this.game.player.y + 1, this.game.playerZ);
      return true;
    }
    return false;
  }

  update(delta) {
    // Process active powerup timers
    for (const [type, data] of Object.entries(this.activePowerUps)) {
      data.remaining -= delta;
      if (data.remaining <= 0) {
        delete this.activePowerUps[type];

        if (type === 'shield') {
          this.game.player.setShieldActive(false);
        } else if (type === 'glider') {
          this.game.player.setFlightActive(false);
        }
      }
    }

    // Magnet coin attractor physics
    if (this.isActive('magnet')) {
      const playerPos = this.game.player.group.position;
      const pet = Storage.get('selectedPet');
      const magnetRadius = pet === 'spirit_fox' ? 18.0 : 14.0;

      for (const col of this.game.world.activeCollectibles) {
        if (col.type === 'COIN' && !col.collected) {
          const dx = playerPos.x - col.mesh.position.x;
          const dy = (this.game.player.y + 0.9) - col.mesh.position.y;
          const dz = this.game.playerZ - col.mesh.position.z;
          const distSq = dx * dx + dy * dy + dz * dz;

          if (distSq < magnetRadius * magnetRadius) {
            // Accelerate towards player
            col.mesh.position.x += dx * delta * 9.0;
            col.mesh.position.y += dy * delta * 9.0;
            col.mesh.position.z += dz * delta * 9.0;
          }
        }
      }
    }
  }

  reset() {
    this.activePowerUps = {};
    if (this.game.player) {
      this.game.player.setShieldActive(false);
      this.game.player.setFlightActive(false);
    }
  }
}
