const { getDb } = require('../services/firebaseService');

// GET /api/registrations/event/:eventId
async function getEventRegistrations(req, res, next) {
  try {
    const db = getDb();
    const { eventId } = req.params;
    const { status, page = 1, limit = 50 } = req.query;

    let query = db.collection('registrations')
      .where('eventId', '==', eventId)
      .where('paymentStatus', '==', 'paid')
      .orderBy('createdAt', 'desc');

    if (status === 'checked-in') {
      query = db.collection('registrations')
        .where('eventId', '==', eventId)
        .where('checkedIn', '==', true)
        .orderBy('createdAt', 'desc');
    }

    const snap = await query.limit(parseInt(limit)).get();
    const registrations = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    // Verify tenant ownership
    if (registrations.length > 0 && registrations[0].tenantId !== req.user.tenantId && req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ registrations, total: registrations.length });
  } catch (err) {
    next(err);
  }
}

// GET /api/registrations/export/:eventId  — returns CSV
async function exportRegistrations(req, res, next) {
  try {
    const db = getDb();
    const snap = await db.collection('registrations')
      .where('eventId', '==', req.params.eventId)
      .where('paymentStatus', '==', 'paid')
      .orderBy('createdAt', 'desc')
      .get();

    const rows = snap.docs.map(d => d.data());

    if (rows.length > 0 && rows[0].tenantId !== req.user.tenantId && req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const headers = ['ticketId', 'attendeeName', 'attendeeEmail', 'attendeePhone', 'college', 'ticketTypeName', 'amountPaid', 'checkedIn', 'createdAt'];
    const csvRows = [
      headers.join(','),
      ...rows.map(r => headers.map(h => {
        const val = r[h] ?? '';
        return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
      }).join(',')),
    ];

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="registrations-${req.params.eventId}.csv"`);
    res.send(csvRows.join('\n'));
  } catch (err) {
    next(err);
  }
}

module.exports = { getEventRegistrations, exportRegistrations };
