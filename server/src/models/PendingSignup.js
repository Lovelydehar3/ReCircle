const mongoose = require('mongoose');

const pendingSignupSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    otpHash: { type: String, required: true },
    otpExpiresAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0, min: 0 },
    resends: { type: Number, default: 0, min: 0 },
    lastSentAt: { type: Date, required: true },
    payload: {
      type: new mongoose.Schema(
        {
          name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
          passwordHash: { type: String, required: true },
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
        },
        { _id: false },
      ),
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

pendingSignupSchema.index({ email: 1 }, { unique: true });
pendingSignupSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('PendingSignup', pendingSignupSchema);
