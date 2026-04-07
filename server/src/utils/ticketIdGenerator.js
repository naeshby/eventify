/**
 * Generate a unique ticket ID
 * Format: EVT-{eventId[0:6].toUpperCase()}-{timestamp}-{random4}
 * Example: EVT-ABC123-1714000000000-X7K2
 */
function generateTicketId(eventId = 'EVNT00') {
  const raw = (eventId + 'XXXXXX').slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
  return `EVT-${raw}-${timestamp}-${random}`;
}

module.exports = { generateTicketId };
