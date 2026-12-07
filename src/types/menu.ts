export interface AddonOption {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  badge?: string;
  isSignature?: boolean;
  isFeatured?: boolean;
  spicyLevel?: number; // 0 = none, 1 = medium, 2 = hot
  isVegetarian?: boolean;
  dietary?: string[];
  available: boolean;
  calories?: string;
  availableAddons?: AddonOption[];
}

export interface CartItem {
  cartItemId: string; // unique per combination of item + addons
  item: MenuItem;
  quantity: number;
  selectedAddons: AddonOption[];
  specialInstructions?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  image: string;
  count?: number;
  description?: string;
}

export interface Campaign {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  badge?: string;
  isActive: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  rating: number;
  comment: string;
  favoriteItem: string;
  date: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}
