const router = require('express').Router();
const { getMyTickets, getTicket, scanTicket } = require('../controllers/ticketsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleGuard = require('../middleware/roleGuard');
const { scanValidators } = require('../utils/validators');

router.get('/my', authMiddleware, getMyTickets);
router.get('/:ticketId', authMiddleware, getTicket);
router.post('/scan', authMiddleware, roleGuard(['volunteer', 'organiser', 'admin', 'superadmin']), scanValidators, scanTicket);

module.exports = router;
