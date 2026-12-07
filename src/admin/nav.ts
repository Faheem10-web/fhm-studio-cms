import {
  LayoutGrid,
  FileText,
  UtensilsCrossed,
  Tag,
  Images,
  BookOpen,
  MapPin,
  CircleHelp,
  MessageSquareQuote,
  PanelsTopLeft,
  Search,
  Users,
  History,
  type LucideIcon,
} from 'lucide-react';

export type TileColor =
  | 'burgundy'
  | 'wine'
  | 'amber'
  | 'orange'
  | 'green'
  | 'teal'
  | 'cocoa'
  | 'graphite'
  | 'rose';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  tile: TileColor;
  /** Short description for command search and placeholders */
  hint: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', path: '/admin', icon: LayoutGrid, tile: 'burgundy', hint: 'Website status and content at a glance' },
      { id: 'pages', label: 'Pages', path: '/admin/pages', icon: FileText, tile: 'wine', hint: 'Every public page and its sections' },
    ],
  },
  {
    label: 'Content',
    items: [
      { id: 'menu', label: 'Menu', path: '/admin/menu', icon: UtensilsCrossed, tile: 'orange', hint: 'Burgers, sides, drinks and categories' },
      { id: 'offers', label: 'Offers', path: '/admin/offers', icon: Tag, tile: 'amber', hint: 'Campaign cards, badges and CTAs' },
      { id: 'media', label: 'Media', path: '/admin/media', icon: Images, tile: 'teal', hint: 'Every image used on the website' },
      { id: 'story', label: 'Story', path: '/admin/story', icon: BookOpen, tile: 'cocoa', hint: 'About page text, pillars and imagery' },
      { id: 'contact', label: 'Contact', path: '/admin/contact', icon: MapPin, tile: 'green', hint: 'Address, phone, hours and socials' },
      { id: 'faqs', label: 'FAQs', path: '/admin/faqs', icon: CircleHelp, tile: 'graphite', hint: 'Questions and answers by category' },
      { id: 'testimonials', label: 'Reviews', path: '/admin/testimonials', icon: MessageSquareQuote, tile: 'rose', hint: 'Guest reviews shown on the site' },
      { id: 'layout', label: 'Layout', path: '/admin/layout', icon: PanelsTopLeft, tile: 'wine', hint: 'Announcement bar, navigation and footer' },
    ],
  },
  {
    label: 'Growth',
    items: [
      { id: 'seo', label: 'SEO', path: '/admin/seo', icon: Search, tile: 'green', hint: 'Titles, descriptions, sitemap and redirects' },
    ],
  },
  {
    label: 'Settings',
    items: [
      { id: 'users', label: 'Users', path: '/admin/users', icon: Users, tile: 'teal', hint: 'Admin accounts and permissions' },
      { id: 'activity', label: 'Activity', path: '/admin/activity', icon: History, tile: 'cocoa', hint: 'Revisions and change history' },
    ],
  },
];

export const allNavItems: NavItem[] = navGroups.flatMap((g) => g.items);

export const findNavItem = (pathname: string): NavItem | undefined => {
  const clean = pathname.replace(/\/+$/, '') || '/admin';
  return (
    allNavItems.find((i) => i.path === clean) ??
    allNavItems
      .filter((i) => i.path !== '/admin' && clean.startsWith(i.path + '/'))
      .sort((a, b) => b.path.length - a.path.length)[0]
  );
};
