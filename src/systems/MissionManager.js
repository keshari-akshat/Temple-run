/**
 * MissionManager: Generates, tracks, and awards dynamic gameplay missions.
 */

import { Storage } from '../core/Storage.js';
import { SoundSynth } from '../audio/SoundSynth.js';

export class MissionManager {
  constructor(game) {
    this.game = game;
    this.missions = Storage.get('missions') || [];
  }

  getMissions() {
    return this.missions;
  }

  recordEvent(eventType, amount = 1) {
    let updated = false;

    for (const mission of this.missions) {
      if (mission.completed) continue;

      if (mission.type === eventType) {
        mission.progress += amount;
        if (mission.progress >= mission.target) {
          mission.progress = mission.target;
          mission.completed = true;
          if (this.game.ui) {
            this.game.ui.showToast(`Mission Complete: ${mission.title}!`, '#10b981');
          }
        }
        updated = true;
      }
    }

    if (updated) {
      Storage.set('missions', this.missions);
    }
  }

  claimMission(missionId) {
    const mission = this.missions.find(m => m.id === missionId);
    if (!mission || !mission.completed || mission.claimed) return false;

    mission.claimed = true;
    if (mission.rewardType === 'gems') {
      Storage.addGems(mission.reward);
    } else {
      Storage.addCoins(mission.reward);
    }

    SoundSynth.playFanfare();

    // Replace with a new challenging mission
    this.replaceMission(missionId);
    Storage.set('missions', this.missions);
    return true;
  }

  replaceMission(oldId) {
    const pool = [
      { type: 'collect_coins', target: 250, reward: 350, rewardType: 'coins', title: 'Collect 250 Coins' },
      { type: 'distance', target: 1200, reward: 500, rewardType: 'coins', title: 'Sprint 1200m in one run' },
      { type: 'slide_under', target: 8, reward: 4, rewardType: 'gems', title: 'Slide Under 8 Obstacles' },
      { type: 'jump_over', target: 10, reward: 300, rewardType: 'coins', title: 'Leap Over 10 Gaps & Logs' },
      { type: 'collect_powerup', target: 4, reward: 400, rewardType: 'coins', title: 'Grab 4 Power-Up Orbs' },
      { type: 'collect_gems', target: 3, reward: 5, rewardType: 'gems', title: 'Find 3 Rare Ruby Gems' }
    ];

    const randomPick = pool[Math.floor(Math.random() * pool.length)];
    const newMission = {
      id: 'm_' + Date.now() + '_' + Math.floor(Math.random() * 100),
      ...randomPick,
      progress: 0,
      completed: false,
      claimed: false
    };

    const idx = this.missions.findIndex(m => m.id === oldId);
    if (idx !== -1) {
      this.missions[idx] = newMission;
    }
  }
}
