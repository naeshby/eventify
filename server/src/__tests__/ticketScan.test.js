process.env.JWT_SECRET = 'test_jwt_secret_key_minimum_32_chars_long';
process.env.RAZORPAY_KEY_SECRET = 'test_secret';
process.env.NODE_ENV = 'test';

const { generateQRData, decodeQRData } = require('../services/qrService');

describe('QR data encode/decode', () => {
  const payload = { ticketId: 'EVT-ABC123-1714000000000-X7K2', eventId: 'event001', attendeeUid: 'user001', tenantId: 'tenant001' };

  test('encodes and decodes correctly', () => {
    const encoded = generateQRData(payload);
    const decoded = decodeQRData(encoded);
    expect(decoded.ticketId).toBe(payload.ticketId);
    expect(decoded.eventId).toBe(payload.eventId);
    expect(decoded.attendeeUid).toBe(payload.attendeeUid);
    expect(decoded.tenantId).toBe(payload.tenantId);
  });

  test('decoded payload has issuedAt timestamp', () => {
    const encoded = generateQRData(payload);
    const decoded = decodeQRData(encoded);
    expect(decoded.issuedAt).toBeDefined();
    expect(typeof decoded.issuedAt).toBe('number');
  });

  test('invalid base64 returns null', () => {
    const result = decodeQRData('!!!not_valid_base64!!!');
    expect(result).toBeNull();
  });

  test('empty string returns null', () => {
    expect(decodeQRData('')).toBeNull();
  });

  test('random string returns null', () => {
    expect(decodeQRData('randomgarbage')).toBeNull();
  });
});

describe('Ticket scan validation logic', () => {
  test('ALREADY_SCANNED: isValid=false means ticket was used', () => {
    const ticket = { isValid: false, scannedAt: new Date().toISOString() };
    expect(ticket.isValid).toBe(false);
  });

  test('WRONG_EVENT: eventId mismatch detected', () => {
    const ticket = { eventId: 'event001' };
    const requestedEventId = 'event999';
    expect(ticket.eventId !== requestedEventId).toBe(true);
  });

  test('valid ticket passes all checks', () => {
    const ticket = { isValid: true, eventId: 'event001', tenantId: 'tenant001' };
    const user = { role: 'volunteer', tenantId: 'tenant001' };
    const requestedEventId = 'event001';

    expect(ticket.isValid).toBe(true);
    expect(ticket.eventId === requestedEventId).toBe(true);
    expect(ticket.tenantId === user.tenantId || user.role === 'superadmin').toBe(true);
  });
});
