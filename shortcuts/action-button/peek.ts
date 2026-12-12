import { menuCase } from './helpers';
import type { ShortcutAction } from './types';

interface ScreenSharingTarget {
  name: string;
  /** peek deep link. `host` matches a saved computer's name, Bonjour name, or address. */
  url: string;
}

/**
 * "Screen Sharing" opens the peek app straight into a computer via its URL
 * scheme. The Mac mini is matched by its Bonjour name ("john’s Mac Mini", curly
 * apostrophe as macOS advertises it); the Windows PC has no Bonjour, so it is
 * matched by the address it was saved with (an unknown address opens peek's
 * add-computer form pre-filled, so the link still helps).
 */
export const PEEK_MAC_MINI_URL = 'peek://connect?host=john%E2%80%99s%20Mac%20Mini';
export const PEEK_PC_URL = 'peek://connect?host=DESKTOP-HOB0610.local';

const SCREEN_SHARING_TARGETS: readonly ScreenSharingTarget[] = [
  { name: 'Mac Mini', url: PEEK_MAC_MINI_URL },
  { name: 'PC', url: PEEK_PC_URL },
] as const;

function openUrlActions(url: string): ShortcutAction[] {
  return [
    {
      WFWorkflowActionIdentifier: 'is.workflow.actions.url',
      WFWorkflowActionParameters: { WFURLActionURL: url },
    },
    {
      WFWorkflowActionIdentifier: 'is.workflow.actions.openurl',
      WFWorkflowActionParameters: {},
    },
  ];
}

export function screenSharingSubmenu(mainGroupingId: string, groupingId: string): ShortcutAction[] {
  return [
    menuCase('Screen Sharing', mainGroupingId),
    {
      WFWorkflowActionIdentifier: 'is.workflow.actions.choosefrommenu',
      WFWorkflowActionParameters: {
        WFMenuPrompt: 'Screen Sharing',
        WFControlFlowMode: 0,
        WFMenuItems: SCREEN_SHARING_TARGETS.map((t) => t.name),
        GroupingIdentifier: groupingId,
      },
    },
    ...SCREEN_SHARING_TARGETS.flatMap((t) => [
      menuCase(t.name, groupingId),
      ...openUrlActions(t.url),
    ]),
    {
      WFWorkflowActionIdentifier: 'is.workflow.actions.choosefrommenu',
      WFWorkflowActionParameters: { GroupingIdentifier: groupingId, WFControlFlowMode: 2 },
    },
  ];
}
