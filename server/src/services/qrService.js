const QRCode = require('qrcode');

/**
 * Generate QR data string from ticket info
 */
function generateQRData({ ticketId, eventId, attendeeUid, tenantId }) {
  const payload = { ticketId, eventId, attendeeUid, tenantId, issuedAt: Date.now() };
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

/**
 * Decode QR data string back to object
 */
function decodeQRData(qrData) {
  try {
    return JSON.parse(Buffer.from(qrData, 'base64').toString());
  } catch {
    return null;
  }
}

/**
 * Generate a QR code PNG buffer
 * @param {string} data - QR payload string
 * @returns {Buffer}
 */
async function generateQRBuffer(data) {
  return QRCode.toBuffer(data, {
    width: 300,
    margin: 2,
    color: { dark: '#03071e', light: '#ffffff' },
  });
}

/**
 * Generate a QR code as base64 data URL for embedding in HTML emails
 */
async function generateQRDataURL(data) {
  return QRCode.toDataURL(data, {
    width: 300,
    margin: 2,
    color: { dark: '#03071e', light: '#ffffff' },
  });
}

module.exports = { generateQRData, decodeQRData, generateQRBuffer, generateQRDataURL };
