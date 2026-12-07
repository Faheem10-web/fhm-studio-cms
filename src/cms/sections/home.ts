import type { SectionSchema } from '../schema';
import { faqs } from '../../data/faqs';
import { testimonials } from '../../data/testimonials';
import { text, area, image, heading, button, withIds } from './helpers';

export const homeSections: SectionSchema[] = [
  {
    id: 'home.featured',
    name: 'Featured Burgers',
    where: 'Home page · section 2',
    previewPath: '/',
    fields: [...heading(), ...button('button', 'Button')],
    defaults: {
      badge: 'Signature Selection',
      title: 'MEET THE HEAVY HITTERS.',
      subtitle:
        'Big flavour. Serious cravings. Smashed hot on the griddle and built with unmatched precision. Find your next favourite.',
      buttonLabel: 'View Full Menu',
      buttonUrl: '/menu',
    },
  },
  {
    id: 'home.signature',
    name: 'Signature Burgers',
    where: 'Home page · section 3',
    previewPath: '/',
    fields: [
      ...heading(),
      text('cardTag', 'Card label', 'Cards', 'Small label on each signature card.'),
      text('cardButton', 'Card button', 'Cards'),
    ],
    defaults: {
      badge: 'Craft Masterpieces',
      title: 'THE BB11 SIGNATURE SERIES.',
      subtitle:
        'Three chef-driven signature concepts layered with artisanal ingredients, slow-cooked short rib, and rich truffle glazes.',
      cardTag: 'Signature Concept',
      cardButton: 'Customize & Order',
    },
  },
  {
    id: 'home.brandStory',
    name: 'Brand Story',
    where: 'Home page · section 4',
    previewPath: '/',
    fields: [
      text('eyebrow', 'Small label', 'Heading'),
      text('headline', 'Headline', 'Heading'),
      text('headlineAccent', 'Highlighted line', 'Heading', 'Shown in burgundy under the headline.'),
      area('paragraph', 'Paragraph', 'Heading'),
      image('image1', 'Photo 1', 'Photos'),
      text('image1Alt', 'Photo 1 description', 'Photos'),
      image('image2', 'Photo 2', 'Photos'),
      text('image2Alt', 'Photo 2 description', 'Photos'),
      text('stat1Value', 'Badge 1 big text', 'Photo badges'),
      text('stat1Label', 'Badge 1 small text', 'Photo badges'),
      text('stat2Value', 'Badge 2 big text', 'Photo badges'),
      text('stat2Label', 'Badge 2 small text', 'Photo badges'),
      ...button('button1', 'First button'),
      ...button('button2', 'Second button'),
    ],
    lists: [
      {
        key: 'pillars',
        label: 'Promise cards',
        itemLabel: 'Card',
        titleKey: 'title',
        min: 1,
        max: 8,
        fields: [text('title', 'Title'), area('desc', 'Text')],
      },
    ],
    defaults: {
      eyebrow: 'Why BB11',
      headline: 'BUILT FOR BIG CRAVINGS.',
      headlineAccent: 'ENGINEERED FOR TASTE.',
      paragraph:
        'BB11 was born out of an obsessive mission: to elevate the everyday burger into an unforgettable sensory moment. We rejected mass-produced patties and soggy buns to obsess over crust-to-meat ratios, bun structural integrity, and sauce balance.',
      image1: '/fhm/story/story-1.svg',
      image1Alt: 'BB11 Chef Grilling Smash Patty',
      image2: '/fhm/story/story-2.svg',
      image2Alt: 'Fresh Brioche Buns',
      stat1Value: 'ZERO',
      stat1Label: 'Compromise on Taste',
      stat2Value: 'DAILY',
      stat2Label: 'Fresh Batch Grind',
      button1Label: 'Read Our Story',
      button1Url: '/about',
      button2Label: 'View Kitchen Gallery',
      button2Url: '/gallery',
      pillars: withIds(
        [
          {
            title: 'Precision Smash Method',
            desc: 'Each patty is pressed onto screaming-hot chrome plates within seconds, locking in rich juices while forging a caramelized lace crust.',
          },
          {
            title: '100% Angus Distinction',
            desc: 'No fillers, no preservatives. Strictly grain-fed Certified Angus Beef seasoned solely with coarse sea salt and cracked peppercorns.',
          },
          {
            title: 'Artisan Butter Brioche',
            desc: 'Bespoke brioche buns baked fresh every morning, toasted on the griddle with European clarified butter for structural perfection.',
          },
          {
            title: 'Signature House Glazes',
            desc: 'From 12-hour simmered bourbon BBQ to wild black truffle aioli, every sauce is crafted in small batches in our kitchen.',
          },
        ],
        'pillar',
      ),
    },
  },
  {
    id: 'home.stampClub',
    name: 'Stamp Club Card',
    where: 'Home page · section 5',
    previewPath: '/',
    fields: [
      text('badge', 'Badge', 'Heading'),
      text('headline', 'Headline', 'Heading'),
      text('headlineAccent', 'Highlighted line', 'Heading', 'Shown in yellow italics.'),
      area('paragraph', 'Paragraph', 'Heading'),
      ...button('button', 'Button'),
      text('cardEyebrow', 'Card small label', 'Loyalty card'),
      text('cardFooter', 'Card back note', 'Loyalty card'),
    ],
    lists: [
      {
        key: 'rules',
        label: 'Rules',
        itemLabel: 'Rule',
        titleKey: 'text',
        min: 1,
        max: 6,
        fields: [text('text', 'Rule')],
      },
    ],
    defaults: {
      badge: 'BB11 CLUB',
      headline: 'Six stamps,',
      headlineAccent: 'free burger',
      paragraph: 'Collect a stamp every visit. No app, no complicated points — just paper, grease, and free food.',
      buttonLabel: 'Join BB11 Club Today',
      buttonUrl: '/menu',
      cardEyebrow: 'WELCOME TO THE',
      cardFooter: '★ REDEEMABLE FOR ANY CRAFT BURGER AT BB11 KANNUR ★',
      rules: withIds(
        [
          { text: 'Spend ₹249+, earn a stamp.' },
          { text: 'Reach 6 stamps to unlock.' },
          { text: 'Free burger — any signature craft burger.' },
          { text: 'Valid at BB11 Kannur & Kerala.' },
        ],
        'rule',
      ),
    },
  },
  {
    id: 'home.testimonials',
    name: 'Testimonials',
    where: 'Home page · section 6',
    previewPath: '/',
    fields: heading(),
    lists: [
      {
        key: 'reviews',
        label: 'Reviews',
        itemLabel: 'Review',
        titleKey: 'name',
        min: 1,
        max: 12,
        fields: [
          text('name', 'Name'),
          text('location', 'Location'),
          text('rating', 'Stars (1–5)'),
          area('comment', 'Review'),
          text('favoriteItem', 'Favourite item'),
          text('date', 'Date'),
        ],
      },
    ],
    defaults: {
      badge: 'Verified Foodies',
      title: 'WHAT CRAVERS ARE SAYING.',
      subtitle: 'Real reviews from burger enthusiasts who crave the crunch, juiciness, and signature BB11 flavours.',
      reviews: withIds(testimonials.map(({ name, location, rating, comment, favoriteItem, date }) => ({ name, location, rating, comment, favoriteItem, date })), 'review'),
    },
  },
  {
    id: 'home.faq',
    name: 'FAQ',
    where: 'Home page · section 7',
    previewPath: '/',
    fields: heading(),
    lists: [
      {
        key: 'faqs',
        label: 'Questions',
        itemLabel: 'Question',
        titleKey: 'question',
        min: 1,
        max: 20,
        fields: [text('question', 'Question'), area('answer', 'Answer'), text('category', 'Category')],
      },
    ],
    defaults: {
      badge: 'Frequently Asked',
      title: 'GOT QUESTIONS? WE’VE GOT ANSWERS.',
      subtitle:
        'Everything you need to know about our beef sourcing, fresh smash technique, pickup options, and catering.',
      faqs: withIds(faqs.map(({ question, answer, category }) => ({ question, answer, category })), 'faq'),
    },
  },
  {
    id: 'home.finalCta',
    name: 'Final CTA',
    where: 'Home page · last section',
    previewPath: '/',
    fields: [
      text('eyebrow', 'Small label', 'Heading'),
      text('headline', 'Headline', 'Heading'),
      text('headlineAccent', 'Highlighted line', 'Heading'),
      area('paragraph', 'Paragraph', 'Heading'),
      ...button('primary', 'Main button'),
      ...button('secondary', 'Second button'),
    ],
    defaults: {
      eyebrow: 'Your Next Bite Awaits',
      headline: 'CRAVING SOMETHING SERIOUS?',
      headlineAccent: 'MAKE IT BB11.',
      paragraph:
        'Explore the menu and find your next favourite bite. Smashed Angus patties, crispy buttermilk fried chicken, loaded fries, and thick custards made to satisfy.',
      primaryLabel: 'Explore Menu',
      primaryUrl: '/menu',
      secondaryLabel: 'Order Now',
      secondaryUrl: '/order',
    },
  },
];

