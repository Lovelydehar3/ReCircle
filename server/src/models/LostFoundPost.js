const mongoose = require('mongoose');

const lostFoundPostSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['LOST', 'FOUND'], required: true },
    category: { type: String, enum: ['ELECTRONICS', 'BOOKS_NOTES', 'ID_CARDS', 'KEYS', 'BOTTLE_BAG', 'CLOTHING', 'OTHER'], default: 'OTHER' },
    itemName: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    place: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
    eventDate: { type: String, required: true, trim: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    description: { type: String, trim: true, maxlength: 500 },
    imageUrl: { type: String, trim: true, maxlength: 500 },
    // `contact` is retained for legacy records; new posts use separate methods.
    contact: { type: String, trim: true, maxlength: 300 },
    contactEmail: { type: String, trim: true, lowercase: true, maxlength: 254 },
    contactInstagram: { type: String, trim: true, match: /^[A-Za-z0-9._]{1,30}$/ },
    contactPhone: { type: String, trim: true, match: /^[6-9]\d{9}$/ },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['ACTIVE', 'DONE', 'REMOVED'], default: 'ACTIVE' },
    doneAt: { type: Date },
    resolverName: { type: String, trim: true, maxlength: 80 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

lostFoundPostSchema.index({ status: 1, createdAt: -1, _id: -1 });
lostFoundPostSchema.index({ kind: 1, status: 1, createdAt: -1, _id: -1 });
lostFoundPostSchema.index({ status: 1, category: 1, createdAt: -1, _id: -1 });
lostFoundPostSchema.index({ owner: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('LostFoundPost', lostFoundPostSchema);
