const asyncHandler = require('../utils/asyncHandler');
const { imageUploadSchema } = require('../validators/upload.validator');
const uploadService = require('../services/upload.service');

const uploadImage = asyncHandler(async (req, res) => {
  const { image } = imageUploadSchema.parse(req.body ?? {});
  res.status(200).json(await uploadService.uploadImage(image));
});

module.exports = { uploadImage };
