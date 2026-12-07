import type { SectionSchema } from '../schema';
import { siteConfig } from '../../data/site';
import { text, area, image, toggle, withIds } from './helpers';

/** Gallery, Contact, shared business details, Menu heading, Order, WhatsApp */
export const pageSections2: SectionSchema[] = [
  /* ───────── Shared business details ───────── */
  {
    id: 'business',
    name: 'Business Details',
    where: 'Used on Contact, Footer, mobile menu and WhatsApp',
    previewPath: '/contact',
    fields: [
      text('phone', 'Phone number', 'Phone', 'Digits with country code, e.g. +91 98460 11011. Also used for calls and WhatsApp.'),
      text('phoneDisplay', 'Phone as shown', 'Phone'),
      text('email', 'Email', 'Email'),
      area('location', 'Address', 'Location'),
      text('hours', 'Opening hours', 'Hours', 'Format like “Daily: 12:00 PM – 02:00 AM” so Google can read it.'),
      text('deliveryHours', 'Delivery hours', 'Hours'),
    ],
    defaults: {
      phone: siteConfig.contact.phone,
      phoneDisplay: siteConfig.contact.phoneDisplay,
      email: siteConfig.contact.email,
      location: siteConfig.contact.location,
      hours: siteConfig.contact.hours,
      deliveryHours: siteConfig.contact.deliveryHours,
    },
  },

  /* ───────── Gallery ───────── */
  {
    id: 'gallery.header',
    name: 'Gallery Header',
    where: 'Gallery page · top',
    previewPath: '/gallery',
    fields: [text('badge', 'Badge'), text('title', 'Heading'), area('subtitle', 'Paragraph')],
    defaults: {
      badge: 'Visual Feast',
      title: 'FOOD IN FOCUS.',
      subtitle:
        'A close-up look at our griddled smash patties, hand-cut golden fries, creamy custard shakes, and artisan sweet endings.',
    },
  },
  {
    id: 'gallery.grid',
    name: 'Gallery Photos',
    where: 'Gallery page · photos and filter buttons',
    previewPath: '/gallery',
    fields: [],
    lists: [
      {
        key: 'items',
        label: 'Photos',
        itemLabel: 'Photo',
        titleKey: 'title',
        min: 1,
        max: 40,
        fields: [
          image('image', 'Photo'),
          text('title', 'Caption', undefined, 'Also used as the photo description for screen readers.'),
          text('category', 'Category', undefined, 'Filter buttons are made from these categories automatically.'),
        ],
      },
    ],
    defaults: {
      items: withIds(
        [
          { image: '/fhm/gallery/gallery-1.svg', title: 'BB11 Double Smash with Melted Cheddar', category: 'Burgers' },
          { image: '/fhm/gallery/gallery-2.svg', title: 'Caramelized Onion & Bacon Smash Layers', category: 'Craft' },
          { image: '/fhm/gallery/gallery-3.svg', title: 'Golden Rosemary & Truffle Fries', category: 'Sides' },
          { image: '/fhm/gallery/gallery-4.svg', title: 'Cinnamon Churros with Dulce de Leche', category: 'Desserts' },
          { image: '/fhm/gallery/gallery-5.svg', title: 'Hand-Spun Salted Caramel Custard Shake', category: 'Shakes' },
          { image: '/fhm/gallery/gallery-6.svg', title: 'Crispy 24-hr Buttermilk Fried Chicken', category: 'Chicken' },
          { image: '/fhm/gallery/gallery-7.svg', title: 'Molten Chocolate Brioche Bun', category: 'Desserts' },
          { image: '/fhm/gallery/gallery-8.svg', title: 'The Big Stack Triple Patty Tower', category: 'Burgers' },
        ],
        'gallery',
      ),
    },
  },

  /* ───────── Contact ───────── */
  {
    id: 'contact.header',
    name: 'Page Header',
    where: 'Contact page · top',
    previewPath: '/contact',
    fields: [text('badge', 'Badge'), text('title', 'Heading'), area('subtitle', 'Paragraph')],
    defaults: {
      badge: 'Get in Touch',
      title: 'TALK TO BB11.',
      subtitle:
        'Have a question about our smash burgers, catering for your next private event, or want to share feedback? Drop us a line below.',
    },
  },
  {
    id: 'contact.cards',
    name: 'Contact Cards',
    where: 'Contact page · left column',
    previewPath: '/contact',
    fields: [
      text('title', 'Heading', 'Heading', 'The details themselves are edited in Business Details.'),
      text('locationLabel', 'Address card label', 'Card labels'),
      text('hoursLabel', 'Hours card label', 'Card labels'),
      text('phoneLabel', 'Phone card label', 'Card labels'),
      text('emailLabel', 'Email card label', 'Card labels'),
    ],
    defaults: {
      title: 'VISIT & CONNECT',
      locationLabel: 'Location (Placeholder)',
      hoursLabel: 'Operating Hours',
      phoneLabel: 'Phone Inquiries',
      emailLabel: 'Email Address',
    },
  },
  {
    id: 'contact.map',
    name: 'Map',
    where: 'Contact page · map card',
    previewPath: '/contact',
    fields: [
      text('eyebrow', 'Top label'),
      text('badge', 'Badge'),
      text('title', 'Store name'),
      text('address', 'Short address'),
    ],
    defaults: {
      eyebrow: 'District Map View',
      badge: 'KANNUR FLAGSHIP',
      title: 'BB11 Store Location',
      address: 'Stadium Road, Near Caltex, Kannur',
    },
  },
  {
    id: 'contact.form',
    name: 'Contact Form',
    where: 'Contact page · message form',
    previewPath: '/contact',
    fields: [
      text('title', 'Form heading', 'Form'),
      text('nameLabel', 'Name label', 'Labels'),
      text('namePlaceholder', 'Name example', 'Labels'),
      text('emailLabel', 'Email label', 'Labels'),
      text('emailPlaceholder', 'Email example', 'Labels'),
      text('phoneLabel', 'Phone label', 'Labels'),
      text('phonePlaceholder', 'Phone example', 'Labels'),
      text('topicLabel', 'Topic label', 'Labels'),
      text('messageLabel', 'Message label', 'Labels'),
      text('messagePlaceholder', 'Message example', 'Labels'),
      text('submitLabel', 'Send button', 'Form'),
      area('notice', 'Note under the button', 'Form'),
      text('successTitle', 'Thank-you heading', 'After sending'),
      area('successText', 'Thank-you message', 'After sending'),
      text('againLabel', 'Send another button', 'After sending'),
    ],
    defaults: {
      title: 'SEND A MESSAGE',
      nameLabel: 'Full Name *',
      namePlaceholder: 'Karim Mansoor',
      emailLabel: 'Email Address *',
      emailPlaceholder: 'karim@example.com',
      phoneLabel: 'Phone Number (Optional)',
      phonePlaceholder: '+971 50 000 0000',
      topicLabel: 'Inquiry Topic',
      messageLabel: 'Your Note *',
      messagePlaceholder: 'Tell us what you have in mind or ask any question...',
      submitLabel: 'Submit Demo Note',
      notice: '* Demo Notice: This is a frontend simulation. No actual messages or data are transmitted.',
      successTitle: 'MESSAGE RECEIVED!',
      successText:
        'This is a frontend demonstration form. In production, your inquiry would be transmitted to our guest concierge team.',
      againLabel: 'Send Another Note',
    },
  },

  /* ───────── Menu page heading ───────── */
  {
    id: 'menu.hero',
    name: 'Page Hero',
    where: 'Menu page · top',
    previewPath: '/menu',
    fields: [text('badge', 'Badge'), text('title', 'Heading'), area('subtitle', 'Paragraph')],
    defaults: {
      badge: 'Artisanal Kitchen',
      title: 'THE BB11 MENU',
      subtitle:
        'Explore burgers, sides, drinks, and combos made for your next craving. Every patty is smashed fresh, every bun toasted with European butter.',
    },
  },

  /* ───────── Order / Cart ───────── */
  {
    id: 'order.page',
    name: 'Order Page Text',
    where: 'Order / Cart page',
    previewPath: '/order',
    fields: [
      text('title', 'Heading', 'Heading'),
      area('subtitle', 'Paragraph', 'Heading'),
      text('emptyTitle', 'Empty cart heading', 'Empty cart'),
      area('emptyText', 'Empty cart message', 'Empty cart'),
      text('emptyButton', 'Empty cart button', 'Empty cart'),
      text('step1', 'Step 1 heading', 'Steps'),
      text('deliveryLabel', 'Delivery option', 'Steps'),
      text('pickupLabel', 'Pickup option', 'Steps'),
      text('dineInLabel', 'Dine-in option', 'Steps'),
      text('step2', 'Step 2 heading', 'Steps'),
      text('step3', 'Step 3 heading', 'Steps'),
      text('nameLabel', 'Name label', 'Form labels'),
      text('namePlaceholder', 'Name example', 'Form labels'),
      text('phoneLabel', 'Phone label', 'Form labels'),
      text('phonePlaceholder', 'Phone example', 'Form labels'),
      text('addressLabel', 'Address label', 'Form labels'),
      area('addressPlaceholder', 'Address example', 'Form labels'),
      text('tableLabel', 'Table label', 'Form labels'),
      text('tablePlaceholder', 'Table example', 'Form labels'),
      text('notesLabel', 'Instructions label', 'Form labels'),
      text('notesPlaceholder', 'Instructions example', 'Form labels'),
      text('promoPlaceholder', 'Promo code box', 'Summary'),
      text('promoButton', 'Promo apply button', 'Summary'),
      text('placeLabel', 'Place order button', 'Summary', 'The total is added automatically.'),
      area('demoNotice', 'Note under the button', 'Summary'),
      text('confirmEyebrow', 'Confirmation small label', 'Confirmation'),
      text('confirmTitle', 'Confirmation heading', 'Confirmation'),
      area('confirmNotice', 'Confirmation note', 'Confirmation'),
      text('confirmButton', 'Confirmation button', 'Confirmation'),
    ],
    defaults: {
      title: 'REVIEW & CHECKOUT.',
      subtitle:
        'Review your burger selections, choose your dining preference, and experience our demo ordering process.',
      emptyTitle: 'YOUR ORDER IS EMPTY',
      emptyText:
        "You haven't selected any burgers, loaded sides or shakes yet. Explore our menu to start your order.",
      emptyButton: 'Explore Menu',
      step1: '1. Choose Dining Preference',
      deliveryLabel: 'Delivery',
      pickupLabel: 'Pickup',
      dineInLabel: 'Dine-In',
      step2: '2. Guest & Delivery Info',
      step3: '3. Order Summary',
      nameLabel: 'Guest Name *',
      namePlaceholder: 'e.g. Alex Henderson',
      phoneLabel: 'Mobile Phone Number *',
      phonePlaceholder: '+971 50 123 4567',
      addressLabel: 'Delivery Address *',
      addressPlaceholder: 'House / Flat No, Street, Landmark, Area (e.g. Near Caltex Junction, Thavakkara)',
      tableLabel: 'Table Number *',
      tablePlaceholder: 'e.g. Table 04',
      notesLabel: 'Special Delivery / Kitchen Instructions (Optional)',
      notesPlaceholder: 'e.g. Leave at door, extra cutlery',
      promoPlaceholder: 'Promo Code (try BB11VIP)',
      promoButton: 'Apply',
      placeLabel: 'Place Demo Order',
      demoNotice: '* Simulated Demo Order. No actual kitchen processing or credit card transaction takes place.',
      confirmEyebrow: 'Frontend Demonstration',
      confirmTitle: 'DEMO ORDER CONFIRMED!',
      confirmNotice:
        'Notice: This is a frontend prototype confirmation for BB11. No payment was charged and no order was transmitted to a physical restaurant kitchen.',
      confirmButton: 'Return to Home',
    },
  },

  /* ───────── Floating WhatsApp ───────── */
  {
    id: 'whatsapp',
    name: 'Floating WhatsApp',
    where: 'Bottom-right on every page',
    previewPath: '/',
    fields: [
      toggle('enabled', 'Show the WhatsApp button'),
      text('number', 'WhatsApp number', undefined, 'Leave empty to use the phone number from Business Details.'),
      area('message', 'Ready-made message', undefined, 'Optional. Pre-fills the chat when someone taps the button.'),
    ],
    defaults: { enabled: true, number: '', message: '' },
  },
];
