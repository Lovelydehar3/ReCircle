import { z } from 'zod';
import { CATEGORIES, CONDITIONS, STUDY_CATEGORY_VALUES } from './constants';
import { DETAIL_FIELDS, fieldsFor, isConditionAllowed, isConditionRequired } from './categoryFields';

// Hidden fields must never block a publish.
function dropIrrelevantFields(values) {
  if (!values?.category) return values;
  const allowed = fieldsFor(values.category, values.type);
  const clean = { ...values };
  for (const field of DETAIL_FIELDS) {
    if (!allowed.includes(field)) clean[field] = typeof clean[field] === 'boolean' ? false : '';
  }
  return clean;
}

// Mirrors server/src/validators/post.validator.js.
// Numeric inputs stay strings so an empty field is rejected while "0" is accepted.

const CATEGORY_VALUES = CATEGORIES.map((item) => item.value);
const CONDITION_VALUES = CONDITIONS.map((item) => item.value);
const NUMBER_PATTERN = /^\d+(\.\d+)?$/;

function numberCheck({ label, min, max, required = false, requiredMessage, negativeMessage }) {
  return (value, ctx) => {
    if (value === '') {
      if (required) {
        ctx.addIssue({ code: 'custom', message: requiredMessage || `Enter ${label}` });
      }
      return;
    }
    if (value.startsWith('-')) {
      ctx.addIssue({ code: 'custom', message: negativeMessage || `${label} cannot be negative` });
      return;
    }
    if (!NUMBER_PATTERN.test(value)) {
      ctx.addIssue({ code: 'custom', message: `${label} must be a number` });
      return;
    }
    const number = Number(value);
    if (number < min || number > max) {
      ctx.addIssue({ code: 'custom', message: `${label} must be between ${min} and ${max}` });
    }
  };
}

const text = (value) => (typeof value === 'string' ? value : '');
const stripAt = (value) => text(value).trim().replace(/^@/, '').trim();

const postFormSchema = z
  .object({
    type: z.enum(['SELL', 'REQUEST'], { error: 'Choose Sell or Request' }),
    title: z
      .string({ error: 'Enter a title' })
      .trim()
      .min(3, 'Title must be 3–80 characters')
      .max(80, 'Title must be 3–80 characters'),
    category: z
      .string({ error: 'Choose a category' })
      .refine((value) => CATEGORY_VALUES.includes(value), 'Choose a category'),
    brand: z.string().trim().max(40, 'Brand must be at most 40 characters'),
    model: z.string().trim().max(60, 'Model must be at most 60 characters'),
    ageYears: z
      .string()
      .trim()
      .superRefine(numberCheck({ label: 'Age', min: 0, max: 20 })),
    condition: z
      .string()
      .refine((value) => value === '' || CONDITION_VALUES.includes(value), 'Choose a condition'),
    description: z
      .string({ error: 'Describe the device' })
      .trim()
      .min(3, 'Description must be 3–1000 characters')
      .max(1000, 'Description must be 3–1000 characters'),
    section: z.enum(['ELECTRONICS', 'STUDY']).optional(),
    subject: z.string().trim().max(60, 'Subject must be at most 60 characters'),
    semester: z.string().trim().max(20, 'Semester must be at most 20 characters'),
    paperYear: z.string().trim().max(20, 'Paper year must be at most 20 characters'),
    pickupPlace: z.string().trim().max(80, 'Pickup place must be at most 80 characters'),
    usageAge: z.string().trim().max(40, 'Usage age must be at most 40 characters'),
    accessories: z.string().trim().max(120, 'Accessories must be at most 120 characters'),
    hasBill: z.boolean().optional(),
    negotiable: z.boolean().optional(),
    imageUrl: z
      .string()
      .trim()
      .refine((value) => {
        if (!value) return true;
        if (value.length > 500) return false;
        try {
          const url = new URL(value);
          return url.protocol === 'https:' && Boolean(url.hostname);
        } catch {
          return false;
        }
      }, 'Image URL must use https'),
    price: z
      .string()
      .trim()
      .superRefine(
        numberCheck({
          label: 'Price',
          min: 0,
          max: 200000,
          required: true,
          requiredMessage: 'Enter an amount (0 for free or open budget)',
          negativeMessage: 'Amount cannot be negative',
        }),
      ),
    instagram: z
      .string()
      .transform(stripAt)
      .refine(
        (value) => value === '' || /^[A-Za-z0-9._]{1,30}$/.test(value),
        'Use letters, numbers, . and _ (max 30)',
      ),
    email: z
      .string()
      .trim()
      .refine((value) => value === '' || z.email().safeParse(value).success, 'Enter a valid email address'),
    phone: z
      .string()
      .trim()
      .refine((value) => value === '' || /^[6-9]\d{9}$/.test(value), 'Enter a 10-digit Indian mobile number'),
  })
  .refine((data) => !isConditionRequired(data.category, data.type) || text(data.condition) !== '', {
    path: ['condition'],
    message: 'Select the condition',
    when: () => true,
  })
  .refine((data) => !data.condition || isConditionAllowed(data.category, data.condition), {
    path: ['condition'],
    message: 'Choose a condition that suits this item',
    when: () => true,
  })
  .refine((data) => !data.section || (data.section === 'STUDY') === STUDY_CATEGORY_VALUES.includes(data.category), {
    path: ['section'],
    message: 'Section does not match the selected category',
    when: () => true,
  })
  .refine(
    (data) => Boolean(stripAt(data.instagram) || text(data.email).trim() || text(data.phone).trim()),
    {
      path: ['contact'],
      message: 'Add at least one way to contact you',
      when: () => true,
    },
  );

