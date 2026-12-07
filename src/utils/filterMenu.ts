import { MenuItem } from '../types/menu';

export type SortOption = 'default' | 'price-asc' | 'price-desc' | 'name-asc';

export function filterMenuItems(
  items: MenuItem[],
  category: string,
  searchQuery: string = '',
  sort: SortOption = 'default'
): MenuItem[] {
  let filtered = [...items];

  // Category filter
  if (category && category !== 'all') {
    filtered = filtered.filter((item) => item.category === category);
  }

  // Search query filter (name and description)
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    filtered = filtered.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }

  // Sort
  switch (sort) {
    case 'price-asc':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'name-asc':
      filtered.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'default':
    default:
      // Keep natural featured order
      break;
  }

  return filtered;
}
