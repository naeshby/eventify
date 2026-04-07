const router = require('express').Router();
const { getOverview, getDailyStats, getEventStats } = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleGuard = require('../middleware/roleGuard');

const orgRoles = ['organiser', 'admin', 'superadmin'];

router.get('/overview', authMiddleware, roleGuard(orgRoles), getOverview);
router.get('/daily', authMiddleware, roleGuard(orgRoles), getDailyStats);
router.get('/events', authMiddleware, roleGuard(orgRoles), getEventStats);

module.exports = router;
