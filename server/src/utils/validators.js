const { body, param, query, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const registerValidators = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('displayName').trim().notEmpty().withMessage('Name is required'),
  handleValidation,
];

const eventValidators = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('date').isISO8601().withMessage('Valid date required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('ticketTypes').isArray({ min: 1 }).withMessage('At least one ticket type required'),
  body('ticketTypes.*.name').trim().notEmpty().withMessage('Ticket type name required'),
  body('ticketTypes.*.price').isFloat({ min: 0 }).withMessage('Price must be non-negative'),
  body('ticketTypes.*.quantityAvailable').isInt({ min: 1 }).withMessage('Quantity must be positive'),
  handleValidation,
];

const paymentVerifyValidators = [
  body('razorpay_order_id').notEmpty().withMessage('Order ID required'),
  body('razorpay_payment_id').notEmpty().withMessage('Payment ID required'),
  body('razorpay_signature').notEmpty().withMessage('Signature required'),
  body('eventId').notEmpty().withMessage('Event ID required'),
  body('ticketTypeId').notEmpty().withMessage('Ticket type ID required'),
  handleValidation,
];

const scanValidators = [
  body('qrData').notEmpty().withMessage('QR data required'),
  body('eventId').notEmpty().withMessage('Event ID required'),
  handleValidation,
];

module.exports = {
  handleValidation,
  registerValidators,
  eventValidators,
  paymentVerifyValidators,
  scanValidators,
};
