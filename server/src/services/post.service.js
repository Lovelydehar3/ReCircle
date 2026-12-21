const Post = require('../models/Post');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { encodeCursor } = require('../validators/post.validator');
const { escapeRegExp } = require('../utils/escapeRegExp');
const { MAX_POSTS_PER_DAY, MAX_ACTIVE_POSTS, DAY_MS, CONTACT_METHODS, STUDY_CATEGORIES, getPostSection } = require('../utils/postConstants');

function toOwnerSummary(owner) {
  if (!owner) {
    return { _id: null, name: 'Former member', department: '', year: null };
  }
  return { _id: owner._id, name: owner.name, department: owner.department, year: owner.year };
}

// Safe summary: never includes `contact` values, only which methods exist.
function toPostSummary(post, owner = post.owner) {
  const contact = post.contact || {};
  return {
    _id: post._id,
    type: post.type,
    title: post.title,
    category: post.category,
    brand: post.brand,
    model: post.model,
    ageYears: post.ageYears,
    condition: post.condition,
    description: post.description,
    ...(post.imageUrl ? { imageUrl: post.imageUrl } : {}),
    ...(post.subject ? { subject: post.subject } : {}),
    ...(post.semester ? { semester: post.semester } : {}),
    ...(post.paperYear ? { paperYear: post.paperYear } : {}),
    ...(post.pickupPlace ? { pickupPlace: post.pickupPlace } : {}),
    ...(post.usageAge ? { usageAge: post.usageAge } : {}),
    ...(post.accessories ? { accessories: post.accessories } : {}),
    ...(typeof post.hasBill === 'boolean' ? { hasBill: post.hasBill } : {}),
    ...(typeof post.negotiable === 'boolean' ? { negotiable: post.negotiable } : {}),
    price: post.price,
    status: post.status,
    images: post.images || [],
    createdAt: post.createdAt,
    contactMethods: CONTACT_METHODS.filter((method) => Boolean(contact[method])),
    owner: toOwnerSummary(owner),
  };
}

function sameId(a, b) {
  if (!a || !b) return false;
  return String(a) === String(b);
}

function canViewPost(post, user) {
  if (post.status === 'ACTIVE') return true;
  if (post.status === 'REMOVED') return user.role === 'ADMIN';
  if (post.status === 'DONE') {
    const ownerId = post.owner && typeof post.owner === 'object' ? post.owner._id : post.owner;
    return user.role === 'ADMIN' || sameId(ownerId, user._id) || sameId(post.counterparty, user._id);
  }
  return false;
}

// Detail view: includes present contact values and Done-only fields.
// `counterparty` is passed in as { _id, name } so the email is never exposed.
function toPostDetail(post, counterparty = null) {
  const contact = {};
  for (const method of CONTACT_METHODS) {
    if (post.contact && post.contact[method]) contact[method] = post.contact[method];
  }

  const detail = {
    _id: post._id,
    type: post.type,
    title: post.title,
    category: post.category,
    ...(post.brand !== undefined ? { brand: post.brand } : {}),
    ...(post.model !== undefined ? { model: post.model } : {}),
    ...(post.ageYears !== undefined ? { ageYears: post.ageYears } : {}),
    ...(post.condition !== undefined ? { condition: post.condition } : {}),
    description: post.description,
    ...(post.imageUrl ? { imageUrl: post.imageUrl } : {}),
    ...(post.subject ? { subject: post.subject } : {}),
    ...(post.semester ? { semester: post.semester } : {}),
    ...(post.paperYear ? { paperYear: post.paperYear } : {}),
    ...(post.pickupPlace ? { pickupPlace: post.pickupPlace } : {}),
    ...(post.usageAge ? { usageAge: post.usageAge } : {}),
    ...(post.accessories ? { accessories: post.accessories } : {}),
    ...(typeof post.hasBill === 'boolean' ? { hasBill: post.hasBill } : {}),
    ...(typeof post.negotiable === 'boolean' ? { negotiable: post.negotiable } : {}),
    price: post.price,
    status: post.status,
    images: post.images || [],
    createdAt: post.createdAt,
    contact,
    owner: toOwnerSummary(post.owner),
  };
  if (post.doneAt) detail.doneAt = post.doneAt;
  if (typeof post.finalPrice === 'number') detail.finalPrice = post.finalPrice;
  if (counterparty) {
    detail.counterparty = { _id: String(counterparty._id), name: counterparty.name || 'Former member' };
  }
  return detail;
}

