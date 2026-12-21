const { z } = require('zod');
const mongoose = require('mongoose');
const {
  POST_TYPES,
  POST_CATEGORIES,
  POST_CONDITIONS,
  POST_SECTIONS,
  getPostSection,
  FEED_DEFAULT_LIMIT,
  FEED_MAX_LIMIT,
  HISTORY_TABS,
} = require('../utils/postConstants');
const { DETAIL_FIELDS, fieldsFor, isConditionAllowed, isConditionRequired } = require('../utils/categoryFields');

function dropIrrelevantFields(body) {
  if (!body || typeof body !== 'object' || !POST_CATEGORIES.includes(body.category)) return body;
  const allowed = fieldsFor(body.category, body.type);
  const clean = { ...body };
  for (const field of DETAIL_FIELDS) {
    if (!allowed.includes(field)) delete clean[field];
  }
  return clean;
}

// Trims strings; whitespace-only values become undefined so optional fields are omitted.
function blankToUndefined(value) {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

function optionalText(max, label) {
  return z.preprocess(
    blankToUndefined,
    z.string({ error: `${label} must be text` }).max(max, `${label} must be at most ${max} characters`).optional(),
  );
}

const optionalInstagram = z.preprocess(
  (value) => {
    const trimmed = blankToUndefined(value);
    if (typeof trimmed !== 'string') return trimmed;
    return blankToUndefined(trimmed.replace(/^@/, ''));
  },
  z
    .string({ error: 'Instagram handle must be text' })
    .regex(/^[A-Za-z0-9._]{1,30}$/, 'Instagram handle can use letters, numbers, . and _ (max 30)')
    .optional(),
);

const optionalEmail = z.preprocess(
  (value) => {
    const trimmed = blankToUndefined(value);
    return typeof trimmed === 'string' ? trimmed.toLowerCase() : trimmed;
  },
  z
    .string({ error: 'Email must be text' })
    .max(254, 'Email is too long')
    .email('Enter a valid email address')
    .optional(),
);

const optionalPhone = z.preprocess(
  blankToUndefined,
  z
    .string({ error: 'Phone must be text' })
    .regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number')
    .optional(),
);

const contactSchema = z
  .object({
    instagram: optionalInstagram,
    email: optionalEmail,
    phone: optionalPhone,
  })
  .default({});

const optionalNumber = (label, min, max) =>
  z
    .number({ error: `${label} must be a number` })
    .min(min, `${label} must be between ${min} and ${max}`)
    .max(max, `${label} must be between ${min} and ${max}`)
    .optional();

const postBodySchema = z
  .object({
    type: z.enum(POST_TYPES, { error: 'Choose Sell or Request' }),
    title: z
      .string({ error: 'Title is required' })
      .trim()
      .min(3, 'Title must be 3–80 characters')
      .max(80, 'Title must be 3–80 characters'),
    category: z.enum(POST_CATEGORIES, { error: 'Choose a category' }),
    section: z.enum(POST_SECTIONS, { error: 'Choose Electronics or Study' }).optional(),
    subject: optionalText(60, 'Subject'),
    semester: optionalText(20, 'Semester'),
    paperYear: optionalText(20, 'Paper year'),
    pickupPlace: optionalText(80, 'Pickup place'),
    usageAge: optionalText(40, 'Usage age'),
    accessories: optionalText(120, 'Accessories'),
    hasBill: z.boolean().optional(),
    negotiable: z.boolean().optional(),
    brand: optionalText(40, 'Brand'),
    model: optionalText(60, 'Model'),
    ageYears: optionalNumber('Age', 0, 20),
    condition: z.enum(POST_CONDITIONS, { error: 'Choose a condition' }).optional(),
    description: z
      .string({ error: 'Description is required' })
      .trim()
      .min(3, 'Description must be 3–1000 characters')
      .max(1000, 'Description must be 3–1000 characters'),
    imageUrl: z
      .string({ error: 'Image URL must be text' })
      .trim()
      .max(500, 'Image URL must be at most 500 characters')
      .refine((value) => {
        if (!value) return true;
        try {
          const url = new URL(value);
          return url.protocol === 'https:' && Boolean(url.hostname);
        } catch {
          return false;
        }
      }, 'Image URL must use https')
      .optional(),
    price: z
      .number({ error: 'Enter a price (0 for free)' })
      .min(0, 'Price must be between 0 and 200000')
      .max(200000, 'Price must be between 0 and 200000'),
    contact: contactSchema,
  })
  .check((ctx) => {
    const data = ctx.value;
    if (data.section && data.section !== getPostSection(data.category)) {
      ctx.issues.push({
        code: 'custom',
        path: ['section'],
        message: 'Section does not match the selected category',
        input: data.section,
      });
    }
    if (data.type === 'SELL') {
      if (data.condition === undefined && isConditionRequired(data.category, data.type)) {
        ctx.issues.push({
          code: 'custom',
          path: ['condition'],
          message: 'Condition is required when selling',
          input: data.condition,
        });
      }
    }
    if (data.condition && !isConditionAllowed(data.category, data.condition)) {
      ctx.issues.push({
        code: 'custom',
        path: ['condition'],
        message: 'Choose a condition that suits this item',
        input: data.condition,
      });
    }
    const contact = data.contact || {};
    if (!contact.instagram && !contact.email && !contact.phone) {
      ctx.issues.push({
        code: 'custom',
        path: ['contact'],
        message: 'Add at least one way to contact you',
        input: data.contact,
      });
    }
  });

const createPostSchema = z.preprocess(dropIrrelevantFields, postBodySchema);

const donePostSchema = z.object({
  finalPrice: optionalNumber('Final price', 0, 200000),
  counterpartyEmail: optionalEmail,
});

// ---- feed cursor ----
// Cursor = base64 of `${createdAtISO}_${_id}`.
function encodeCursor(createdAt, id) {
  return Buffer.from(`${new Date(createdAt).toISOString()}_${String(id)}`, 'utf8').toString('base64');
}

function decodeCursor(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 200) return null;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return null;
  const decoded = Buffer.from(value, 'base64').toString('utf8');
  // Reject anything that is not canonical base64 of the expected shape.
  if (Buffer.from(decoded, 'utf8').toString('base64') !== value) return null;
  const match = decoded.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)_([a-f0-9]{24})$/i);
  if (!match) return null;
  const createdAt = new Date(match[1]);
  if (Number.isNaN(createdAt.getTime()) || createdAt.toISOString() !== match[1]) return null;
  if (!mongoose.isValidObjectId(match[2])) return null;
  return { createdAt, id: match[2].toLowerCase() };
}

