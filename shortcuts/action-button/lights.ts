import { httpPostAction, menuCase } from './helpers';
import type { LightRoom, LightTheme, ShortcutAction } from './types';
import { CONFIG } from './config';

interface LightScript {
  name: string;
  scriptId: string;
}

/** One theme per row; the same action vocabulary is accepted by the all-lights and per-room APIs. */
const LIGHT_THEMES: readonly LightTheme[] = [
  { name: 'Off', action: 'all_off' },
  { name: 'Warm White', action: 'all_bright' },
  { name: 'Max Brightness', action: 'set_brightness', brightness: 100 },
  { name: 'Dim', action: 'set_brightness', brightness: 30 },
  { name: 'Very Dim', action: 'set_brightness', brightness: 1 },
  { name: 'Blue', action: 'all_blue' },
  { name: 'Red', action: 'all_red' },
  { name: 'Random', action: 'all_random' },
] as const;

/** Home Assistant scripts that only make sense for the whole house. */
const LIGHT_SCRIPTS: readonly LightScript[] = [
  { name: 'Govee Lights Off', scriptId: 'govee_lights_off' },
  { name: 'Movie Mode', scriptId: 'movie_mode' },
] as const;

export const ALL_LIGHTS = 'All Lights';

/** Hue rooms as homie reports them (GET ROOMS_API_URL). */
export async function fetchLightRooms(): Promise<LightRoom[]> {
  const response = await fetch(CONFIG.ROOMS_API_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch rooms: HTTP ${response.status}`);
  }
  const rooms: Array<{ id: string; name: string }> = await response.json();
  return rooms.map((r) => ({ id: String(r.id), name: r.name }));
}

function themeBody(theme: LightTheme, groupId?: string): Record<string, string | number> {
  const body: Record<string, string | number> = { action: theme.action };
  if (theme.brightness !== undefined) {
    body.brightness = theme.brightness;
  }
  if (groupId !== undefined) {
    body.groupId = groupId;
  }
  return body;
}

function openMenu(prompt: string, items: string[], groupingId: string): ShortcutAction {
  return {
    WFWorkflowActionIdentifier: 'is.workflow.actions.choosefrommenu',
    WFWorkflowActionParameters: {
      WFMenuPrompt: prompt,
      WFControlFlowMode: 0,
      WFMenuItems: items,
      GroupingIdentifier: groupingId,
    },
  };
}

function closeMenu(groupingId: string): ShortcutAction {
  return {
    WFWorkflowActionIdentifier: 'is.workflow.actions.choosefrommenu',
    WFWorkflowActionParameters: {
      GroupingIdentifier: groupingId,
      WFControlFlowMode: 2,
    },
  };
}

/** Lights → All Lights → theme. Hits every Home Assistant light, plus the house-wide scripts. */
function allLightsMenu(roomsGroupingId: string): ShortcutAction[] {
  const groupingId = `${CONFIG.LIGHTS_SUBMENU_ID}-all`;
  const items = [...LIGHT_THEMES.map((t) => t.name), ...LIGHT_SCRIPTS.map((s) => s.name)];
  return [
    menuCase(ALL_LIGHTS, roomsGroupingId),
    openMenu(ALL_LIGHTS, items, groupingId),
    ...LIGHT_THEMES.flatMap((theme) => [
      menuCase(theme.name, groupingId),
      httpPostAction(CONFIG.LIGHTS_API_URL, themeBody(theme)),
    ]),
    ...LIGHT_SCRIPTS.flatMap((script) => [
      menuCase(script.name, groupingId),
      httpPostAction(process.env.HOME_ASSISTANT_API_URL!, { script: script.scriptId }),
    ]),
    closeMenu(groupingId),
  ];
}

/** Lights → <room> → theme. Hits the Hue room group through homie's rooms API. */
function roomMenu(room: LightRoom, roomsGroupingId: string): ShortcutAction[] {
  const groupingId = `${CONFIG.LIGHTS_SUBMENU_ID}-room-${room.id}`;
  return [
    menuCase(room.name, roomsGroupingId),
    openMenu(
      room.name,
      LIGHT_THEMES.map((t) => t.name),
      groupingId
    ),
    ...LIGHT_THEMES.flatMap((theme) => [
      menuCase(theme.name, groupingId),
      httpPostAction(CONFIG.ROOMS_API_URL, themeBody(theme, room.id)),
    ]),
    closeMenu(groupingId),
  ];
}

export function lightsSubmenu(
  mainGroupingId: string,
  lightsGroupingId: string,
  rooms: readonly LightRoom[]
): ShortcutAction[] {
  return [
    menuCase('Lights', mainGroupingId),
    openMenu('Lights', [ALL_LIGHTS, ...rooms.map((r) => r.name)], lightsGroupingId),
    ...allLightsMenu(lightsGroupingId),
    ...rooms.flatMap((room) => roomMenu(room, lightsGroupingId)),
    closeMenu(lightsGroupingId),
  ];
}
