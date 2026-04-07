const router = require('express').Router();
const { getEventRegistrations, exportRegistrations } = require('../controllers/registrationsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleGuard = require('../middleware/roleGuard');

router.get('/event/:eventId', authMiddleware, roleGuard(['organiser', 'admin', 'superadmin']), getEventRegistrations);
router.get('/export/:eventId', authMiddleware, roleGuard(['organiser', 'admin', 'superadmin']), exportRegistrations);

module.exports = router;
