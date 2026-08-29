/**
 * InputManager: Cross-platform input coordinator
 * Supports touch gestures (swipes, taps), keyboard shortcuts, tilt, and virtual D-pad.
 */

import { Storage } from './Storage.js';

export class InputManager {
  constructor(game) {
    this.game = game;
    this.listeners = [];

    // Touch tracking
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.touchStartTime = 0;
    this.minSwipeDistance = 30; // pixels
    this.maxSwipeTime = 500; // ms

    // Tilt tracking
    this.tiltEnabled = false;
    this.tiltGamma = 0;

    // Keys state
    this.keys = {};

    this.bindEvents();
  }

  bindEvents() {
    // Keyboard listeners
    this.onKeyDown = (e) => {
      // Prevent default scrolling for arrows/space
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.repeat) return;
      this.keys[e.code] = true;

      if (!this.game || this.game.state !== 'PLAYING') {
        if (e.code === 'KeyP' || e.code === 'Escape') {
          if (this.game.state === 'PAUSED') this.game.resume();
        }
        return;
      }

      switch (e.code) {
        case 'KeyA':
        case 'ArrowLeft':
          this.game.handleAction('LEFT');
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.game.handleAction('RIGHT');
          break;
        case 'KeyW':
        case 'ArrowUp':
        case 'Space':
          this.game.handleAction('JUMP');
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.game.handleAction('SLIDE');
          break;
        case 'KeyP':
        case 'Escape':
          this.game.pause();
          break;
      }
    };

    this.onKeyUp = (e) => {
      this.keys[e.code] = false;
    };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    // Touch Swipe listeners
    this.onTouchStart = (e) => {
      if (e.touches.length === 1) {
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        this.touchStartTime = Date.now();
      }
    };

    this.onTouchEnd = (e) => {
      if (e.changedTouches.length === 1) {
        const deltaX = e.changedTouches[0].clientX - this.touchStartX;
        const deltaY = e.changedTouches[0].clientY - this.touchStartY;
        const deltaTime = Date.now() - this.touchStartTime;

        if (deltaTime <= this.maxSwipeTime) {
          const absX = Math.abs(deltaX);
          const absY = Math.abs(deltaY);

          if (Math.max(absX, absY) > this.minSwipeDistance) {
            if (absX > absY) {
              // Horizontal swipe
              if (deltaX > 0) {
                this.game.handleAction('RIGHT');
              } else {
                this.game.handleAction('LEFT');
              }
            } else {
              // Vertical swipe
              if (deltaY < 0) {
                this.game.handleAction('JUMP');
              } else {
                this.game.handleAction('SLIDE');
              }
            }
          }
        }
      }
    };

    window.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchend', this.onTouchEnd, { passive: true });

    // Device Tilt listener
    this.onDeviceOrientation = (e) => {
      if (Storage.get('settings')?.tiltControls && e.gamma !== null) {
        this.tiltGamma = e.gamma; // -90 to +90
        if (this.game && this.game.state === 'PLAYING') {
          this.game.handleTilt(this.tiltGamma);
        }
      }
    };
    window.addEventListener('deviceorientation', this.onDeviceOrientation);
  }

  triggerHaptic(type = 'light') {
    if (!Storage.get('settings')?.haptics) return;
    if (navigator.vibrate) {
      try {
        if (type === 'heavy') navigator.vibrate([40, 20, 60]);
        else if (type === 'medium') navigator.vibrate(35);
        else navigator.vibrate(15);
      } catch (e) {
        // Ignore haptics errors if unsupported
      }
    }
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('deviceorientation', this.onDeviceOrientation);
  }
}