async function createPost(user, input) {
  const now = Date.now();

  const [postsToday, activePosts] = await Promise.all([
    Post.countDocuments({ owner: user._id, createdAt: { $gte: new Date(now - DAY_MS) } }),
    Post.countDocuments({ owner: user._id, status: 'ACTIVE' }),
  ]);

  if (postsToday >= MAX_POSTS_PER_DAY) {
    throw new AppError(429, `You can create at most ${MAX_POSTS_PER_DAY} posts in 24 hours`, {
      code: 'DAILY_POST_LIMIT_REACHED',
    });
  }
  if (activePosts >= MAX_ACTIVE_POSTS) {
    throw new AppError(429, `You can have at most ${MAX_ACTIVE_POSTS} active posts`, {
      code: 'ACTIVE_POST_LIMIT_REACHED',
    });
  }

  const contact = {};
  for (const method of CONTACT_METHODS) {
    if (input.contact?.[method]) contact[method] = input.contact[method];
  }

  // Whitelist: owner, status and images are never taken from the request.
  const post = await Post.create({
    type: input.type,
    title: input.title,
    category: input.category,
    ...(input.brand !== undefined ? { brand: input.brand } : {}),
    ...(input.model !== undefined ? { model: input.model } : {}),
    ...(input.ageYears !== undefined ? { ageYears: input.ageYears } : {}),
    ...(input.condition !== undefined ? { condition: input.condition } : {}),
    description: input.description,
    ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
    ...(input.subject !== undefined ? { subject: input.subject } : {}),
    ...(input.semester !== undefined ? { semester: input.semester } : {}),
    ...(input.paperYear !== undefined ? { paperYear: input.paperYear } : {}),
    ...(input.pickupPlace !== undefined ? { pickupPlace: input.pickupPlace } : {}),
    ...(input.usageAge !== undefined ? { usageAge: input.usageAge } : {}),
    ...(input.accessories !== undefined ? { accessories: input.accessories } : {}),
    ...(input.hasBill !== undefined ? { hasBill: input.hasBill } : {}),
    ...(input.negotiable !== undefined ? { negotiable: input.negotiable } : {}),
    price: input.price,
    contact,
    owner: user._id,
    status: 'ACTIVE',
    images: [],
  });

  return toPostSummary(post, user);
}

