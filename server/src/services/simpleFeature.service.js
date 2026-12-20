const LostFoundPost = require('../models/LostFoundPost');
const TeamPost = require('../models/TeamPost');
const TeamRequest = require('../models/TeamRequest');
const AppError = require('../utils/AppError');

function encodeCursor(createdAt, id) {
  return Buffer.from(`${new Date(createdAt).toISOString()}_${String(id)}`, 'utf8').toString('base64');
}

function ownerSummary(owner) {
  if (!owner) {
    return { _id: null, name: 'Former member', department: '', year: null };
  }
  return {
    _id: owner._id,
    name: owner.name,
    department: owner.department,
    year: owner.year,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function lostFoundCreate(user, input) {
  const post = await LostFoundPost.create({
    kind: input.kind,
    category: input.category || 'OTHER',
    itemName: input.itemName,
    place: input.place,
    eventDate: input.eventDate,
    ...(input.description ? { description: input.description } : {}),
    ...(input.imageUrl ? { imageUrl: input.imageUrl } : {}),
    contact: input.contact,
    owner: user._id,
    status: 'ACTIVE',
  });
  return { post: { ...post.toObject(), owner: ownerSummary(user) } };
}

async function lostFoundFeed(input) {
  const filter = { status: 'ACTIVE' };
  if (input.kind) filter.kind = input.kind;
  if (input.category) filter.category = input.category;
  if (input.q) {
    const re = new RegExp(escapeRegex(input.q), 'i');
    filter.$or = [{ itemName: re }, { place: re }];
  }
  if (input.cursor) {
    filter.$or = [
      { createdAt: { $lt: input.cursor.createdAt } },
      { createdAt: input.cursor.createdAt, _id: { $lt: input.cursor.id } },
    ];
  }
  const rows = await LostFoundPost.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(input.limit + 1)
    .populate('owner', 'name department year')
    .lean();
  const hasMore = rows.length > input.limit;
  const page = hasMore ? rows.slice(0, input.limit) : rows;
  const last = page[page.length - 1];
  return {
    items: page.map((post) => ({ ...post, owner: ownerSummary(post.owner), contact: undefined })),
    nextCursor: hasMore && last ? encodeCursor(last.createdAt, last._id) : null,
  };
}

async function lostFoundById(id, user) {
  const post = await LostFoundPost.findById(id).populate('owner', 'name department year').lean();
  if (!post) throw new AppError(404, 'Lost & Found post not found', { code: 'LOST_FOUND_NOT_FOUND' });
  const ownerId = post.owner ? String(post.owner._id) : null;
  if (post.status === 'REMOVED') throw new AppError(404, 'Lost & Found post not found', { code: 'LOST_FOUND_NOT_FOUND' });
  if (post.status === 'DONE' && ownerId !== String(user._id) && user.role !== 'ADMIN') {
    throw new AppError(404, 'Lost & Found post not found', { code: 'LOST_FOUND_NOT_FOUND' });
  }
  return {
    post: {
      ...post,
      ...(post.owner ? {} : { contact: undefined }),
      owner: ownerSummary(post.owner),
    },
  };
}

async function lostFoundMine(user, input) {
  const filter = { owner: user._id, status: { $in: ['ACTIVE', 'DONE'] } };
  if (input.cursor) {
    filter.$or = [
      { createdAt: { $lt: input.cursor.createdAt } },
      { createdAt: input.cursor.createdAt, _id: { $lt: input.cursor.id } },
    ];
  }
  const rows = await LostFoundPost.find(filter).sort({ createdAt: -1, _id: -1 }).limit(input.limit + 1).lean();
  const hasMore = rows.length > input.limit;
  const page = hasMore ? rows.slice(0, input.limit) : rows;
  const last = page[page.length - 1];
  return { items: page, nextCursor: hasMore && last ? encodeCursor(last.createdAt, last._id) : null };
}

async function lostFoundDone(user, id, input) {
  const post = await LostFoundPost.findById(id).lean();
  if (!post || post.status === 'REMOVED') throw new AppError(404, 'Lost & Found post not found', { code: 'LOST_FOUND_NOT_FOUND' });
  if (String(post.owner) !== String(user._id)) throw new AppError(403, 'Only the owner can mark this done', { code: 'NOT_LOST_FOUND_OWNER' });
  const updated = await LostFoundPost.findOneAndUpdate(
    { _id: id, owner: user._id, status: 'ACTIVE' },
    { $set: { status: 'DONE', doneAt: new Date(), ...(input.resolverName ? { resolverName: input.resolverName } : {}) } },
    { returnDocument: 'after' },
  ).populate('owner', 'name department year').lean();
  if (!updated) throw new AppError(409, 'Post is already done', { code: 'LOST_FOUND_ALREADY_DONE' });
  return { post: { ...updated, owner: ownerSummary(updated.owner) } };
}

async function teamCreate(user, input) {
  const team = await TeamPost.create({ ...input, owner: user._id, status: 'ACTIVE' });
  return { team: { ...team.toObject(), owner: ownerSummary(user) } };
}

async function teamFeed(input) {
  const filter = { status: 'ACTIVE' };
  if (input.q) filter.hackathonName = new RegExp(escapeRegex(input.q), 'i');
  if (input.skill) filter.skillsNeeded = new RegExp(`^${escapeRegex(input.skill)}$`, 'i');
  if (input.mode) filter.mode = input.mode;
  if (input.cursor) {
    filter.$or = [
      { createdAt: { $lt: input.cursor.createdAt } },
      { createdAt: input.cursor.createdAt, _id: { $lt: input.cursor.id } },
    ];
  }
  const rows = await TeamPost.find(filter).sort({ createdAt: -1, _id: -1 }).limit(input.limit + 1).populate('owner', 'name department year').lean();
  const hasMore = rows.length > input.limit;
  const page = hasMore ? rows.slice(0, input.limit) : rows;
  const last = page[page.length - 1];
  return { items: page.map((team) => ({ ...team, owner: ownerSummary(team.owner) })), nextCursor: hasMore && last ? encodeCursor(last.createdAt, last._id) : null };
}

async function teamMine(user, input) {
  const filter = { owner: user._id, status: { $in: ['ACTIVE', 'DONE'] } };
  if (input.cursor) filter.$or = [{ createdAt: { $lt: input.cursor.createdAt } }, { createdAt: input.cursor.createdAt, _id: { $lt: input.cursor.id } }];
  const rows = await TeamPost.find(filter).sort({ createdAt: -1, _id: -1 }).limit(input.limit + 1).lean();
  const hasMore = rows.length > input.limit;
  const page = hasMore ? rows.slice(0, input.limit) : rows;
  const last = page[page.length - 1];
  return { items: page, nextCursor: hasMore && last ? encodeCursor(last.createdAt, last._id) : null };
}

async function teamById(id, user) {
  const team = await TeamPost.findById(id).populate('owner', 'name department year email').lean();
  if (!team || team.status === 'REMOVED') throw new AppError(404, 'Team not found', { code: 'TEAM_NOT_FOUND' });
  const isOwner = Boolean(team.owner && String(team.owner._id) === String(user._id));
  const myRequest = await TeamRequest.findOne({ team: team._id, applicant: user._id }).lean();
  if (team.status === 'DONE' && !isOwner && myRequest?.status !== 'ACCEPTED' && user.role !== 'ADMIN') {
    throw new AppError(404, 'Team not found', { code: 'TEAM_NOT_FOUND' });
  }
  const includeOwnerContact = Boolean(team.owner && myRequest?.status === 'ACCEPTED' && team.owner.email);
  return {
    team: {
      ...team,
      owner: ownerSummary(team.owner),
      myRequestStatus: myRequest?.status || 'NONE',
      ...(includeOwnerContact ? { ownerContact: team.owner.email } : {}),
    },
  };
}

async function teamApply(user, teamId, input) {
  const team = await TeamPost.findById(teamId).lean();
  if (!team || team.status === 'REMOVED') throw new AppError(404, 'Team not found', { code: 'TEAM_NOT_FOUND' });
  if (String(team.owner) === String(user._id)) throw new AppError(400, 'Owner cannot request to join own team', { code: 'OWN_TEAM_REQUEST' });
  if (team.status !== 'ACTIVE') throw new AppError(409, 'Team is not active', { code: 'TEAM_NOT_ACTIVE' });
  try {
    const request = await TeamRequest.create({ team: teamId, applicant: user._id, message: input.message, skills: input.skills || [], contact: input.contact, status: 'PENDING' });
    return { request: request.toObject() };
  } catch (error) {
    if (error?.code === 11000) throw new AppError(409, 'You already requested to join this team', { code: 'TEAM_REQUEST_EXISTS' });
    throw error;
  }
}

async function teamRequests(user, teamId) {
  const team = await TeamPost.findById(teamId).lean();
  if (!team) throw new AppError(404, 'Team not found', { code: 'TEAM_NOT_FOUND' });
  if (!team.owner || String(team.owner) !== String(user._id)) throw new AppError(403, 'Only the owner can view requests', { code: 'NOT_TEAM_OWNER' });
  const rows = await TeamRequest.find({ team: teamId }).populate('applicant', 'name department year').sort({ createdAt: -1 }).lean();
  return { requests: rows.map((request) => ({ ...request, applicant: ownerSummary(request.applicant) })) };
}

async function teamRequestDecision(user, teamId, requestId, input) {
  const team = await TeamPost.findById(teamId).lean();
  if (!team) throw new AppError(404, 'Team not found', { code: 'TEAM_NOT_FOUND' });
  if (!team.owner || String(team.owner) !== String(user._id)) throw new AppError(403, 'Only the owner can decide requests', { code: 'NOT_TEAM_OWNER' });
  if (team.status !== 'ACTIVE') throw new AppError(409, 'Team is not active', { code: 'TEAM_NOT_ACTIVE' });
  const request = await TeamRequest.findOneAndUpdate(
    { _id: requestId, team: teamId, status: 'PENDING' },
    { $set: { status: input.status } },
    { returnDocument: 'after' },
  ).populate('applicant', 'name department year').lean();
  if (!request) throw new AppError(409, 'Request not found or already decided', { code: 'TEAM_REQUEST_ALREADY_DECIDED' });
  return { request: { ...request, applicant: ownerSummary(request.applicant) } };
}

async function teamDone(user, teamId) {
  const team = await TeamPost.findById(teamId).lean();
  if (!team || team.status === 'REMOVED') throw new AppError(404, 'Team not found', { code: 'TEAM_NOT_FOUND' });
  if (!team.owner || String(team.owner) !== String(user._id)) throw new AppError(403, 'Only the owner can mark this done', { code: 'NOT_TEAM_OWNER' });
  const updated = await TeamPost.findOneAndUpdate(
    { _id: teamId, owner: user._id, status: 'ACTIVE' },
    { $set: { status: 'DONE', doneAt: new Date() } },
    { returnDocument: 'after' },
  ).lean();
  if (!updated) throw new AppError(409, 'Team is already done', { code: 'TEAM_ALREADY_DONE' });
  await TeamRequest.updateMany({ team: teamId, status: 'PENDING' }, { $set: { status: 'REJECTED' } });
  return { team: updated };
}

async function teamMyRequests(user, input) {
  const filter = { applicant: user._id };
  if (input.cursor) filter.$or = [{ createdAt: { $lt: input.cursor.createdAt } }, { createdAt: input.cursor.createdAt, _id: { $lt: input.cursor.id } }];
  const rows = await TeamRequest.find(filter).sort({ createdAt: -1, _id: -1 }).limit(input.limit + 1).populate('team', 'hackathonName eventDate status').lean();
  const hasMore = rows.length > input.limit;
  const page = hasMore ? rows.slice(0, input.limit) : rows;
  const last = page[page.length - 1];
  return {
    items: page.filter((row) => row.team),
    nextCursor: hasMore && last ? encodeCursor(last.createdAt, last._id) : null,
  };
}

module.exports = {
  lostFoundCreate,
  lostFoundFeed,
  lostFoundById,
  lostFoundMine,
  lostFoundDone,
  teamCreate,
  teamFeed,
  teamMine,
  teamById,
  teamApply,
  teamRequests,
  teamRequestDecision,
  teamDone,
  teamMyRequests,
};
