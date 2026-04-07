const router = require('express').Router();
const { createPaymentOrder, verifyPayment } = require('../controllers/paymentsController');
const authMiddleware = require('../middleware/authMiddleware');
const { paymentVerifyValidators } = require('../utils/validators');

router.post('/create-order', authMiddleware, createPaymentOrder);
router.post('/verify', authMiddleware, paymentVerifyValidators, verifyPayment);

module.exports = router;
