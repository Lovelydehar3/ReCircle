const express = require('express');
const { requireAuth } = require('../middlewares/auth.middleware');
const controller = require('../controllers/simpleFeature.controller');

const router = express.Router();

router.get('/feed', requireAuth, controller.unifiedFeed);
router.get('/lost-found', requireAuth, controller.lostFoundFeed);
router.post('/lost-found', requireAuth, controller.lostFoundCreate);
router.get('/lost-found/mine', requireAuth, controller.lostFoundMine);
router.get('/lost-found/:id', requireAuth, controller.lostFoundById);
router.post('/lost-found/:id/done', requireAuth, controller.lostFoundDone);

router.get('/teams', requireAuth, controller.teamFeed);
router.post('/teams', requireAuth, controller.teamCreate);
router.get('/teams/mine', requireAuth, controller.teamMine);
router.get('/teams/requests/mine', requireAuth, controller.teamMyRequests);
router.get('/teams/:id', requireAuth, controller.teamById);
router.post('/teams/:id/requests', requireAuth, controller.teamApply);
router.get('/teams/:id/requests', requireAuth, controller.teamRequests);
router.patch('/teams/:id/requests/:requestId', requireAuth, controller.teamRequestDecision);
router.post('/teams/:id/done', requireAuth, controller.teamDone);

module.exports = router;
