import { homeSections } from './sections/home';
import { pageSections1 } from './sections/pages1';
import { pageSections2 } from './sections/pages2';
import { menuSections } from './sections/menu';

/**
 * Editable content schema for the public website.
 * Each section lists its fields and the ORIGINAL values from the site,
 * so an untouched section renders exactly as before.
 */

export type FieldType = 'text' | 'textarea' | 'image' | 'link' | 'toggle';

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  hint?: string;
  /** Group heading in the editor */
  group?: string;
}

export interface ListField {
  key: string;
  label: string;
  itemLabel: string;
  /** Field used as each item's title in the list */
  titleKey: string;
  fields: Field[];
  min?: number;
  max?: number;
}

export type ListItem = Record<string, string>;
export type SectionValues = Record<string, string | boolean | ListItem[]>;

export interface SectionSchema {
  id: string;
  name: string;
  /** Where it appears, for the editor header */
  where: string;
  /** Route to open for a live look */
  previewPath: string;
  fields: Field[];
  lists?: ListField[];
  defaults: SectionValues;
}

const baseSections: SectionSchema[] = [
  {
    id: 'announcement',
    name: 'Announcement Bar',
    where: 'Top of every page',
    previewPath: '/',
    fields: [
      { key: 'enabled', label: 'Show announcement bar', type: 'toggle', group: 'Visibility' },
      { key: 'text', label: 'Message', type: 'text', group: 'Content' },
      { key: 'linkText', label: 'Link label', type: 'text', group: 'Link', hint: 'Leave empty to hide the link.' },
      { key: 'linkUrl', label: 'Link goes to', type: 'link', group: 'Link' },
    ],
    defaults: {
      enabled: true,
      text: 'GOOD FOOD. BIG CRAVINGS. WELCOME TO BB11.',
      linkText: 'VIEW MENU',
      linkUrl: '/menu',
    },
  },
  {
    id: 'header',
    name: 'Header & Navigation',
    where: 'Top of every page',
    previewPath: '/',
    fields: [
      { key: 'logo', label: 'Logo', type: 'image', group: 'Logo', hint: 'Transparent PNG works best.' },
      { key: 'logoAlt', label: 'Logo description', type: 'text', group: 'Logo', hint: 'Read aloud by screen readers.' },
      { key: 'nav1Label', label: 'Left button 1', type: 'text', group: 'Left buttons' },
      { key: 'nav1Url', label: 'Goes to', type: 'link', group: 'Left buttons' },
      { key: 'nav2Label', label: 'Left button 2', type: 'text', group: 'Left buttons' },
      { key: 'nav2Url', label: 'Goes to', type: 'link', group: 'Left buttons' },
      { key: 'nav3Label', label: 'Right button 1', type: 'text', group: 'Right buttons' },
      { key: 'nav3Url', label: 'Goes to', type: 'link', group: 'Right buttons' },
      { key: 'nav4Label', label: 'Right button 2', type: 'text', group: 'Right buttons' },
      { key: 'nav4Url', label: 'Goes to', type: 'link', group: 'Right buttons' },
    ],
    defaults: {
      logo: '/fhm/fhm-logo.svg',
      logoAlt: 'BB11 Artisanal Kitchen',
      nav1Label: 'MENU',
      nav1Url: '/menu',
      nav2Label: 'OFFERS',
      nav2Url: '/offers',
      nav3Label: 'ABOUT US',
      nav3Url: '/about',
      nav4Label: 'CONTACT',
      nav4Url: '/contact',
    },
  },
  {
    id: 'home.hero',
    name: 'Hero',
    where: 'Home page · first section',
    previewPath: '/',
    fields: [
      { key: 'badge', label: 'Badge', type: 'text', group: 'Heading' },
      { key: 'headline', label: 'Headline', type: 'text', group: 'Heading' },
      { key: 'headlineAccent', label: 'Highlighted line', type: 'text', group: 'Heading', hint: 'Shown in red under the headline.' },
      { key: 'subtitle', label: 'Paragraph', type: 'textarea', group: 'Heading' },
      { key: 'primaryLabel', label: 'Main button', type: 'text', group: 'Buttons' },
      { key: 'primaryUrl', label: 'Main button goes to', type: 'link', group: 'Buttons' },
      { key: 'secondaryLabel', label: 'Second button', type: 'text', group: 'Buttons' },
      { key: 'secondaryUrl', label: 'Second button goes to', type: 'link', group: 'Buttons' },
    ],
    lists: [
      {
        key: 'plates',
        label: 'Burger slider',
        itemLabel: 'Burger',
        titleKey: 'name',
        min: 1,
        max: 8,
        fields: [
          { key: 'image', label: 'Image', type: 'image', hint: 'Transparent PNG of the burger.' },
          { key: 'name', label: 'Name', type: 'text' },
          { key: 'link', label: 'Clicking it goes to', type: 'link' },
        ],
      },
    ],
    defaults: {
      badge: '★ SIGNATURE SELECTION ★',
      headline: 'CRAFT SMASH BURGERS.',
      headlineAccent: '& CHARCOAL GRILLS.',
      subtitle:
        'Big flavour. Serious cravings. Smashed hot on the griddle and built with unmatched precision. Find your next favourite.',
      primaryLabel: 'Order Burger Now',
      primaryUrl: '/order',
      secondaryLabel: 'Explore Menu',
      secondaryUrl: '/menu',
      plates: [
        { id: 'dish-1', name: 'BB11 Classic Double Smash', image: '/fhm/hero-1.svg', link: '/menu?category=beef-burgers' },
        { id: 'dish-2', name: 'Fiery Buttermilk Crispy Chicken', image: '/fhm/hero-2.svg', link: '/menu?category=chicken-burgers' },
        { id: 'dish-3', name: 'The Royal Wagyu Bacon Melt', image: '/fhm/hero-3.svg', link: '/menu?category=signature-burgers' },
        { id: 'dish-4', name: 'Truffle Raclette Mushroom Stack', image: '/fhm/hero-4.svg', link: '/menu?category=signature-burgers' },
        { id: 'dish-5', name: 'Smoky BBQ Onion Crunch Smash', image: '/fhm/hero-5.svg', link: '/menu?category=beef-burgers' },
      ],
    },
  },
];

export const sectionSchemas: SectionSchema[] = [...baseSections, ...homeSections, ...pageSections1, ...pageSections2, ...menuSections];

export const getSchema = (id: string) => sectionSchemas.find((s) => s.id === id);
