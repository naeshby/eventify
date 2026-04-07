const crypto = require('crypto');
const { verifySignature } = require('../services/razorpayService');

// Mock env
process.env.RAZORPAY_KEY_SECRET = 'test_secret_key';
process.env.JWT_SECRET = 'test_jwt_secret_key_minimum_32_chars_long';

describe('Razorpay payment signature verification', () => {
  const orderId = 'order_test123456';
  const paymentId = 'pay_test789012';

  function makeSignature(oId, pId, secret = 'test_secret_key') {
    return crypto.createHmac('sha256', secret).update(`${oId}|${pId}`).digest('hex');
  }

  test('valid signature returns true', () => {
    const sig = makeSignature(orderId, paymentId);
    expect(verifySignature(orderId, paymentId, sig)).toBe(true);
  });

  test('tampered order ID returns false', () => {
    const sig = makeSignature(orderId, paymentId);
    expect(verifySignature('order_TAMPERED', paymentId, sig)).toBe(false);
  });

  test('tampered payment ID returns false', () => {
    const sig = makeSignature(orderId, paymentId);
    expect(verifySignature(orderId, 'pay_TAMPERED', sig)).toBe(false);
  });

  test('wrong secret returns false', () => {
    const sig = makeSignature(orderId, paymentId, 'wrong_secret');
    expect(verifySignature(orderId, paymentId, sig)).toBe(false);
  });

  test('empty signature returns false', () => {
    expect(verifySignature(orderId, paymentId, '')).toBe(false);
  });

  test('amount in paise: 499 INR = 49900 paise', () => {
    const amountINR = 499;
    expect(Math.round(amountINR * 100)).toBe(49900);
  });

  test('amount in paise: 1 INR = 100 paise', () => {
    expect(Math.round(1 * 100)).toBe(100);
  });
});
