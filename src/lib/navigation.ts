// import { NavigationMenuItem, StaticPage } from '@prisma/client';

export interface NavItem {
  id: string;
  label: string;
  url: string;
  isSystem?: boolean;
  order: number;
  type: 'PRIMARY' | 'FOOTER';
  parentId?: string | null;
  pageId?: string | null;
  children?: NavItem[];
}

export const SYSTEM_NAV_ITEMS: NavItem[] = [
  { id: 'sys-home', label: 'Home', url: '/', order: -10, isSystem: true, type: 'PRIMARY' },
  { id: 'sys-current', label: 'Current', url: '/issue/current', order: -9, isSystem: true, type: 'PRIMARY' },
  { id: 'sys-archives', label: 'Archives', url: '/issue/archive', order: -8, isSystem: true, type: 'PRIMARY' },
  { id: 'sys-announcements', label: 'Announcements', url: '/announcements', order: -7, isSystem: true, type: 'PRIMARY' },
  { id: 'sys-search', label: 'Search', url: '/search', order: -6, isSystem: true, type: 'PRIMARY' },
  // { id: 'sys-about', label: 'About', url: '/about', order: -5, isSystem: true, type: 'PRIMARY' },
];

export type NavigationInput = {
  id: string;
  label: string;
  url?: string | null;
  pageId?: string | null;
  page?: { path: string } | null;
  type?: string;
  parentId?: string | null;
  order?: number | null;
};

export function getMergedNavigation(dbItems: NavigationInput[], includeSystemItems: boolean = true): NavItem[] {
  // Transform DB items to our NavItem interface
  const customItems: NavItem[] = (dbItems || []).map(item => ({
    id: item.id,
    label: item.label,
    url: item.page ? `/${item.page.path}` : (item.url || '/'),
    order: item.order || 0,
    type: (item.type || 'PRIMARY') as 'PRIMARY' | 'FOOTER',
    parentId: item.parentId || null,
    pageId: item.pageId || null,
    isSystem: false
  }));

  const allItems = [...(includeSystemItems ? SYSTEM_NAV_ITEMS : []), ...customItems];
  
  // Build hierarchy
  const itemMap = new Map<string, NavItem>();
  allItems.forEach(item => itemMap.set(item.id, { ...item, children: [] }));

  const rootItems: NavItem[] = [];
  itemMap.forEach(item => {
    if (item.parentId && itemMap.has(item.parentId)) {
      itemMap.get(item.parentId)!.children!.push(item);
    } else {
      rootItems.push(item);
    }
  });

  // Sort each level by order
  const sortRecursive = (list: NavItem[]) => {
    list.sort((a, b) => a.order - b.order);
    list.forEach(item => {
      if (item.children && item.children.length > 0) {
        sortRecursive(item.children);
      }
    });
  };

  sortRecursive(rootItems);
  return rootItems;
}
