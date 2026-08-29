/**
 * Storage Manager for Relic Odyssey: Jungle Guardian
 * Handles persistent state via localStorage with robust fallbacks and defaults.
 */

const STORAGE_KEY = 'relic_odyssey_save_v1';

const DEFAULT_STATE = {
  coins: 250, // Starting bonus
  gems: 10,
  highScore: 0,
  bestDistance: 0,
  totalRuns: 0,
  totalCoinsCollected: 0,
  selectedCharacter: 'explorer_leo',
  selectedPet: 'spirit_fox',
  unlockedCharacters: ['explorer_leo'],
  unlockedPets: ['spirit_fox'],
  powerUpLevels: {
    magnet: 1,
    shield: 1,
    glider: 1,
    multiplier: 1,
    slowmo: 1
  },
  dailyRewards: {
    streak: 0,
    lastClaimTimestamp: 0
  },
  missions: [
    { id: 'm1', type: 'collect_coins', target: 150, progress: 0, reward: 200, rewardType: 'coins', title: 'Collect 150 Coins', completed: false, claimed: false },
    { id: 'm2', type: 'distance', target: 500, progress: 0, reward: 300, rewardType: 'coins', title: 'Reach 500m Distance', completed: false, claimed: false },
    { id: 'm3', type: 'slide_under', target: 5, progress: 0, reward: 3, rewardType: 'gems', title: 'Slide Under 5 Obstacles', completed: false, claimed: false }
  ],
  settings: {
    musicVolume: 0.7,
    sfxVolume: 0.8,
    graphicsQuality: 'high', // 'low', 'medium', 'high'
    haptics: true,
    tiltControls: false
  },
  leaderboard: [
    { name: 'Kael Shadowalker', score: 124500, distance: 4820, avatar: '🥷' },
    { name: 'Sun Priestess Xochitl', score: 98200, distance: 3950, avatar: '👑' },
    { name: 'Dr. Leo Vance', score: 76400, distance: 3100, avatar: '🤠' },
    { name: 'T-Rex Rider', score: 54100, distance: 2340, avatar: '🦖' },
    { name: 'Ancient Nomad', score: 32900, distance: 1600, avatar: '🗿' }
  ]
};

class StorageManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const serialized = localStorage.getItem(STORAGE_KEY);
      if (!serialized) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(serialized);
      // Deep merge with defaults so newly introduced schema keys don't break
      return {
        ...DEFAULT_STATE,
        ...parsed,
        powerUpLevels: { ...DEFAULT_STATE.powerUpLevels, ...(parsed.powerUpLevels || {}) },
        dailyRewards: { ...DEFAULT_STATE.dailyRewards, ...(parsed.dailyRewards || {}) },
        settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
        unlockedCharacters: parsed.unlockedCharacters || DEFAULT_STATE.unlockedCharacters,
        unlockedPets: parsed.unlockedPets || DEFAULT_STATE.unlockedPets,
        missions: parsed.missions && parsed.missions.length ? parsed.missions : DEFAULT_STATE.missions,
        leaderboard: parsed.leaderboard && parsed.leaderboard.length ? parsed.leaderboard : DEFAULT_STATE.leaderboard
      };
    } catch (e) {
      console.warn('LocalStorage load failed, using in-memory state', e);
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }

  get(key) {
    return this.data[key];
  }

  set(key, value) {
    this.data[key] = value;
    this.save();
  }

  addCoins(amount) {
    this.data.coins = Math.max(0, (this.data.coins || 0) + amount);
    this.data.totalCoinsCollected = (this.data.totalCoinsCollected || 0) + Math.max(0, amount);
    this.save();
    return this.data.coins;
  }

  addGems(amount) {
    this.data.gems = Math.max(0, (this.data.gems || 0) + amount);
    this.save();
    return this.data.gems;
  }

  spendCoins(amount) {
    if (this.data.coins >= amount) {
      this.data.coins -= amount;
      this.save();
      return true;
    }
    return false;
  }

  spendGems(amount) {
    if (this.data.gems >= amount) {
      this.data.gems -= amount;
      this.save();
      return true;
    }
    return false;
  }

  recordRun(score, distance, coinsEarned) {
    this.data.totalRuns = (this.data.totalRuns || 0) + 1;
    let isNewHigh = false;
    if (score > (this.data.highScore || 0)) {
      this.data.highScore = score;
      isNewHigh = true;
    }
    if (distance > (this.data.bestDistance || 0)) {
      this.data.bestDistance = distance;
    }

    // Check if player enters top leaderboard
    const playerEntry = {
      name: 'You (' + this.getCharacterName(this.data.selectedCharacter) + ')',
      score: score,
      distance: distance,
      avatar: this.getCharacterAvatar(this.data.selectedCharacter),
      isPlayer: true
    };

    // Filter out old player entry
    this.data.leaderboard = this.data.leaderboard.filter(e => !e.isPlayer);
    this.data.leaderboard.push(playerEntry);
    this.data.leaderboard.sort((a, b) => b.score - a.score);
    this.data.leaderboard = this.data.leaderboard.slice(0, 10);

    this.save();
    return { isNewHigh, highScore: this.data.highScore };
  }

  getCharacterName(id) {
    const map = {
      explorer_leo: 'Leo Explorer',
      maya_priestess: 'Maya Priestess',
      shadow_ninja: 'Shadow Ninja',
      golden_sentinel: 'Golden Sentinel',
      cyber_relic: 'Cyber Explorer'
    };
    return map[id] || 'Adventurer';
  }

  getCharacterAvatar(id) {
    const map = {
      explorer_leo: '🤠',
      maya_priestess: '👑',
      shadow_ninja: '🥷',
      golden_sentinel: '🗿',
      cyber_relic: '⚡'
    };
    return map[id] || '🏃';
  }

  resetAll() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_STATE));
    this.save();
  }
}

export const Storage = new StorageManager();
