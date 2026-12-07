export interface NavLink {
  name: string;
  href: string;
}

export const navLinks: NavLink[] = [
  { name: 'Home', href: '/' },
  { name: 'Menu', href: '/menu' },
  { name: 'Our Story', href: '/about' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Offers', href: '/offers' },
  { name: 'Contact', href: '/contact' },
];
