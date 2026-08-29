/**
 * Biomes: Configuration data for the 5 distinct game environments
 * Emerald Jungle, Lost Temple, Crystal Cave, Lava Ruins, and Sky Bridge.
 */

export const BIOMES = {
  jungle: {
    id: 'jungle',
    name: 'Emerald Jungle',
    description: 'Lush ancient canopy with sunlit ruins and clear sky.',
    icon: '🌿',
    floorColor: 0xd1c7b7, // Bright warm stone path for high visibility
    floorSideColor: 0x223829, // Dark mossy stone curbs
    accentColor: 0xf59e0b, // Golden Aztec trims
    wallColor: 0x334e38, // Jungle temple pillars
    fogColor: 0x60a5fa, // Bright open sky horizon
    skyColor: 0x38bdf8, // Vibrant azure blue sky
    ambientLightColor: 0xffffff, // Crisp clean ambient light
    ambientIntensity: 0.95,
    dirLightColor: 0xfffbeb, // Bright warm sunlight
    dirLightIntensity: 1.8,
    particleColor: 0x4ade80,
    particleType: 'pollen',
    trackTextureType: 'mossy_stone',
    torchColor: 0xf97316,
    distanceUnlock: 0
  },
  temple: {
    id: 'temple',
    name: 'Lost Temple',
    description: 'Golden sandstone corridors with glowing runes and burning torches.',
    icon: '🏛️',
    floorColor: 0xfcd34d, // Rich golden sandstone tiles
    floorSideColor: 0x451a03, // Dark bronze borders
    accentColor: 0xf59e0b, // Glowing gold
    wallColor: 0x78350f, // Warm terracotta stone
    fogColor: 0xb45309, // Amber horizon
    skyColor: 0xf97316, // Vibrant amber sunset
    ambientLightColor: 0xffedd5,
    ambientIntensity: 0.95,
    dirLightColor: 0xffedd5,
    dirLightIntensity: 1.9,
    particleColor: 0xfbbf24,
    particleType: 'sparks',
    trackTextureType: 'carved_gold_stone',
    torchColor: 0xff4500,
    distanceUnlock: 500
  },
  cave: {
    id: 'cave',
    name: 'Crystal Cave',
    description: 'Subterranean caverns with glowing bioluminescent crystals.',
    icon: '💎',
    floorColor: 0x475569, // Slate stone path for crisp visibility
    floorSideColor: 0x0f172a, // Deep midnight borders
    accentColor: 0x38bdf8, // Neon cyan crystal glow
    wallColor: 0x1e293b, // Dark granite walls
    fogColor: 0x0f172a, // Cavern depth
    skyColor: 0x0284c7, // Glowing crystal ceiling
    ambientLightColor: 0xa5b4fc,
    ambientIntensity: 0.85,
    dirLightColor: 0x38bdf8,
    dirLightIntensity: 1.6,
    particleColor: 0xc084fc,
    particleType: 'crystal_dust',
    trackTextureType: 'obsidian_crystal',
    torchColor: 0x00f0ff,
    distanceUnlock: 1000
  },
  lava: {
    id: 'lava',
    name: 'Lava Ruins',
    description: 'Obsidian bridges across boiling magma chasms and fire geysers.',
    icon: '🌋',
    floorColor: 0x57534e, // High-contrast basalt floor
    floorSideColor: 0x1c1917, // Black obsidian rims
    accentColor: 0xef4444, // Glowing lava cracks
    wallColor: 0x292524, // Volcanic pillars
    fogColor: 0x7f1d1d, // Crimson ember haze
    skyColor: 0x991b1b, // Fiery volcanic sky
    ambientLightColor: 0xfca5a5,
    ambientIntensity: 0.9,
    dirLightColor: 0xf97316,
    dirLightIntensity: 1.9,
    particleColor: 0xf97316,
    particleType: 'embers',
    trackTextureType: 'cracked_magma',
    torchColor: 0xff2200,
    distanceUnlock: 1500
  },
  sky: {
    id: 'sky',
    name: 'Sky Bridge',
    description: 'Ancient suspended bridges high above the clouds at sunrise.',
    icon: '☁️',
    floorColor: 0xa16207, // Warm cedar wood planks
    floorSideColor: 0x451a03, // Dark timber railings
    accentColor: 0xfef08a, // Golden suspension cords
    wallColor: 0x64748b, // Floating stone pillars
    fogColor: 0x93c5fd, // Light morning cloud horizon
    skyColor: 0x38bdf8, // Bright azure sky
    ambientLightColor: 0xffffff,
    ambientIntensity: 1.1,
    dirLightColor: 0xffedd5,
    dirLightIntensity: 2.0,
    particleColor: 0xffffff,
    particleType: 'clouds',
    trackTextureType: 'wood_planks',
    torchColor: 0x60a5fa,
    distanceUnlock: 2000
  }
};

export const BIOME_ORDER = ['jungle', 'temple', 'cave', 'lava', 'sky'];

export function getBiomeForDistance(distance) {
  for (let i = BIOME_ORDER.length - 1; i >= 0; i--) {
    const biome = BIOMES[BIOME_ORDER[i]];
    if (distance >= biome.distanceUnlock) {
      return biome;
    }
  }
  return BIOMES.jungle;
}
