const { z } = require('zod');

const MAX_IMAGE_BYTES = 1_500_000;
const DATA_URL_PATTERN = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

const imageUploadSchema = z.object({
  image: z
    .string({ error: 'Choose a JPEG, PNG or WebP image' })
    .max(2_100_000, 'Image data is too large')
    .superRefine((value, ctx) => {
      const match = DATA_URL_PATTERN.exec(value);
      if (!match) {
        ctx.addIssue({ code: 'custom', message: 'Image must be a JPEG, PNG or WebP data URL' });
        return;
      }

      const base64 = match[2];
      const decoded = Buffer.from(base64, 'base64');
      if (!base64 || decoded.length === 0 || decoded.toString('base64') !== base64) {
        ctx.addIssue({ code: 'custom', message: 'Image data is invalid' });
        return;
      }
      if (decoded.length > MAX_IMAGE_BYTES) {
        ctx.addIssue({ code: 'custom', message: 'Image must be 1.5 MB or smaller' });
      }
    }),
});

module.exports = { imageUploadSchema, MAX_IMAGE_BYTES };
