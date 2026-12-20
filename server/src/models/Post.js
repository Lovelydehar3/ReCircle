const mongoose = require('mongoose');
const {
  POST_TYPES,
  POST_CATEGORIES,
  POST_CONDITIONS,
  POST_STATUSES,
} = require('../utils/postConstants');

const contactSchema = new mongoose.Schema(
  {
    instagram: { type: String, trim: true, match: /^[A-Za-z0-9._]{1,30}$/ },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, trim: true, match: /^[6-9]\d{9}$/ },
  },
  { _id: false },
);

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const postSchema = new mongoose.Schema(
  {
    type: { type: String, enum: POST_TYPES, required: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    category: { type: String, enum: POST_CATEGORIES, required: true },
    brand: { type: String, trim: true, maxlength: 40 },
    model: { type: String, trim: true, maxlength: 60 },
    // Required for SELL, optional for REQUEST; enforced by the validator.
    ageYears: { type: Number, min: 0, max: 20 },
    condition: { type: String, enum: POST_CONDITIONS },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    subject: { type: String, trim: true, maxlength: 60 },
    semester: { type: String, trim: true, maxlength: 20 },
    paperYear: { type: String, trim: true, maxlength: 20 },
    pickupPlace: { type: String, trim: true, maxlength: 80 },
    usageAge: { type: String, trim: true, maxlength: 40 },
    accessories: { type: String, trim: true, maxlength: 120 },
    hasBill: { type: Boolean },
    negotiable: { type: Boolean },
    imageUrl: { type: String, trim: true, maxlength: 500, match: /^https:\/\//i },
    price: { type: Number, required: true, min: 0, max: 200000 },
    contact: { type: contactSchema, required: true },
    // Empty in the MVP; schema is ready for Cloudinary images (max 3).
    images: {
      type: [imageSchema],
      default: [],
      validate: { validator: (list) => list.length <= 3, message: 'At most 3 images' },
    },
    status: { type: String, enum: POST_STATUSES, default: 'ACTIVE' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Set only when the post is marked Done.
    doneAt: { type: Date },
    finalPrice: { type: Number, min: 0 },
    counterparty: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

postSchema.index({ status: 1, createdAt: -1, _id: -1 });
postSchema.index({ owner: 1, status: 1, createdAt: -1 });
postSchema.index({ counterparty: 1, status: 1 });

module.exports = mongoose.model('Post', postSchema);
