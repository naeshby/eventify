const router = require('express').Router();
const { register, login, googleAuth, phoneVerify, getMe } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.post('/phone-verify', phoneVerify);
router.get('/me', authMiddleware, getMe);

module.exports = router;
