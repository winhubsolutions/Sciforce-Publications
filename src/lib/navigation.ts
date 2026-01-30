export interface NavItem {
  id: string;
  label: string;
  url: string;
  isSystem?: boolean;
  order: number;
  type: 'PRIMARY' | 'FOOTER';
  parentId?: string | null;
  children?: NavItem[];
}

export const SYSTEM_NAV_ITEMS: NavItem[] = [
  { id: 'sys-current', label: 'Current', url: '/', order: -10, isSystem: true, type: 'PRIMARY' },
  { id: 'sys-archives', label: 'Archives', url: '/issue/archive', order: -9, isSystem: true, type: 'PRIMARY' },
  { id: 'sys-announcements', label: 'Announcements', url: '/announcements', order: -8, isSystem: true, type: 'PRIMARY' },
  { id: 'sys-search', label: 'Search', url: '/search', order: -7, isSystem: true, type: 'PRIMARY' },
  { id: 'sys-about', label: 'About', url: '/about', order: -6, isSystem: true, type: 'PRIMARY' },
];

export function getMergedNavigation(dbItems: any[]): NavItem[] {
  // Transform DB items to our NavItem interface
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const customItems: NavItem[] = (dbItems || []).map((item: any) => ({
    id: item.id,
    label: item.label,
    url: item.page ? `/${item.page.path}` : (item.url || '/'),
    order: item.order || 0,
    type: (item.type || 'PRIMARY') as 'PRIMARY' | 'FOOTER',
    parentId: item.parentId || null,
    isSystem: false
  }));

  const allItems = [...SYSTEM_NAV_ITEMS, ...customItems];
  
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
