const { getDb, admin } = require('../services/firebaseService');
const { decodeQRData } = require('../services/qrService');

// GET /api/tickets/my
async function getMyTickets(req, res, next) {
  try {
    const db = getDb();
    const snap = await db.collection('tickets')
      .where('attendeeUid', '==', req.user.uid)
      .orderBy('createdAt', 'desc')
      .get();

    const tickets = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ tickets });
  } catch (err) {
    next(err);
  }
}

// GET /api/tickets/:ticketId
async function getTicket(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('tickets').doc(req.params.ticketId).get();
    if (!doc.exists) return res.status(404).json({ error: 'Ticket not found' });

    const ticket = doc.data();
    if (ticket.attendeeUid !== req.user.uid && !['volunteer', 'organiser', 'admin', 'superadmin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ ticket: { id: doc.id, ...ticket } });
  } catch (err) {
    next(err);
  }
}

// POST /api/tickets/scan
async function scanTicket(req, res, next) {
  try {
    const { qrData, eventId } = req.body;
    const db = getDb();

    // Decode QR payload
    const payload = decodeQRData(qrData);
    if (!payload || !payload.ticketId) {
      return res.status(400).json({ error: 'INVALID_TICKET', message: 'Invalid QR code' });
    }

    const ticketDoc = await db.collection('tickets').doc(payload.ticketId).get();
    if (!ticketDoc.exists) {
      return res.status(404).json({ error: 'INVALID_TICKET', message: 'Ticket not found' });
    }

    const ticket = ticketDoc.data();

    // Check same event
    if (ticket.eventId !== eventId) {
      return res.status(400).json({ error: 'WRONG_EVENT', message: 'This ticket is for a different event' });
    }

    // Check already scanned
    if (!ticket.isValid) {
      return res.status(409).json({
        error: 'ALREADY_SCANNED',
        message: 'This ticket has already been checked in',
        scannedAt: ticket.scannedAt,
      });
    }

    // Check tenant
    if (ticket.tenantId !== req.user.tenantId && req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'ACCESS_DENIED', message: 'Ticket belongs to a different organisation' });
    }

    const now = admin.firestore.FieldValue.serverTimestamp();

    // Mark ticket as scanned
    await db.collection('tickets').doc(payload.ticketId).update({
      isValid: false,
      scannedAt: now,
      scannedBy: req.user.uid,
    });

    // Update registration
    await db.collection('registrations').doc(ticket.registrationId).update({
      checkedIn: true,
      checkedInAt: now,
      checkedInBy: req.user.uid,
    });

    res.json({
      success: true,
      attendeeName: ticket.attendeeName,
      ticketTypeName: ticket.ticketTypeName,
      eventTitle: ticket.eventTitle,
      ticketId: payload.ticketId,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMyTickets, getTicket, scanTicket };
