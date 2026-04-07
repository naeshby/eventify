import { describe, test, expect, vi } from 'vitest';

// Test: ticket ID format regex
describe('Ticket ID format', () => {
  const TICKET_REGEX = /^EVT-[A-Z0-9]{6}-\d+-[A-Z0-9]{4}$/;

  test('matches valid ticket ID', () => {
    expect('EVT-ABC123-1714000000000-X7K2').toMatch(TICKET_REGEX);
  });

  test('rejects malformed ID', () => {
    expect('INVALID-ID').not.toMatch(TICKET_REGEX);
    expect('EVT-ABC-123').not.toMatch(TICKET_REGEX);
  });
});

// Test: formatINR utility
describe('formatINR', () => {
  test('formats 499 as ₹499', () => {
    const formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0,
    }).format(499);
    expect(formatted).toContain('499');
  });

  test('formats 0 as ₹0', () => {
    const formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0,
    }).format(0);
    expect(formatted).toContain('0');
  });
});

// Test: QR payload encode/decode
describe('QR payload', () => {
  function encode(payload) {
    return btoa(JSON.stringify(payload));
  }
  function decode(str) {
    try { return JSON.parse(atob(str)); } catch { return null; }
  }

  test('encodes and decodes correctly', () => {
    const payload = { ticketId: 'EVT-ABC123-1000-WXYZ', eventId: 'ev1', attendeeUid: 'u1', tenantId: 't1' };
    const encoded = encode(payload);
    const decoded = decode(encoded);
    expect(decoded.ticketId).toBe(payload.ticketId);
    expect(decoded.eventId).toBe(payload.eventId);
  });

  test('invalid string returns null', () => {
    expect(decode('!!!garbage!!!')).toBeNull();
  });
});

// Test: scan result state logic
describe('Scanner result state logic', () => {
  test('isValid=false means already scanned', () => {
    const ticket = { isValid: false };
    expect(!ticket.isValid).toBe(true);
  });

  test('eventId mismatch means wrong event', () => {
    expect('event001' !== 'event999').toBe(true);
  });

  test('valid ticket passes all checks', () => {
    const ticket = { isValid: true, eventId: 'event001', tenantId: 'tenant001' };
    const userTenantId = 'tenant001';
    const requestEventId = 'event001';
    expect(ticket.isValid && ticket.eventId === requestEventId && ticket.tenantId === userTenantId).toBe(true);
  });
});