const postIdSchema = z.object({
  id: z
    .string({ error: 'Post id must be a string' })
    .regex(/^[a-f0-9]{24}$/i, 'Post id must be a 24-character hex id'),
});

const freeFilterSchema = z
  .enum(['true', 'false'], { error: 'free must be "true" or "false"' })
  .transform((value) => value === 'true');

const qSchema = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() : value),
  z.string({ error: 'q must be a string' }).optional(),
);

const limitField = z
  .string({ error: 'limit must be a whole number' })
  .regex(/^\d+$/, 'limit must be a whole number')
  .transform(Number)
  .refine((n) => n >= 1 && n <= FEED_MAX_LIMIT, `limit must be between 1 and ${FEED_MAX_LIMIT}`)
  .optional()
  .transform((n) => n ?? FEED_DEFAULT_LIMIT);

const cursorField = z
  .string({ error: 'cursor is invalid' })
  .transform((value, ctx) => {
    const decoded = decodeCursor(value);
    if (!decoded) {
      ctx.issues.push({ code: 'custom', message: 'cursor is invalid', input: value });
      return z.NEVER;
    }
    return decoded;
  })
  .optional();

const feedQuerySchema = z.object({
  limit: limitField,
  cursor: cursorField,
  type: z.enum(POST_TYPES, { error: 'Choose Sell or Request' }).optional(),
  category: z.enum(POST_CATEGORIES, { error: 'Choose a category' }).optional(),
  section: z.enum(POST_SECTIONS, { error: 'Choose Electronics or Study' }).optional(),
  free: freeFilterSchema.optional(),
  q: qSchema,
});

const mineQuerySchema = z.object({
  limit: limitField,
  cursor: cursorField,
});

const historyQuerySchema = z.object({
  limit: limitField,
  cursor: cursorField,
  tab: z.enum(HISTORY_TABS, { error: 'Choose bought, sold or fulfilled' }),
});

module.exports = {
  createPostSchema,
  donePostSchema,
  feedQuerySchema,
  mineQuerySchema,
  historyQuerySchema,
  postIdSchema,
  encodeCursor,
  decodeCursor,
};
