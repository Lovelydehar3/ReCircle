const mongoose = require('mongoose');

const teamPostSchema = new mongoose.Schema(
  {
    hackathonName: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    eventDate: { type: String, required: true, trim: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    skillsNeeded: {
      type: [String],
      default: [],
      validate: {
        validator: (list) => list.length <= 10 && list.every((skill) => skill.length >= 1 && skill.length <= 30),
        message: 'Skills: at most 10, each 1–30 characters',
      },
    },
    spotsNeeded: { type: Number, required: true, min: 1, max: 10, validate: Number.isInteger },
    genderPref: { type: String, enum: ['ANY', 'FEMALE', 'MALE'], default: 'ANY' },
    mode: { type: String, enum: ['ONLINE', 'OFFLINE', 'HYBRID'], required: true },
    description: { type: String, trim: true, maxlength: 500 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['ACTIVE', 'DONE', 'REMOVED'], default: 'ACTIVE' },
    doneAt: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

teamPostSchema.index({ status: 1, createdAt: -1, _id: -1 });
teamPostSchema.index({ owner: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('TeamPost', teamPostSchema);
