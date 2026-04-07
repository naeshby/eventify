const { generateTicketId } = require('../utils/ticketIdGenerator');

describe('Ticket ID generator', () => {
  test('generates ID matching expected format', () => {
    const id = generateTicketId('abc123xyz');
    expect(id).toMatch(/^EVT-[A-Z0-9]{6}-\d+-[A-Z0-9]{4}$/);
  });

  test('prefix is uppercased first 6 chars of eventId', () => {
    const id = generateTicketId('abc123xyz');
    expect(id.startsWith('EVT-ABC123')).toBe(true);
  });

  test('works with short eventId', () => {
    const id = generateTicketId('ab');
    expect(id).toMatch(/^EVT-[A-Z0-9]{6}-\d+-[A-Z0-9]{4}$/);
  });

  test('works with no eventId', () => {
    const id = generateTicketId();
    expect(id).toMatch(/^EVT-[A-Z0-9]{6}-\d+-[A-Z0-9]{4}$/);
  });

  test('two IDs generated in sequence are unique', () => {
    const id1 = generateTicketId('event1');
    const id2 = generateTicketId('event1');
    expect(id1).not.toBe(id2);
  });

  test('special chars in eventId are sanitised', () => {
    const id = generateTicketId('ev!@#$%');
    expect(id).toMatch(/^EVT-[A-Z0-9X]{6}-\d+-[A-Z0-9]{4}$/);
  });
});
