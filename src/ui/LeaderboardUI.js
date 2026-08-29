/**
 * LeaderboardUI: Global and local tournament score ranking display.
 */

import { Storage } from '../core/Storage.js';
import { SoundSynth } from '../audio/SoundSynth.js';

export class LeaderboardUI {
  constructor(game) {
    this.game = game;
    this.modal = document.getElementById('leaderboard-modal');
    this.bindEvents();
  }

  bindEvents() {
    const closeBtn = document.getElementById('close-leaderboard-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        SoundSynth.playClick();
        this.close();
      });
    }
  }

  open() {
    this.render();
    this.modal.classList.remove('hidden');
  }

  close() {
    this.modal.classList.add('hidden');
  }

  render() {
    const container = document.getElementById('leaderboard-list');
    if (!container) return;

    const list = Storage.get('leaderboard') || [];
    let html = '';

    list.forEach((entry, idx) => {
      const rank = idx + 1;
      let badge = `#${rank}`;
      if (rank === 1) badge = '🥇 1st';
      else if (rank === 2) badge = '🥈 2nd';
      else if (rank === 3) badge = '🥉 3rd';

      html += `
        <div class="leaderboard-row ${entry.isPlayer ? 'player-row' : ''}">
          <div class="rank-badge rank-${rank}">${badge}</div>
          <div class="player-avatar">${entry.avatar || '🏃'}</div>
          <div class="player-details">
            <div class="player-name">${entry.name}</div>
            <div class="player-dist">🏃 ${entry.distance}m</div>
          </div>
          <div class="player-score">${entry.score.toLocaleString()} pts</div>
        </div>
      `;
    });

    container.innerHTML = html;
  }
}
