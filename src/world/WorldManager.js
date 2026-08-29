/**
 * WorldManager: Coordinates infinite track chunk generation, biome transitions,
 * obstacle placement, and collectible distribution.
 */

import * as THREE from 'three';
import { BIOMES, getBiomeForDistance } from './Biomes.js';
import { ChunkBuilder } from './ChunkBuilder.js';
import { ObstacleFactory } from './ObstacleFactory.js';
import { CollectibleFactory } from './CollectibleFactory.js';

export class WorldManager {
  constructor(scene, particleSystem) {
    this.scene = scene;
    this.particles = particleSystem;

    this.chunkBuilder = new ChunkBuilder();
    this.obstacleFactory = new ObstacleFactory();
    this.collectibleFactory = new CollectibleFactory();

    this.chunks = [];
    this.activeObstacles = [];
    this.activeCollectibles = [];

    this.chunkLength = 24;
    this.visibleChunks = 14;
    this.nextChunkZ = -24; // Track extends into negative Z

    this.currentBiome = BIOMES.jungle;
    this.distance = 0;

    // Track chunk counter for procedural variation
    this.chunkCount = 0;
    this.lastTurnChunkCount = 0;

    // Lane X positions
    this.lanes = [-2.6, 0, 2.6];
  }

  init() {
    this.clear();
    // Spawn initial safe starting straight chunks
    for (let i = 0; i < 4; i++) {
      this.spawnChunk('STRAIGHT', true);
    }
    // Spawn forward active chunks
    for (let i = 4; i < this.visibleChunks; i++) {
      this.spawnNextChunk();
    }
  }

  clear() {
    this.chunks.forEach(chunk => {
      this.scene.remove(chunk.group);
    });
    this.chunks = [];
    this.activeObstacles = [];
    this.activeCollectibles = [];
    this.nextChunkZ = 12;
    this.chunkCount = 0;
    this.lastTurnChunkCount = 0;
  }

  spawnNextChunk() {
    const biome = getBiomeForDistance(this.distance + (this.chunks.length * this.chunkLength));

    // Choose chunk type
    let type = 'STRAIGHT';
    this.chunkCount++;

    // Environmental biome variety
    if (this.chunkCount > 4) {
      const rand = Math.random();
      if (biome.id === 'sky' && rand < 0.4) {
        type = 'SKY_BRIDGE';
      } else if (biome.id === 'cave' && rand < 0.4) {
        type = 'TUNNEL';
      }
    }

    this.spawnChunk(type, false, biome);
  }

  spawnChunk(type, isStartSafe = false, biome = this.currentBiome) {
    const chunkData = this.chunkBuilder.buildChunk(type, biome);
    const zPos = this.nextChunkZ;

    chunkData.group.position.set(0, 0, zPos);
    this.scene.add(chunkData.group);

    const chunk = {
      ...chunkData,
      zStart: zPos + this.chunkLength / 2,
      zEnd: zPos - this.chunkLength / 2,
      obstacles: [],
      collectibles: []
    };

    if (!isStartSafe) {
      if (type === 'STRAIGHT' || type === 'TUNNEL' || type === 'SKY_BRIDGE') {
        this.populateChunk(chunk, biome, zPos);
      }
    }

    this.chunks.push(chunk);
    this.nextChunkZ -= this.chunkLength;
  }

