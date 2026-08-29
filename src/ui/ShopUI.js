/**
 * ShopUI: Store modal for Character skins, Companion pets, and Power-up upgrades.
 */

import { Storage } from '../core/Storage.js';
import { CHARACTER_SKINS } from '../entities/Player.js';
import { PET_DATA } from '../entities/Pet.js';
import { POWER_UP_CONFIG } from '../systems/PowerUpManager.js';
import { SoundSynth } from '../audio/SoundSynth.js';

export class ShopUI {
  constructor(game) {
    this.game = game;
    this.activeTab = 'characters'; // 'characters', 'pets', 'upgrades'
    this.modal = document.getElementById('shop-modal');
    this.bindEvents();
  }

  bindEvents() {
    document.querySelectorAll('.shop-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        SoundSynth.playClick();
        const tab = btn.dataset.tab;
        this.switchTab(tab);
      });
    });

    const closeBtn = document.getElementById('close-shop-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        SoundSynth.playClick();
        this.close();
      });
    }
  }

  open(initialTab = 'characters') {
    this.switchTab(initialTab);
    this.modal.classList.remove('hidden');
    this.updateCurrencyHeaders();
  }

  close() {
    this.modal.classList.add('hidden');
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('.shop-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    const container = document.getElementById('shop-content');
    if (!container) return;

    if (tab === 'characters') {
      this.renderCharacters(container);
    } else if (tab === 'pets') {
      this.renderPets(container);
    } else if (tab === 'upgrades') {
      this.renderUpgrades(container);
    }
  }

  updateCurrencyHeaders() {
    const coinEl = document.getElementById('shop-coins-display');
    const gemEl = document.getElementById('shop-gems-display');
    if (coinEl) coinEl.textContent = Storage.get('coins');
    if (gemEl) gemEl.textContent = Storage.get('gems');
  }

  renderCharacters(container) {
    const unlocked = Storage.get('unlockedCharacters') || ['explorer_leo'];
    const current = Storage.get('selectedCharacter');

    let html = '<div class="shop-grid">';
    for (const [id, skin] of Object.entries(CHARACTER_SKINS)) {
      const isUnlocked = unlocked.includes(id);
      const isEquipped = current === id;

      html += `
        <div class="shop-card ${isEquipped ? 'equipped' : ''}">
          <div class="shop-card-icon">${skin.icon}</div>
          <div class="shop-card-title">${skin.name}</div>
          <div class="shop-card-desc">${skin.title}</div>
          <div class="shop-card-footer">
            ${isEquipped ? `
              <button class="btn btn-equipped" disabled>Equipped</button>
            ` : isUnlocked ? `
              <button class="btn btn-equip" data-action="equip_char" data-id="${id}">Equip</button>
            ` : `
              <button class="btn btn-buy" data-action="buy_char" data-id="${id}" data-type="${skin.priceType}" data-price="${skin.price}">
                ${skin.priceType === 'gems' ? '💎' : '🪙'} ${skin.price}
              </button>
            `}
          </div>
        </div>
      `;
    }
    html += '</div>';
    container.innerHTML = html;

    this.bindActionButtons(container);
  }

  renderPets(container) {
    const unlocked = Storage.get('unlockedPets') || ['spirit_fox'];
    const current = Storage.get('selectedPet');

    let html = '<div class="shop-grid">';
    for (const [id, pet] of Object.entries(PET_DATA)) {
      const isUnlocked = unlocked.includes(id);
      const isEquipped = current === id;

      html += `
        <div class="shop-card ${isEquipped ? 'equipped' : ''}">
          <div class="shop-card-icon">${pet.icon}</div>
          <div class="shop-card-title">${pet.name}</div>
          <div class="shop-card-perk">✨ ${pet.perk}</div>
          <div class="shop-card-footer">
            ${isEquipped ? `
              <button class="btn btn-equipped" disabled>Equipped</button>
            ` : isUnlocked ? `
              <button class="btn btn-equip" data-action="equip_pet" data-id="${id}">Equip</button>
            ` : `
              <button class="btn btn-buy" data-action="buy_pet" data-id="${id}" data-type="${pet.priceType}" data-price="${pet.price}">
                ${pet.priceType === 'gems' ? '💎' : '🪙'} ${pet.price}
              </button>
            `}
          </div>
        </div>
      `;
    }
    html += '</div>';
    container.innerHTML = html;

    this.bindActionButtons(container);
  }

  renderUpgrades(container) {
    const levels = Storage.get('powerUpLevels') || {};

    let html = '<div class="shop-upgrades-list">';
    for (const [id, power] of Object.entries(POWER_UP_CONFIG)) {
      const currentLvl = levels[id] || 1;
      const isMax = currentLvl >= 5;
      const nextCost = !isMax ? power.upgradeCost[currentLvl] : 0;

      let pips = '';
      for (let i = 1; i <= 5; i++) {
        pips += `<span class="lvl-pip ${i <= currentLvl ? 'filled' : ''}"></span>`;
      }

      html += `
        <div class="upgrade-row">
          <div class="upgrade-icon">${power.icon}</div>
          <div class="upgrade-info">
            <div class="upgrade-name">${power.name}</div>
            <div class="upgrade-pips">${pips} (Level ${currentLvl}/5)</div>
          </div>
          <div class="upgrade-action">
            ${isMax ? `
              <button class="btn btn-max" disabled>MAX</button>
            ` : `
              <button class="btn btn-upgrade" data-action="upgrade_power" data-id="${id}" data-cost="${nextCost}">
                🪙 ${nextCost}
              </button>
            `}
          </div>
        </div>
      `;
    }
    html += '</div>';
    container.innerHTML = html;

    this.bindActionButtons(container);
  }

  bindActionButtons(container) {
    container.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const id = btn.dataset.id;

        if (action === 'equip_char') {
          Storage.set('selectedCharacter', id);
          this.game.player.changeSkin(id);
          SoundSynth.playClick();
          this.switchTab('characters');
          if (this.game.ui) this.game.ui.updateHomeCharacterPreview();
        } else if (action === 'buy_char') {
          const price = parseInt(btn.dataset.price, 10);
          const type = btn.dataset.type;
          let success = false;
          if (type === 'gems') {
            success = Storage.spendGems(price);
          } else {
            success = Storage.spendCoins(price);
          }

          if (success) {
            const unlocked = Storage.get('unlockedCharacters');
            unlocked.push(id);
            Storage.set('unlockedCharacters', unlocked);
            Storage.set('selectedCharacter', id);
            this.game.player.changeSkin(id);
            SoundSynth.playFanfare();
            this.updateCurrencyHeaders();
            this.switchTab('characters');
            if (this.game.ui) this.game.ui.updateHomeCharacterPreview();
          } else {
            if (this.game.ui) this.game.ui.showToast('Not enough currency!', '#ef4444');
          }
        } else if (action === 'equip_pet') {
          Storage.set('selectedPet', id);
          this.game.pet.buildPet(id);
          SoundSynth.playClick();
          this.switchTab('pets');
        } else if (action === 'buy_pet') {
          const price = parseInt(btn.dataset.price, 10);
          const type = btn.dataset.type;
          let success = false;
          if (type === 'gems') {
            success = Storage.spendGems(price);
          } else {
            success = Storage.spendCoins(price);
          }

          if (success) {
            const unlocked = Storage.get('unlockedPets');
            unlocked.push(id);
            Storage.set('unlockedPets', unlocked);
            Storage.set('selectedPet', id);
            this.game.pet.buildPet(id);
            SoundSynth.playFanfare();
            this.updateCurrencyHeaders();
            this.switchTab('pets');
          } else {
            if (this.game.ui) this.game.ui.showToast('Not enough currency!', '#ef4444');
          }
        } else if (action === 'upgrade_power') {
          const cost = parseInt(btn.dataset.cost, 10);
          if (Storage.spendCoins(cost)) {
            const levels = Storage.get('powerUpLevels') || {};
            levels[id] = (levels[id] || 1) + 1;
            Storage.set('powerUpLevels', levels);
            SoundSynth.playFanfare();
            this.updateCurrencyHeaders();
            this.switchTab('upgrades');
          } else {
            if (this.game.ui) this.game.ui.showToast('Not enough coins!', '#ef4444');
          }
        }
      });
    });
  }
}
