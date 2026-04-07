const Razorpay = require('razorpay');
const crypto = require('crypto');

let razorpayInstance;

function getRazorpay() {
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
}

/**
 * Create a Razorpay order
 * @param {number} amountInINR - Amount in INR (will be converted to paise)
 * @param {object} notes - Metadata notes
 */
async function createOrder(amountInINR, notes = {}) {
  const razorpay = getRazorpay();
  const order = await razorpay.orders.create({
    amount: Math.round(amountInINR * 100), // convert to paise
    currency: 'INR',
    receipt: `receipt_${Date.now()}`,
    notes,
  });
  return order;
}

/**
 * Verify Razorpay payment signature
 * @param {string} orderId
 * @param {string} paymentId
 * @param {string} signature
 * @returns {boolean}
 */
function verifySignature(orderId, paymentId, signature) {
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return expectedSignature === signature;
}

module.exports = { createOrder, verifySignature };
