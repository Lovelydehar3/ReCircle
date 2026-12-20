const asyncHandler = require('../utils/asyncHandler');
const postService = require('../services/post.service');
const { historyQuerySchema } = require('../validators/post.validator');

const getHistory = asyncHandler(async (req, res) => {
  const query = historyQuerySchema.parse(req.query ?? {});
  const result = await postService.getHistory(req.user, query);
  res.status(200).json(result);
});

const getStats = asyncHandler(async (req, res) => {
  const result = await postService.getUserStats(req.user);
  res.status(200).json(result);
});

module.exports = { getHistory, getStats };
