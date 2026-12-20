const mongoose = require('mongoose');

const teamRequestSchema = new mongoose.Schema(
  {
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'TeamPost', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, trim: true, maxlength: 300 },
    skills: {
      type: [String],
      default: [],
      validate: {
        validator: (list) => list.length <= 10 && list.every((skill) => skill.length >= 1 && skill.length <= 30),
        message: 'Skills: at most 10, each 1–30 characters',
      },
    },
    contact: { type: String, required: true, trim: true, minlength: 1, maxlength: 300 },
    status: { type: String, enum: ['PENDING', 'ACCEPTED', 'REJECTED'], default: 'PENDING' },
  },
  { timestamps: { createdAt: true, updatedAt: true } },
);

teamRequestSchema.index({ team: 1, applicant: 1 }, { unique: true });
teamRequestSchema.index({ applicant: 1, createdAt: -1, _id: -1 });
teamRequestSchema.index({ team: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('TeamRequest', teamRequestSchema);
