const express = require('express');
const { requireAuth } = require('../middlewares/auth.middleware');
const controller = require('../controllers/simpleFeature.controller');
const { createLimiter, doneLimiter, teamRequestLimiter } = require('../middlewares/rateLimiters');

const router = express.Router();

router.get('/lost-found', requireAuth, controller.lostFoundFeed);
router.post('/lost-found', requireAuth, createLimiter, controller.lostFoundCreate);
router.get('/lost-found/mine', requireAuth, controller.lostFoundMine);
router.get('/lost-found/:id', requireAuth, controller.lostFoundById);
router.patch('/lost-found/:id', requireAuth, controller.lostFoundUpdate);
router.post('/lost-found/:id/done', requireAuth, doneLimiter, controller.lostFoundDone);

router.get('/teams', requireAuth, controller.teamFeed);
router.post('/teams', requireAuth, createLimiter, controller.teamCreate);
router.get('/teams/mine', requireAuth, controller.teamMine);
router.get('/teams/requests/mine', requireAuth, controller.teamMyRequests);
router.get('/teams/:id', requireAuth, controller.teamById);
router.patch('/teams/:id', requireAuth, controller.teamUpdate);
router.post('/teams/:id/requests', requireAuth, teamRequestLimiter, controller.teamApply);
router.get('/teams/:id/requests', requireAuth, controller.teamRequests);
router.patch('/teams/:id/requests/:requestId', requireAuth, teamRequestLimiter, controller.teamRequestDecision);
router.post('/teams/:id/done', requireAuth, doneLimiter, controller.teamDone);

module.exports = router;
