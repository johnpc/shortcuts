import { ScriptName } from './types';

export const CONFIG = {
  // Menu structure order
  MAIN_SCRIPTS: [
    ScriptName.GarageClose,
    ScriptName.GarageOpen,
    ScriptName.LockAllDoors,
    ScriptName.UnlockAllDoors,
  ] as const,

  HEATED_STAIRS_SCRIPTS: [ScriptName.HeatedStairsOn, ScriptName.HeatedStairsOff] as const,

  BOTTOM_SCRIPTS: [ScriptName.GoveeLightsOff, ScriptName.MovieMode] as const,

  // API endpoints (from environment variables)
  get LIGHTS_API_URL() {
    return process.env.LIGHTS_API_URL!;
  },
  get ROOMS_API_URL() {
    return process.env.ROOMS_API_URL!;
  },
  get MUSIC_API_URL() {
    return process.env.MUSIC_API_URL!;
  },
  get TESLA_API_URL() {
    return process.env.TESLA_API_URL!;
  },

  // Grouping IDs
  MAIN_MENU_ID: 'action-button-menu',
  LIGHTS_SUBMENU_ID: 'lights-submenu',
  TESLA_SUBMENU_ID: 'tesla-submenu',
  MUSIC_SUBMENU_ID: 'music-submenu',
  SCREEN_SHARING_SUBMENU_ID: 'screen-sharing-submenu',
} as const;

// Validate required environment variables
const requiredEnvVars = [
  'LIGHTS_API_URL',
  'ROOMS_API_URL',
  'MUSIC_API_URL',
  'TESLA_API_URL',
] as const;
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}
