const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    department: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    year: {
      type: Number,
      required: true,
      min: 1,
      max: 4,
      validate: { validator: Number.isInteger, message: 'year must be an integer' },
    },
    hostel: { type: String, trim: true, maxlength: 40 },
    rollNo: { type: String, trim: true, maxlength: 20 },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
    isBanned: { type: Boolean, default: false },
    passwordChangedAt: { type: Date },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

userSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);
