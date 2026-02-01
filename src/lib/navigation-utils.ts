import { NavItem, getMergedNavigation, NavigationInput } from "./navigation";

export interface MenuItem {
  label: string;
  url: string;
  children?: MenuItem[];
}

export function getNavigationMenu(journalMenus: NavigationInput[] = [], includeSystemItems: boolean = true): MenuItem[] {
  // Use the robust logic from logic/navigation.ts
  const allItems = getMergedNavigation(journalMenus, includeSystemItems);

  // Filter for PRIMARY and map to simple MenuItem
  return allItems
    .filter(item => item.type === 'PRIMARY')
    .map(mapToMenuItem);
}

export function getFooterMenu(journalMenus: NavigationInput[] = []): MenuItem[] {
  const allItems = getMergedNavigation(journalMenus);

  // Filter for FOOTER and map
  return allItems
    .filter(item => item.type === 'FOOTER')
    .map(mapToMenuItem);
}

function mapToMenuItem(item: NavItem): MenuItem {
  return {
    label: item.label,
    url: item.url,
    children: item.children && item.children.length > 0 
      ? item.children.map(mapToMenuItem) 
      : undefined
  };
}