  populateChunk(chunk, biome, zPos) {
    const pattern = Math.random();

    // 1. Spawn Obstacles
    if (pattern < 0.75) {
      const obsTypeRoll = Math.random();
      let obsType = 'JUMP_LOG';

      if (obsTypeRoll < 0.28) {
        obsType = 'JUMP_LOG';
      } else if (obsTypeRoll < 0.55) {
        obsType = 'SLIDE_ARCH';
      } else if (obsTypeRoll < 0.78) {
        obsType = 'PILLAR_BLOCK';
      } else if (obsTypeRoll < 0.90) {
        obsType = 'FIRE_STATUE';
      } else {
        obsType = 'SPIKE_PIT';
      }

      // Decide if full-track obstacle (wide grand gate/log) or single-lane obstacle
      const isFullTrack = (obsType === 'JUMP_LOG' || obsType === 'SLIDE_ARCH') && Math.random() > 0.45;

      if (isFullTrack) {
        // FULL TRACK OBSTACLE across all 3 lanes (Grand Arch / Giant Log)
        const obs = this.obstacleFactory.createObstacle(obsType, 'ALL', 0, biome);
        obs.group.position.z = zPos;
        this.scene.add(obs.group);
        obs.chunk = chunk;
        this.activeObstacles.push(obs);
        chunk.obstacles.push(obs);

        // Place coins arc over jump log or line under slide arch
        if (obsType === 'JUMP_LOG') {
          this.spawnCoinArc(0, zPos);
        } else {
          this.spawnCoinLine(0, zPos - 4, 3, 0.4);
        }
      } else {
        // SINGLE LANE OBSTACLE in one specific lane (e.g. Left, Middle, or Right)
        const blockedLaneIdx = Math.floor(Math.random() * 3);
        const obs = this.obstacleFactory.createObstacle(obsType, blockedLaneIdx, this.lanes[blockedLaneIdx], biome);
        obs.group.position.z = zPos;
        this.scene.add(obs.group);
        obs.chunk = chunk;
        this.activeObstacles.push(obs);
        chunk.obstacles.push(obs);

        // Place coins in open safe lanes
        const freeLaneIdx = (blockedLaneIdx + 1) % 3;
        this.spawnCoinLine(this.lanes[freeLaneIdx], zPos - 5, 4);
      }
    } else {
      // Free straight section: Coin trail + possible PowerUp or Gem
      const coinLane = this.lanes[Math.floor(Math.random() * 3)];
      this.spawnCoinLine(coinLane, zPos - 6, 5);

      // Chance for Power-up or Mystery Chest or Rare Gem
      const bonusRoll = Math.random();
      if (bonusRoll < 0.20) {
        const pTypes = ['magnet', 'shield', 'glider', 'multiplier', 'slowmo'];
        const pType = pTypes[Math.floor(Math.random() * pTypes.length)];
        const powerup = this.collectibleFactory.createPowerUp(pType, coinLane, 1.2, zPos + 4);
        this.scene.add(powerup.mesh);
        this.activeCollectibles.push(powerup);
        chunk.collectibles.push(powerup);
      } else if (bonusRoll < 0.32) {
        const gem = this.collectibleFactory.createGem(coinLane, 1.1, zPos + 4);
        this.scene.add(gem.mesh);
        this.activeCollectibles.push(gem);
        chunk.collectibles.push(gem);
      } else if (bonusRoll < 0.42) {
        const chest = this.collectibleFactory.createMysteryChest(coinLane, 0.5, zPos + 4);
        this.scene.add(chest.mesh);
        this.activeCollectibles.push(chest);
        chunk.collectibles.push(chest);
      }
    }
  }

  spawnCoinLine(laneX, startZ, count = 4, y = 0.9) {
    for (let i = 0; i < count; i++) {
      const coin = this.collectibleFactory.createCoin(laneX, y, startZ + i * 2.2);
      this.scene.add(coin.mesh);
      this.activeCollectibles.push(coin);
      if (this.chunks.length) {
        this.chunks[this.chunks.length - 1].collectibles.push(coin);
      }
    }
  }

  spawnCoinArc(laneX, centerZ) {
    const heights = [0.8, 1.5, 1.9, 1.5, 0.8];
    const offsets = [3.2, 1.6, 0, -1.6, -3.2]; // In direction of travel towards -Z
    for (let i = 0; i < 5; i++) {
      const coin = this.collectibleFactory.createCoin(laneX, heights[i], centerZ + offsets[i]);
      this.scene.add(coin.mesh);
      this.activeCollectibles.push(coin);
      if (this.chunks.length) {
        this.chunks[this.chunks.length - 1].collectibles.push(coin);
      }
    }
  }

  update(playerZ, distance, delta, time) {
    this.distance = distance;

    // Check biome update
    const newBiome = getBiomeForDistance(distance);
    if (newBiome.id !== this.currentBiome.id) {
      this.currentBiome = newBiome;
      this.particles.setBiomeTheme(newBiome);
      if (this.onBiomeChange) {
        this.onBiomeChange(newBiome);
      }
    }

    // Recycle chunks that the player has passed
    while (this.chunks.length > 0 && this.chunks[0].zEnd > playerZ + 20) {
      const oldChunk = this.chunks.shift();

      // Remove obstacles in old chunk
      oldChunk.obstacles.forEach(obs => {
        this.scene.remove(obs.group);
        const idx = this.activeObstacles.indexOf(obs);
        if (idx !== -1) this.activeObstacles.splice(idx, 1);
      });

      // Remove collectibles in old chunk
      oldChunk.collectibles.forEach(col => {
        this.scene.remove(col.mesh);
        const idx = this.activeCollectibles.indexOf(col);
        if (idx !== -1) this.activeCollectibles.splice(idx, 1);
      });

      this.scene.remove(oldChunk.group);
      this.spawnNextChunk();
    }

    // Update active obstacles (swinging blades, pulsing fire)
    for (let i = 0; i < this.activeObstacles.length; i++) {
      const obs = this.activeObstacles[i];
      if (obs.update) {
        obs.update(delta, time);
      }
    }

    // Update active collectibles (spinning coins, gems, floating power-ups)
    for (let i = 0; i < this.activeCollectibles.length; i++) {
      const col = this.activeCollectibles[i];
      if (col.update && !col.collected) {
        col.update(delta, time);
      }
    }
  }

  getUpcomingTurn(playerZ, lookAhead = 15) {
    for (const chunk of this.chunks) {
      if (chunk.type === 'TURN_LEFT' || chunk.type === 'TURN_RIGHT') {
        const dist = chunk.group.position.z - playerZ;
        if (Math.abs(dist) < lookAhead) {
          return {
            type: chunk.type,
            z: chunk.group.position.z,
            dist
          };
        }
      }
    }
    return null;
  }
}
