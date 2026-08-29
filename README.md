<div align="center">

# 🏛️ 3D TEMPLE RUN : RELIC ODYSSEY
### *A Next-Generation 3D Ancient Jungle Endless Runner*

[![Live Demo](https://img.shields.io/badge/🎮_Live_Game-Play_Now-f59e0b?style=for-the-badge&logo=cloudflare&logoColor=white)](https://3d-temple-run.pages.dev)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-Deployed-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://3d-temple-run.pages.dev)
[![Three.js](https://img.shields.io/badge/Three.js-r162-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![WebGL](https://img.shields.io/badge/WebGL-2.0-990000?style=for-the-badge&logo=webgl&logoColor=white)](https://get.webgl.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<br />

**[🎮 PLAY LIVE DEMO](https://3d-temple-run.pages.dev)** • **[✨ Features](#-key-features)** • **[🗺️ Biomes](#-5-dynamic-3d-biomes)** • **[🕹️ Controls](#-controls)** • **[🚀 Deployment](#-deployment-guide)**

---

</div>

## 📖 Overview

**3D Temple Run: Relic Odyssey** is a premium, high-speed 3D endless runner web and mobile game inspired by ancient Mayan and Aztec folklore. Escape through mysterious temple ruins, lush overgrown jungles, crystalline caverns, and bubbling magma chasms while being pursued by the mythical **Jungle Guardian**.

Built completely with **Three.js (WebGL)** and a custom **Procedural Web Audio Synthesizer**, requiring **zero build steps** and **zero external MP3 dependencies**!

---

## 🌟 Key Features

- 🌿 **5 Dynamic Biomes**: Seamlessly transitions into a brand-new environment every **500 meters** (sky, lighting, music, fog, and particle systems shift in real-time!).
- 🏃 **Rigged 3D Adventurer**: Smooth jumping, sliding, lane changes, and body animations.
- 👹 **Mythical Jungle Guardian**: Pursues the runner along the flank with dynamic footstep sounds and roar effects.
- 🪙 **100% Smooth Collectible Engine**: Snappy, magnetic coin & ruby gem pickup physics with joyful sound chimes and sparkles.
- 🗿 **Authentic Mayan Obstacles**: Carved stone Totem Obelisks with glowing ruby eyes, Golden Sun God Temple Gates to slide under, Mossy Redwood Logs to leap over, and Fire Gargoyle Altars.
- 🎵 **Procedural Web Audio Engine**: Dynamic background tribal percussion, basslines, and melodic synths generated entirely in real-time via the Web Audio API.
- 🛍️ **Shop & Customization**: Unlock 5 character skins (*Leo Explorer, Maya Sun-Priestess, Shadow Ninja, Golden Sentinel, Cyber Explorer*) and 3 companion pets (*Spirit Fox, Baby Phoenix, Golden Golem Pup*).
- 🎁 **Retention Systems**: 7-day daily login reward calendar, dynamic quest tracker, and local high-score tournaments.

---

## 🗺️ 5 Dynamic 3D Biomes

| Distance | Biome | Description | Atmosphere |
| :--- | :--- | :--- | :--- |
| **0m – 500m** | 🌿 **Emerald Jungle** | Ancient sunlit canopy, giant tropical trees & palms | Azure sky, pollen mist, warm sunlight |
| **500m – 1000m** | 🏛️ **Lost Temple** | Golden sandstone corridors & burning wall braziers | Amber sunset, sparks, golden runes |
| **1000m – 1500m** | 💎 **Crystal Cave** | Subterranean caverns with glowing crystals | Neon cyan ceiling, violet crystal dust |
| **1500m – 2000m** | 🌋 **Lava Ruins** | Obsidian bridges over boiling magma chasms | Fiery red sky, rising embers, smoke |
| **2000m+** | ☁️ **Sky Bridge** | Suspended wooden plank bridges in the clouds | Sunrise horizon, morning cloud mist |

---

## 🕹️ Controls

### 📱 Mobile / Touch Gestures
| Gesture | Action |
| :--- | :--- |
| **Swipe Left / Right** | Switch between the 3 running lanes |
| **Swipe Up** | Jump over fallen logs, boulders, and floor spikes |
| **Swipe Down** | Slide under high Golden Sun Gates & archways |

### 💻 Keyboard (Desktop)
| Key | Action |
| :--- | :--- |
| `A` / `D` or `←` / `→` | Steer Left / Right |
| `W` / `↑` / `Space` | Jump |
| `S` / `↓` | Slide |
| `P` / `Escape` | Pause / Resume Game |

---

## 🧲 Power-Ups & Special Perks

- 🧲 **Relic Magnet**: Pulls all nearby gold coins directly to the runner.
- 🛡️ **Sun Aegis Shield**: Absorbs one fatal collision without crashing.
- 🦅 **Sky Glider Flight**: Takes off into the air, flying safely above ground obstacles into coin rings.
- ⏳ **Chrono Shift (Slow-Mo)**: Dilates time, giving precision control through tricky obstacles.
- ⚡ **2X Multiplier**: Doubles score streak points and coin earnings.

---

## 🏗️ Project Structure

```
├── index.html                  # Master HTML container with WebGL canvas & HUD
├── _headers                    # Cloudflare security & caching rules
├── _redirects                  # SPA route redirects
├── src/
│   ├── main.js                 # Application bootstrap & entry
│   ├── style.css               # Aztec Gold glassmorphic UI stylesheet
│   ├── audio/
│   │   ├── MusicEngine.js      # Procedural real-time Web Audio background music
│   │   └── SoundSynth.js       # Procedural sound effects synthesizer
│   ├── core/
│   │   ├── CameraController.js # Dynamic 3rd-person chase camera with FOV scaling
│   │   ├── Game.js             # Core game loop, state machine & 3D collision engine
│   │   ├── InputManager.js     # Touch swipe, keyboard & tilt input handling
│   │   └── Storage.js          # LocalStorage persistence for currencies & unlocks
│   ├── entities/
│   │   ├── Glider.js           # Flying glider wings model
│   │   ├── Guardian.js         # Mythical Chaser Guardian monster
│   │   ├── Pet.js              # Companion pets with orbit physics
│   │   └── Player.js           # Rigged adventurer with 5 unlockable skins
│   ├── systems/
│   │   ├── MissionManager.js   # Dynamic quest tracker
│   │   ├── ParticleSystem.js   # GPU particle emitters (pollen, embers, sparks)
│   │   └── PowerUpManager.js   # Power-up state machine & magnet physics
│   ├── ui/
│   │   ├── DailyRewardsUI.js   # 7-day login reward streak modal
│   │   ├── LeaderboardUI.js    # High-score tournament leaderboards
│   │   ├── ShopUI.js           # In-game skin & pet store
│   │   └── UIManager.js        # HUD overlays, toasts, and screen transitions
│   └── world/
│       ├── Biomes.js           # Configuration for the 5 environments
│       ├── ChunkBuilder.js     # 3D procedural track chunks, trees & ruins
│       ├── CollectibleFactory.js # 3D Coins, gems, chests, and power-up orbs
│       ├── ObstacleFactory.js  # 3D Totem Obelisks, Sun Gates, and Redwood Logs
│       └── WorldManager.js     # Infinite streaming & chunk recycling
```

---

## 🚀 Deployment Guide

### 1. Cloudflare Pages (Recommended - 100% Free Forever)
This project is pre-configured with zero build dependencies (`type="importmap"` with Three.js CDN):

```bash
# Deploy with Wrangler CLI:
npx wrangler pages deploy . --project-name=3d-temple-run
```
Or simply drag and drop the folder into the **[Cloudflare Dashboard](https://dash.cloudflare.com/)** under **Workers & Pages** -> **Upload assets**.

### 2. Local Development
To run the game locally:
```bash
# Start a simple HTTP server:
python3 -m http.server 3000

# Open in your browser:
# http://localhost:3000
```

---

## 📜 License
This project is open-source under the **MIT License**.

<div align="center">
  <sub>Built with ❤️ for 3D Game Enthusiasts worldwide.</sub>
</div>
