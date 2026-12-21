const asyncHandler = require('../utils/asyncHandler');
const postService = require('../services/post.service');
const {
  createPostSchema,
  donePostSchema,
  feedQuerySchema,
  mineQuerySchema,
  postIdSchema,
} = require('../validators/post.validator');

const createPost = asyncHandler(async (req, res) => {
  const input = createPostSchema.parse(req.body ?? {});
  const post = await postService.createPost(req.user, input);
  res.status(201).json({ post });
});

const updatePost = asyncHandler(async (req, res) => {
  const { id } = postIdSchema.parse(req.params ?? {});
  const input = createPostSchema.parse(req.body ?? {});
  res.status(200).json(await postService.updatePost(req.user, id, input));
});

const listPosts = asyncHandler(async (req, res) => {
  const query = feedQuerySchema.parse(req.query ?? {});
  const result = await postService.getFeed(query);
  res.status(200).json(result);
});

const getPostById = asyncHandler(async (req, res) => {
  const { id } = postIdSchema.parse(req.params ?? {});
  const result = await postService.getPostById(id, req.user);
  res.status(200).json(result);
});

const markPostDone = asyncHandler(async (req, res) => {
  const { id } = postIdSchema.parse(req.params ?? {});
  const input = donePostSchema.parse(req.body ?? {});
  const result = await postService.markPostDone(req.user, id, input);
  res.status(200).json(result);
});

const listMyPosts = asyncHandler(async (req, res) => {
  const query = mineQuerySchema.parse(req.query ?? {});
  const result = await postService.getMyPosts(req.user, query);
  res.status(200).json(result);
});

module.exports = { createPost, updatePost, listPosts, getPostById, markPostDone, listMyPosts };
