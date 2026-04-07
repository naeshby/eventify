const router = require('express').Router();
const { listTenants, getTenant, createTenant, updateTenant, suspendTenant } = require('../controllers/tenantsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleGuard = require('../middleware/roleGuard');

router.get('/', authMiddleware, roleGuard(['superadmin']), listTenants);
router.get('/:id', authMiddleware, roleGuard(['superadmin']), getTenant);
router.post('/', authMiddleware, roleGuard(['superadmin']), createTenant);
router.put('/:id', authMiddleware, roleGuard(['superadmin']), updateTenant);
router.patch('/:id/suspend', authMiddleware, roleGuard(['superadmin']), suspendTenant);

module.exports = router;
