// Shared option lists used by forms and filters. Values match docs/SPEC.md.

export const DEPARTMENTS = Object.freeze([
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical',
  'Mechanical',
  'Civil',
  'Other',
]);

export const STUDY_CATEGORY_VALUES = Object.freeze([
  'ASSIGNMENT',
  'BOOKS',
  'PYQ',
  'DRAFTER',
  'STUDY_OTHER',
]);

export const CATEGORIES = Object.freeze([
  { value: 'PHONE', label: 'Phone' },
  { value: 'LAPTOP', label: 'Laptop' },
  { value: 'TABLET', label: 'Tablet' },
  { value: 'CHARGER', label: 'Charger' },
  { value: 'EARPHONES', label: 'Headphones / Earphones' },
  { value: 'BATTERY', label: 'Battery' },
  { value: 'ACCESSORY', label: 'Accessory' },
  { value: 'ASSIGNMENT', label: 'Assignment' },
  { value: 'BOOKS', label: 'Books' },
  { value: 'PYQ', label: 'PYQ' },
  { value: 'DRAFTER', label: 'Drafter' },
  { value: 'STUDY_OTHER', label: 'Other' },
  { value: 'OTHER', label: 'Other' },
]);

const CATEGORY_LABELS = Object.fromEntries(CATEGORIES.map((item) => [item.value, item.label]));

export function getCategoryLabel(value) {
  if (!value) return 'Other';
  return CATEGORY_LABELS[value] || value.replace(/_/g, ' ');
}

export const LOST_FOUND_CATEGORIES = Object.freeze([
  { value: 'ELECTRONICS', label: 'Electronics' },
  { value: 'BOOKS_NOTES', label: 'Books & Notes' },
  { value: 'ID_CARDS', label: 'ID/Cards' },
  { value: 'KEYS', label: 'Keys' },
  { value: 'BOTTLE_BAG', label: 'Bottle/Bag' },
  { value: 'CLOTHING', label: 'Clothing' },
  { value: 'OTHER', label: 'Other' },
]);

export const CONDITIONS = Object.freeze([
  { value: 'NEW', label: 'New' },
  { value: 'LIKE_NEW', label: 'Like new' },
  { value: 'GOOD', label: 'Good' },
  { value: 'FAIR', label: 'Fair' },
  { value: 'SCRAP', label: 'Scrap' },
  { value: 'FOR_PARTS', label: 'For parts' },
]);

export const POST_TYPES = Object.freeze([
  { value: 'SELL', label: 'Sell' },
  { value: 'REQUEST', label: 'Request' },
]);

export const YEAR_OPTIONS = Object.freeze([
  { value: '1', label: '1st' },
  { value: '2', label: '2nd' },
  { value: '3', label: '3rd' },
  { value: '4', label: '4th' },
]);
