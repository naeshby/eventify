const router = require('express').Router();
const { listUsers, getUser, updateRole, updateProfile } = require('../controllers/usersController');
const authMiddleware = require('../middleware/authMiddleware');
const roleGuard = require('../middleware/roleGuard');

router.get('/', authMiddleware, roleGuard(['organiser', 'admin', 'superadmin']), listUsers);
router.get('/:uid', authMiddleware, roleGuard(['organiser', 'admin', 'superadmin']), getUser);
router.put('/profile', authMiddleware, updateProfile);
router.put('/:uid/role', authMiddleware, roleGuard(['admin', 'superadmin']), updateRole);

module.exports = router;
