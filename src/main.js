/**
 * Main Application Bootstrap: Relic Odyssey: Jungle Guardian
 */

import { Game } from './core/Game.js';
import { UIManager } from './ui/UIManager.js';
import { SoundSynth } from './audio/SoundSynth.js';

window.addEventListener('DOMContentLoaded', () => {
  // Initialize Core Game & UI
  const game = new Game();
  const ui = new UIManager(game);
  game.setUI(ui);

  // Resume Web Audio on first user gesture anywhere on screen
  const unlockAudio = () => {
    SoundSynth.resume();
    window.removeEventListener('click', unlockAudio);
    window.removeEventListener('touchstart', unlockAudio);
  };
  window.addEventListener('click', unlockAudio, { passive: true });
  window.addEventListener('touchstart', unlockAudio, { passive: true });

  console.log('🏛️ Relic Odyssey: Jungle Guardian initialized successfully!');
});
