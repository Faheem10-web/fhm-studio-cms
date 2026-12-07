import {
  House,
  UtensilsCrossed,
  BookOpen,
  Images,
  Tag,
  MapPin,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react';
import type { TileColor } from './nav';

/** One iOS-style icon + colour per public page (shared by Pages and SEO screens) */
export const pageIcons: Record<string, { icon: LucideIcon; tile: TileColor }> = {
  home: { icon: House, tile: 'burgundy' },
  menu: { icon: UtensilsCrossed, tile: 'orange' },
  about: { icon: BookOpen, tile: 'cocoa' },
  gallery: { icon: Images, tile: 'teal' },
  offers: { icon: Tag, tile: 'amber' },
  contact: { icon: MapPin, tile: 'green' },
  order: { icon: ShoppingBag, tile: 'rose' },
};
