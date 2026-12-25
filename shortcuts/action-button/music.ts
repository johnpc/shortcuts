import { httpPostAction, menuCase } from './helpers';
import type { ShortcutAction } from './types';
import { CONFIG } from './config';

interface MusicPlaylist {
  /** Menu label. */
  name: string;
  /** Exact playlist name as Jellyfin / Music Assistant know it (apostrophes included). */
  playlist: string;
}

interface MusicControl {
  name: string;
  action: string;
}

/** Key playlists; homie starts them shuffled on the living room player. */
const MUSIC_PLAYLISTS: readonly MusicPlaylist[] = [
  { name: 'Christmas Classics', playlist: 'Christmas Classics' },
  { name: 'Halloween', playlist: 'halloween-2024' },
  { name: 'CrowdMix Daily', playlist: 'CrowdMix Daily' },
  { name: 'Chill Hits', playlist: 'Chill Hits' },
  { name: 'Chill Lofi', playlist: 'chill lofi' },
  { name: 'Party Hits', playlist: 'Party Hits' },
  { name: "Emily's Jams", playlist: 'Emily’s jams' },
  { name: 'Country Hits', playlist: 'Country Hits' },
  { name: '90s Hits', playlist: '90s Hits' },
  { name: '00s Hits', playlist: '00s Hits' },
  { name: 'Top USA', playlist: 'Top USA' },
  { name: 'Sheesh Radio', playlist: 'sheesh-radio' },
] as const;

const MUSIC_CONTROLS: readonly MusicControl[] = [
  { name: 'Pause / Resume', action: 'media_play_pause' },
  { name: 'Skip', action: 'media_next_track' },
] as const;

export function musicSubmenu(mainGroupingId: string, groupingId: string): ShortcutAction[] {
  const items = [...MUSIC_PLAYLISTS.map((p) => p.name), ...MUSIC_CONTROLS.map((c) => c.name)];
  return [
    menuCase('Music', mainGroupingId),
    {
      WFWorkflowActionIdentifier: 'is.workflow.actions.choosefrommenu',
      WFWorkflowActionParameters: {
        WFMenuPrompt: 'Music',
        WFControlFlowMode: 0,
        WFMenuItems: items,
        GroupingIdentifier: groupingId,
      },
    },
    ...MUSIC_PLAYLISTS.flatMap((p) => [
      menuCase(p.name, groupingId),
      httpPostAction(`${CONFIG.MUSIC_API_URL}/playlist`, { name: p.playlist }),
    ]),
    ...MUSIC_CONTROLS.flatMap((c) => [
      menuCase(c.name, groupingId),
      httpPostAction(`${CONFIG.MUSIC_API_URL}/control`, { action: c.action }),
    ]),
    {
      WFWorkflowActionIdentifier: 'is.workflow.actions.choosefrommenu',
      WFWorkflowActionParameters: { GroupingIdentifier: groupingId, WFControlFlowMode: 2 },
    },
  ];
}
