export const APP_TABS = ['dishes', 'plan', 'data'] as const;

export type AppTab = (typeof APP_TABS)[number];

export function tabId(tab: AppTab): string {
  return `tab-${tab}`;
}

export function panelId(tab: AppTab): string {
  return `panel-${tab}`;
}