export const createPostSchema = z.preprocess(dropIrrelevantFields, postFormSchema);

export const POST_FORM_DEFAULTS = Object.freeze({
  type: 'SELL',
  title: '',
  category: '',
  brand: '',
  model: '',
  ageYears: '',
  condition: '',
  description: '',
  section: 'ELECTRONICS',
  subject: '',
  semester: '',
  paperYear: '',
  pickupPlace: '',
  usageAge: '',
  accessories: '',
  hasBill: false,
  negotiable: false,
  imageUrl: '',
  price: '',
  instagram: '',
  email: '',
  phone: '',
});

// Maps validated form values to the API payload (blank optionals are omitted).
export function buildPostPayload(values) {
  const contact = {};
  const instagram = stripAt(values.instagram);
  const email = text(values.email).trim();
  const phone = text(values.phone).trim();
  if (instagram) contact.instagram = instagram;
  if (email) contact.email = email;
  if (phone) contact.phone = phone;

  const brand = text(values.brand).trim();
  const model = text(values.model).trim();
  const age = text(values.ageYears).trim();

  return {
    type: values.type,
    title: values.title.trim(),
    category: values.category,
    ...(brand ? { brand } : {}),
    ...(model ? { model } : {}),
    ...(age !== '' ? { ageYears: Number(age) } : {}),
    ...(values.condition ? { condition: values.condition } : {}),
    description: values.description.trim(),
    section: values.section,
    ...(values.subject.trim() ? { subject: values.subject.trim() } : {}),
    ...(values.semester.trim() ? { semester: values.semester.trim() } : {}),
    ...(values.paperYear.trim() ? { paperYear: values.paperYear.trim() } : {}),
    ...(values.pickupPlace.trim() ? { pickupPlace: values.pickupPlace.trim() } : {}),
    ...(values.usageAge.trim() ? { usageAge: values.usageAge.trim() } : {}),
    ...(values.accessories.trim() ? { accessories: values.accessories.trim() } : {}),
    ...(values.hasBill ? { hasBill: true } : {}),
    ...(values.negotiable ? { negotiable: true } : {}),
    ...(values.imageUrl.trim() ? { imageUrl: values.imageUrl.trim() } : {}),
    price: Number(values.price.trim()),
    contact,
  };
}

// Server field names -> form field names.
export function toFormField(serverField) {
  if (typeof serverField !== 'string') return null;
  if (serverField === 'contact') return 'contact';
  if (serverField.startsWith('contact.')) return serverField.slice('contact.'.length);
  return serverField;
}

// ---- Done form ----

export const donePostSchema = z.object({
  finalPrice: z
    .string()
    .trim()
    .superRefine(
      numberCheck({
        label: 'Final price',
        min: 0,
        max: 200000,
        negativeMessage: 'Final price cannot be negative',
      }),
    ),
  counterpartyEmail: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      'Enter a valid email address',
    ),
});

// Blank finalPrice is omitted so the server falls back to the listed price.
export function buildDonePayload(values) {
  const price = text(values.finalPrice).trim();
  const email = text(values.counterpartyEmail).trim().toLowerCase();
  return {
    ...(price !== '' ? { finalPrice: Number(price) } : {}),
    ...(email ? { counterpartyEmail: email } : {}),
  };
}
