const router = require('express').Router();
const { listEvents, getEvent, createEvent, updateEvent, deleteEvent, publishEvent } = require('../controllers/eventsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleGuard = require('../middleware/roleGuard');
const { eventValidators } = require('../utils/validators');

router.get('/', listEvents);
router.get('/:id', getEvent);
router.post('/', authMiddleware, roleGuard(['organiser', 'admin', 'superadmin']), eventValidators, createEvent);
router.put('/:id', authMiddleware, roleGuard(['organiser', 'admin', 'superadmin']), updateEvent);
router.delete('/:id', authMiddleware, roleGuard(['organiser', 'admin', 'superadmin']), deleteEvent);
router.post('/:id/publish', authMiddleware, roleGuard(['organiser', 'admin', 'superadmin']), publishEvent);

module.exports = router;
