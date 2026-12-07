import type { SectionSchema } from '../schema';
import { categories } from '../../data/categories';
import { text, area, image, withIds } from './helpers';

const all = categories.find((c) => c.id === 'all')!;

/** Menu categories: tabs on the Menu page, roundels under the Home hero, footer links */
export const menuSections: SectionSchema[] = [
  {
    id: 'menu.categories',
    name: 'Menu Categories',
    where: 'Menu tabs, Home category roundels and footer',
    previewPath: '/menu',
    fields: [
      text('allName', '“All” tab name', 'All items tab'),
      image('allImage', '“All” tab image', 'All items tab'),
      area('allDescription', '“All” tab description', 'All items tab'),
    ],
    lists: [
      {
        key: 'items',
        label: 'Categories',
        itemLabel: 'Category',
        titleKey: 'name',
        min: 1,
        max: 16,
        fields: [
          image('image', 'Image'),
          text('name', 'Name'),
          text('slug', 'Category id', undefined, 'Used in links and to group menu items. Lowercase with hyphens. Change carefully: items use this id.'),
          area('description', 'Description', undefined, 'Shown in the banner when this category is selected.'),
        ],
      },
    ],
    defaults: {
      allName: all.name,
      allImage: all.image,
      allDescription: all.description ?? '',
      items: withIds(
        categories
          .filter((c) => c.id !== 'all')
          .map(({ name, slug, description, image: img }) => ({ name, slug, description: description ?? '', image: img })),
        'category',
      ),
    },
  },
];
