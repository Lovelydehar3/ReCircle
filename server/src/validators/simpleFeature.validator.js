const { z } = require('zod');
const mongoose = require('mongoose');

function dateOnly(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function todayOnly() {
  return new Date().toISOString().slice(0, 10);
}

const cursorSchema = z
  .string()
  .optional()
  .transform((value) => {
    if (!value) return null;
    try {
      const decoded = Buffer.from(value, 'base64').toString('utf8');
      const match = decoded.match(/^([^_]+)_([a-f0-9]{24})$/i);
      if (!match) return null;
      const createdAt = new Date(match[1]);
      if (Number.isNaN(createdAt.getTime()) || !mongoose.isValidObjectId(match[2])) return null;
      return { createdAt, id: match[2] };
    } catch {
      return null;
    }
  });

const limitSchema = z
  .string()
  .optional()
  .transform((value) => (value ? Number(value) : 12))
  .refine((value) => Number.isInteger(value) && value >= 1 && value <= 30, 'Limit must be 1–30');

const lostFoundContactFields = {
  contactEmail: z.preprocess(
    (value) => (typeof value === 'string' && !value.trim() ? undefined : value),
    z.string().trim().toLowerCase().email('Enter a valid email address').max(254).optional(),
  ),
  contactInstagram: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim().replace(/^@/, '') || undefined : value),
    z.string().trim().regex(/^[A-Za-z0-9._]{1,30}$/, 'Enter a valid Instagram handle').optional(),
  ),
  contactPhone: z.preprocess(
    (value) => (typeof value === 'string' && !value.trim() ? undefined : value),
    z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number').optional(),
  ),
};

const lostFoundCoreSchema = z.object({
  kind: z.enum(['LOST', 'FOUND']),
  category: z.enum(['ELECTRONICS', 'BOOKS_NOTES', 'ID_CARDS', 'KEYS', 'BOTTLE_BAG', 'CLOTHING', 'OTHER']).optional().default('OTHER'),
  itemName: z.string().trim().min(3).max(80),
  description: z.string().trim().max(500).optional(),
  place: z.string().trim().min(1).max(80),
  eventDate: z.string().trim().refine(dateOnly, 'Date must be YYYY-MM-DD'),
  imageUrl: z.string().trim().max(500).optional().refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && Boolean(url.hostname);
    } catch {
      return false;
    }
  }, 'Image URL must use https'),
  ...lostFoundContactFields,
  contact: z.string().trim().max(300).optional(),
});

const lostFoundCreateSchema = lostFoundCoreSchema.check((ctx) => {
  const data = ctx.value;
  if (!data.contactEmail && !data.contactInstagram && !data.contactPhone && !data.contact) {
    ctx.issues.push({
      code: 'custom',
      path: ['contact'],
      message: 'Add at least one contact method',
      input: data,
    });
  }
});
const lostFoundUpdateSchema = lostFoundCreateSchema;

const lostFoundFeedSchema = z.object({
  kind: z.enum(['LOST', 'FOUND']).optional(),
  category: z.enum(['ELECTRONICS', 'BOOKS_NOTES', 'ID_CARDS', 'KEYS', 'BOTTLE_BAG', 'CLOTHING', 'OTHER']).optional(),
  q: z.string().trim().optional(),
  limit: limitSchema,
  cursor: cursorSchema,
});

const teamCoreSchema = z.object({
  hackathonName: z.string().trim().min(3).max(80),
  eventDate: z.string().trim().refine(dateOnly, 'Date must be YYYY-MM-DD'),
  skillsNeeded: z.array(z.string().trim().min(1).max(30)).max(10).optional().transform((value) => {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    return value.filter((skill) => {
      const key = skill.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }),
  spotsNeeded: z.number().int().min(1).max(10),
  genderPref: z.enum(['ANY', 'FEMALE', 'MALE']).optional().default('ANY'),
  mode: z.enum(['ONLINE', 'OFFLINE', 'HYBRID']),
  description: z.string().trim().max(500).optional(),
});

const teamCreateSchema = teamCoreSchema.extend({
  eventDate: z.string().trim().refine(dateOnly, 'Date must be YYYY-MM-DD')
    .refine((value) => value >= todayOnly(), 'Event date cannot be in the past'),
});
const teamUpdateSchema = teamCoreSchema;

const teamFeedSchema = z.object({
  q: z.string().trim().optional(),
  mode: z.enum(['ONLINE', 'OFFLINE', 'HYBRID']).optional(),
  skill: z.string().trim().max(30).optional(),
  limit: limitSchema,
  cursor: cursorSchema,
});

const teamRequestSchema = z.object({
  message: z.string().trim().max(300).optional(),
  skills: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
  contact: z.string().trim().min(1).max(300),
});

const idSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i),
});

const lostFoundDoneSchema = z.object({
  resolverName: z.string().trim().min(1).max(80).optional(),
});

const requestDecisionSchema = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED']),
});

module.exports = {
  lostFoundCreateSchema,
  lostFoundUpdateSchema,
  lostFoundFeedSchema,
  teamCreateSchema,
  teamUpdateSchema,
  teamFeedSchema,
  teamRequestSchema,
  idSchema,
  lostFoundDoneSchema,
  requestDecisionSchema,
};
