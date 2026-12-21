const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const service = require('../services/simpleFeature.service');
const {
  lostFoundCreateSchema,
  lostFoundUpdateSchema,
  lostFoundFeedSchema,
  teamCreateSchema,
  teamUpdateSchema,
  teamFeedSchema,
  teamRequestSchema,
  idSchema,
  lostFoundDoneSchema,
  requestDecisionSchema,
} = require('../validators/simpleFeature.validator');

function validateCursorQuery(schema, query) {
  return schema.parse(query ?? {});
}

const lostFoundCreate = asyncHandler(async (req, res) => {
  const input = lostFoundCreateSchema.parse(req.body ?? {});
  res.status(201).json(await service.lostFoundCreate(req.user, input));
});
const lostFoundUpdate = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const input = lostFoundUpdateSchema.parse(req.body ?? {});
  res.status(200).json(await service.lostFoundUpdate(req.user, id, input));
});
const lostFoundFeed = asyncHandler(async (req, res) => {
  res.status(200).json(await service.lostFoundFeed(validateCursorQuery(lostFoundFeedSchema, req.query)));
});
const lostFoundMine = asyncHandler(async (req, res) => {
  const input = lostFoundFeedSchema.pick({ limit: true, cursor: true }).parse(req.query ?? {});
  res.status(200).json(await service.lostFoundMine(req.user, input));
});
const lostFoundById = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  res.status(200).json(await service.lostFoundById(id, req.user));
});
const lostFoundDone = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const input = lostFoundDoneSchema.parse(req.body ?? {});
  res.status(200).json(await service.lostFoundDone(req.user, id, input));
});

const teamCreate = asyncHandler(async (req, res) => {
  const input = teamCreateSchema.parse(req.body ?? {});
  res.status(201).json(await service.teamCreate(req.user, input));
});
const teamUpdate = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const input = teamUpdateSchema.parse(req.body ?? {});
  res.status(200).json(await service.teamUpdate(req.user, id, input));
});
const teamFeed = asyncHandler(async (req, res) => {
  res.status(200).json(await service.teamFeed(validateCursorQuery(teamFeedSchema, req.query)));
});
const teamMine = asyncHandler(async (req, res) => {
  const input = teamFeedSchema.pick({ limit: true, cursor: true }).parse(req.query ?? {});
  res.status(200).json(await service.teamMine(req.user, input));
});
const teamById = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  res.status(200).json(await service.teamById(id, req.user));
});
const teamApply = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const input = teamRequestSchema.parse(req.body ?? {});
  res.status(201).json(await service.teamApply(req.user, id, input));
});
const teamRequests = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  res.status(200).json(await service.teamRequests(req.user, id));
});
const teamRequestDecision = asyncHandler(async (req, res) => {
  const input = requestDecisionSchema.parse(req.body ?? {});
  const { id } = idSchema.parse({ id: req.params.id });
  const { requestId } = z.object({
    requestId: z.string().regex(/^[a-f0-9]{24}$/i),
  }).parse({ requestId: req.params.requestId });
  res.status(200).json(await service.teamRequestDecision(req.user, id, requestId, input));
});
const teamDone = asyncHandler(async (req, res) => {
  const { id } = idSchema.parse(req.params);
  res.status(200).json(await service.teamDone(req.user, id));
});
const teamMyRequests = asyncHandler(async (req, res) => {
  const input = teamFeedSchema.pick({ limit: true, cursor: true }).parse(req.query ?? {});
  res.status(200).json(await service.teamMyRequests(req.user, input));
});

module.exports = {
  lostFoundCreate,
  lostFoundUpdate,
  lostFoundFeed,
  lostFoundMine,
  lostFoundById,
  lostFoundDone,
  teamCreate,
  teamUpdate,
  teamFeed,
  teamMine,
  teamById,
  teamApply,
  teamRequests,
  teamRequestDecision,
  teamDone,
  teamMyRequests,
};
