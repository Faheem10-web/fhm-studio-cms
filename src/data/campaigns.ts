import { Campaign } from '../types/menu';

export const campaigns: Campaign[] = [
  {
    id: 'campaign-heavy-craving',
    title: 'BIG CRAVINGS. BIGGER BITES.',
    subtitle: 'THE BB11 EXPERIENCE',
    description: 'Explore the BB11 menu and discover your next favourite. Smashed fresh to order on searing chrome plates, paired with golden rosemary truffle fries.',
    image: '/fhm/campaigns/campaign-banner.svg',
    ctaText: 'EXPLORE THE MENU',
    ctaLink: '/menu',
    badge: 'Craft Distinction',
    isActive: true,
  },
  {
    id: 'campaign-lunch-bundle',
    title: 'THE MIDDAY SMASH COMBO',
    subtitle: 'DEMO CAMPAIGN CONCEPT',
    description: 'Any Single Smashed Burger + Seasoned Skin-On Fries + Cold Soda or Iced Tea. Designed for fast midday fuel without sacrificing craft quality.',
    image: '/fhm/packages/package-solo.svg',
    ctaText: 'ORDER COMBO',
    ctaLink: '/menu?category=combos',
    badge: 'Sample Promo',
    isActive: true,
  },
  {
    id: 'campaign-weekend-duo',
    title: 'DUO FEAST WEEKEND BOX',
    subtitle: 'SAMPLE CURATED MENU',
    description: 'Two double smash burgers, one large loaded animal fry, and two artisanal shakes. Ideal for sharing when the craving strikes.',
    image: '/fhm/packages/package-duo.svg',
    ctaText: 'VIEW DETAILS',
    ctaLink: '/menu?category=combos',
    badge: 'Featured Feast',
    isActive: true,
  },
];