async function getFeed({ limit, cursor, type, category, section, free, q }) {
  const conditions = [{ status: 'ACTIVE' }];
  if (type) conditions.push({ type });
  if (category) conditions.push({ category });
  if (section === 'STUDY') conditions.push({ category: { $in: STUDY_CATEGORIES } });
  if (section === 'ELECTRONICS') conditions.push({ category: { $nin: STUDY_CATEGORIES } });
  if (free === true) conditions.push({ price: 0 });
  if (q) {
    const pattern = new RegExp(escapeRegExp(q), 'i');
    conditions.push({
      $or: [
        { title: pattern },
        { brand: pattern },
        { model: pattern },
      ],
    });
  }
  if (cursor) {
    conditions.push({
      $or: [
        { createdAt: { $lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, _id: { $lt: cursor.id } },
      ],
    });
  }

  const filter = conditions.length === 1 ? conditions[0] : { $and: conditions };

  const rows = await Post.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('owner', 'name department year')
    .lean();

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  const last = page[page.length - 1];

  return {
    items: page.map((row) => toPostSummary(row)),
    nextCursor: hasMore && last ? encodeCursor(last.createdAt, last._id) : null,
  };
}

async function updatePost(user, id, input) {
  const current = await Post.findById(id).lean();
  if (!current || current.status === 'REMOVED') {
    throw new AppError(404, 'Post not found', { code: 'POST_NOT_FOUND' });
  }
  if (!sameId(current.owner, user._id)) {
    throw new AppError(403, 'Only the post owner can edit it', { code: 'NOT_POST_OWNER' });
  }
  if (current.status !== 'ACTIVE') {
    throw new AppError(409, 'Only active posts can be edited', { code: 'POST_NOT_ACTIVE' });
  }
  if (getPostSection(current.category) !== getPostSection(input.category)) {
    throw new AppError(400, 'Validation failed', {
      code: 'VALIDATION_ERROR',
      errors: [{ field: 'section', message: 'A post cannot move between E-waste and Study' }],
    });
  }

  const editableFields = [
    'brand',
    'model',
    'ageYears',
    'condition',
    'imageUrl',
    'subject',
    'semester',
    'paperYear',
    'pickupPlace',
    'usageAge',
    'accessories',
    'hasBill',
    'negotiable',
  ];
  const set = {
    type: input.type,
    title: input.title,
    category: input.category,
    description: input.description,
    price: input.price,
    contact: input.contact || {},
  };
  const unset = {};
  for (const field of editableFields) {
    if (input[field] === undefined || input[field] === '') unset[field] = 1;
    else set[field] = input[field];
  }

  const update = { $set: set };
  if (Object.keys(unset).length) update.$unset = unset;
  const updated = await Post.findOneAndUpdate(
    { _id: current._id, owner: user._id, status: 'ACTIVE' },
    update,
    { returnDocument: 'after', runValidators: true },
  )
    .populate('owner', 'name department year')
    .lean();

  if (!updated) {
    throw new AppError(409, 'Only active posts can be edited', { code: 'POST_NOT_ACTIVE' });
  }
  return { post: toPostDetail(updated) };
}

async function getPostById(id, user) {
  const post = await Post.findById(id)
    .populate('owner', 'name department year')
    .lean();

  if (!post) {
    throw new AppError(404, 'Post not found', { code: 'POST_NOT_FOUND' });
  }
  if (!canViewPost(post, user)) {
    throw new AppError(404, 'Post not found', { code: 'POST_NOT_FOUND' });
  }

  let counterparty = null;
  if (post.counterparty) {
    const tagged = await User.findById(post.counterparty).select('name').lean();
    counterparty = { _id: post.counterparty, name: tagged?.name || 'Former member' };
  }

  return { post: toPostDetail(post, counterparty) };
}

async function markPostDone(user, id, input) {
  const post = await Post.findById(id).lean();

  if (!post || post.status === 'REMOVED') {
    throw new AppError(404, 'Post not found', { code: 'POST_NOT_FOUND' });
  }
  if (!sameId(post.owner, user._id)) {
    throw new AppError(403, 'Only the post owner can mark it as done', { code: 'NOT_POST_OWNER' });
  }
  if (post.status === 'DONE') {
    throw new AppError(409, 'This post is already marked as done', { code: 'POST_ALREADY_DONE' });
  }
  if (post.status !== 'ACTIVE') {
    throw new AppError(409, 'Only active posts can be marked as done', { code: 'POST_NOT_ACTIVE' });
  }

  let counterparty = null;
  if (input.counterpartyEmail) {
    const email = input.counterpartyEmail.toLowerCase();
    const invalidCounterparty = (message) =>
      new AppError(400, message, {
        code: 'INVALID_COUNTERPARTY',
        errors: [{ field: 'counterpartyEmail', message }],
      });

    if (email === String(user.email).toLowerCase()) {
      throw invalidCounterparty("You can't tag yourself as the counterparty");
    }

    const tagged = await User.findOne({ email }).select('name email isBanned').lean();
    if (!tagged) {
      throw invalidCounterparty('No student found with that email');
    }
    if (tagged.isBanned) {
      throw invalidCounterparty("That student's account is banned");
    }
    counterparty = { _id: tagged._id, name: tagged.name };
  }

  const set = {
    status: 'DONE',
    doneAt: new Date(),
    finalPrice: input.finalPrice ?? post.price,
  };
  if (counterparty) set.counterparty = counterparty._id;

  // Atomic: only one request can move the post from ACTIVE to DONE.
  const updated = await Post.findOneAndUpdate(
    { _id: post._id, owner: user._id, status: 'ACTIVE' },
    { $set: set },
    { returnDocument: 'after', runValidators: true },
  )
    .populate('owner', 'name department year')
    .lean();

  if (!updated) {
    throw new AppError(409, 'This post is already marked as done', { code: 'POST_ALREADY_DONE' });
  }

  return { post: toPostDetail(updated, counterparty) };
}

function toMyPost(post) {
  const summary = toPostSummary(post);
  if (post.status !== 'DONE') return summary;

  const tagged = post.counterparty;
  let counterparty;
  if (tagged && typeof tagged === 'object' && tagged._id) {
    counterparty = { _id: String(tagged._id), name: tagged.name || 'Former member' };
  } else if (tagged) {
    counterparty = { _id: String(tagged), name: 'Former member' };
  }

  return {
    ...summary,
    ...(post.doneAt ? { doneAt: post.doneAt } : {}),
    ...(typeof post.finalPrice === 'number' ? { finalPrice: post.finalPrice } : {}),
    ...(counterparty ? { counterparty } : {}),
  };
}

async function getMyPosts(user, { limit, cursor }) {
  const conditions = [{ owner: user._id }, { status: { $in: ['ACTIVE', 'DONE'] } }];
  if (cursor) {
    conditions.push({
      $or: [
        { createdAt: { $lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, _id: { $lt: cursor.id } },
      ],
    });
  }

  const rows = await Post.find({ $and: conditions })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('owner', 'name department year')
    .populate('counterparty', 'name')
    .lean();

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  const last = page[page.length - 1];

  return {
    items: page.map((row) => toMyPost(row)),
    nextCursor: hasMore && last ? encodeCursor(last.createdAt, last._id) : null,
  };
}

const HISTORY_FILTERS = {
  // SELL: owner is seller, counterparty is buyer. REQUEST: owner is buyer, counterparty is seller.
  bought: (userId) => ({
    status: 'DONE',
    $or: [
      { type: 'SELL', counterparty: userId },
      { type: 'REQUEST', owner: userId },
    ],
  }),
  sold: (userId) => ({
    status: 'DONE',
    $or: [
      { type: 'SELL', owner: userId },
      { type: 'REQUEST', counterparty: userId },
    ],
  }),
  fulfilled: (userId) => ({
    status: 'DONE',
    type: 'REQUEST',
    counterparty: userId,
  }),
};

const DONE_WITH_DATE = Object.freeze({ doneAt: { $type: 'date' } });

function toHistoryItem(post) {
  const tagged = post.counterparty;
  const counterparty =
    tagged && typeof tagged === 'object' && tagged._id
      ? { _id: String(tagged._id), name: tagged.name || 'Former member' }
      : null;

  return {
    _id: post._id,
    type: post.type,
    category: post.category,
    title: post.title,
    finalPrice: typeof post.finalPrice === 'number' ? post.finalPrice : post.price,
    doneAt: post.doneAt,
    counterparty,
  };
}

async function getHistory(user, { tab, limit, cursor }) {
  const conditions = [HISTORY_FILTERS[tab](user._id), DONE_WITH_DATE];
  if (cursor) {
    conditions.push({
      $or: [
        { doneAt: { $lt: cursor.createdAt } },
        { doneAt: cursor.createdAt, _id: { $lt: cursor.id } },
      ],
    });
  }

  const rows = await Post.find({ $and: conditions })
    .sort({ doneAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate('counterparty', 'name')
    .lean();

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  const last = page[page.length - 1];

  return {
    items: page.map((row) => toHistoryItem(row)),
    nextCursor: hasMore && last ? encodeCursor(last.doneAt, last._id) : null,
  };
}

// One DONE deal = one DONE post where the user is owner or counterparty.
// It is matched as a single document, so a deal can never be counted twice
// (even if owner and counterparty happen to be the same user).
function doneDealFilter(userId) {
  return {
    status: 'DONE',
    ...DONE_WITH_DATE,
    $or: [{ owner: userId }, { counterparty: userId }],
  };
}

async function getUserStats(user) {
  const userId = user._id;

  const [totalPosts, doneDeals, bought, sold, fulfilled, categoryRows, earnedRows] =
    await Promise.all([
      Post.countDocuments({ owner: userId, status: { $in: ['ACTIVE', 'DONE'] } }),
      Post.countDocuments(doneDealFilter(userId)),
      Post.countDocuments({ $and: [HISTORY_FILTERS.bought(userId), DONE_WITH_DATE] }),
      Post.countDocuments({ $and: [HISTORY_FILTERS.sold(userId), DONE_WITH_DATE] }),
      Post.countDocuments({ $and: [HISTORY_FILTERS.fulfilled(userId), DONE_WITH_DATE] }),
      Post.aggregate([
        { $match: doneDealFilter(userId) },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      // Earnings are self-reported: only the user's own DONE SELLs.
      Post.aggregate([
        {
          $match: {
            owner: userId,
            type: 'SELL',
            status: 'DONE',
            ...DONE_WITH_DATE,
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ['$finalPrice', '$price'] } },
          },
        },
      ]),
    ]);

  const doneByCategory = {};
  for (const row of categoryRows) {
    doneByCategory[row._id] = row.count;
  }

  return {
    totalPosts,
    doneDeals,
    bought,
    sold,
    fulfilled,
    earned: earnedRows[0]?.total ?? 0,
    doneByCategory,
  };
}

module.exports = {
  createPost,
  updatePost,
  getFeed,
  getPostById,
  markPostDone,
  getMyPosts,
  getHistory,
  getUserStats,
  toPostSummary,
};
