/**
 * DailyRewardsUI: 7-Day streak login calendar with claiming celebrations.
 */

import { Storage } from '../core/Storage.js';
import { SoundSynth } from '../audio/SoundSynth.js';

export const DAILY_REWARDS_DATA = [
  { day: 1, reward: 150, type: 'coins', icon: '🪙' },
  { day: 2, reward: 300, type: 'coins', icon: '🪙' },
  { day: 3, reward: 3, type: 'gems', icon: '💎' },
  { day: 4, reward: 500, type: 'coins', icon: '🪙' },
  { day: 5, reward: 750, type: 'coins', icon: '🪙' },
  { day: 6, reward: 6, type: 'gems', icon: '💎' },
  { day: 7, reward: '1500 + 10 Gems', type: 'jackpot', icon: '🎁' }
];

export class DailyRewardsUI {
  constructor(game) {
    this.game = game;
    this.modal = document.getElementById('daily-rewards-modal');
    this.bindEvents();
  }

  bindEvents() {
    const closeBtn = document.getElementById('close-daily-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        SoundSynth.playClick();
        this.close();
      });
    }
  }

  isClaimAvailable() {
    const state = Storage.get('dailyRewards') || { streak: 0, lastClaimTimestamp: 0 };
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    return (now - state.lastClaimTimestamp) >= oneDayMs;
  }

  open() {
    this.render();
    this.modal.classList.remove('hidden');
  }

  close() {
    this.modal.classList.add('hidden');
  }

  render() {
    const container = document.getElementById('daily-rewards-grid');
    if (!container) return;

    const state = Storage.get('dailyRewards') || { streak: 0, lastClaimTimestamp: 0 };
    const canClaim = this.isClaimAvailable();
    const currentDayIndex = state.streak % 7;

    let html = '';
    DAILY_REWARDS_DATA.forEach((item, idx) => {
      const isClaimed = idx < currentDayIndex || (!canClaim && idx === currentDayIndex && state.lastClaimTimestamp > 0);
      const isToday = idx === currentDayIndex && canClaim;

      html += `
        <div class="daily-card ${isClaimed ? 'claimed' : ''} ${isToday ? 'ready' : ''}">
          <div class="daily-day">Day ${item.day}</div>
          <div class="daily-icon">${item.icon}</div>
          <div class="daily-reward">${item.type === 'jackpot' ? item.reward : (item.type === 'gems' ? '💎 ' : '🪙 ') + item.reward}</div>
          <div class="daily-status">
            ${isClaimed ? '✓ Claimed' : isToday ? 'Ready!' : 'Locked'}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    const claimBtn = document.getElementById('claim-daily-btn');
    if (claimBtn) {
      if (canClaim) {
        claimBtn.disabled = false;
        claimBtn.textContent = 'Claim Reward!';
        claimBtn.onclick = () => this.claimReward(currentDayIndex);
      } else {
        claimBtn.disabled = true;
        claimBtn.textContent = 'Come Back Tomorrow';
      }
    }
  }

  claimReward(dayIndex) {
    const rewardItem = DAILY_REWARDS_DATA[dayIndex];
    if (!rewardItem) return;

    if (rewardItem.type === 'coins') {
      Storage.addCoins(rewardItem.reward);
    } else if (rewardItem.type === 'gems') {
      Storage.addGems(rewardItem.reward);
    } else if (rewardItem.type === 'jackpot') {
      Storage.addCoins(1500);
      Storage.addGems(10);
    }

    const state = Storage.get('dailyRewards') || { streak: 0, lastClaimTimestamp: 0 };
    state.streak = (state.streak || 0) + 1;
    state.lastClaimTimestamp = Date.now();
    Storage.set('dailyRewards', state);

    SoundSynth.playFanfare();

    if (window.confetti) {
      window.confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    }

    if (this.game.ui) {
      this.game.ui.updateHomeStats();
      this.game.ui.showToast(`Claimed Day ${rewardItem.day} Reward!`, '#10b981');
    }

    this.render();
  }
}
