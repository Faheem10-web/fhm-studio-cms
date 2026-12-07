import { MenuCategory } from '../types/menu';

export const categories: MenuCategory[] = [
  {
    id: 'all',
    name: 'All Items',
    slug: 'all',
    image: '/fhm/hero/float-1.svg',
    description: 'The entire craft BB11 kitchen collection'
  },
  {
    id: 'beef-burgers',
    name: 'Beef Burgers',
    slug: 'beef-burgers',
    image: '/fhm/products/product-03.svg',
    description: '100% Certified Angus smash patties with melted cheddar'
  },
  {
    id: 'chicken-burgers',
    name: 'Chicken Burgers',
    slug: 'chicken-burgers',
    image: '/fhm/products/product-05.svg',
    description: '24-hour buttermilk brined, golden fried crispy chicken'
  },
  {
    id: 'signature-burgers',
    name: 'Signature Burgers',
    slug: 'signature-burgers',
    image: '/fhm/products/product-09.svg',
    description: 'Multi-layer gourmet creations with house truffle and brisket'
  },
  {
    id: 'combos',
    name: 'Combos & Feasts',
    slug: 'combos',
    image: '/fhm/packages/package-solo.svg',
    description: 'Complete burger meals with loaded fries and craft shakes'
  },
  {
    id: 'sides',
    name: 'Hand-Cut Sides',
    slug: 'sides',
    image: '/fhm/addons/addon-cloud.svg',
    description: 'Truffle parmesan fries, animal-style fries & onion rings'
  },
  {
    id: 'drinks',
    name: 'Drinks & Shakes',
    slug: 'drinks',
    image: '/fhm/services/service-video.svg',
    description: 'Hand-spun custard shakes, cool refreshers & craft iced teas'
  },
  {
    id: 'desserts',
    name: 'Desserts',
    slug: 'desserts',
    image: '/fhm/hero/float-2.svg',
    description: 'Warm churro bites with dulce de leche & molten brioche'
  }
];
