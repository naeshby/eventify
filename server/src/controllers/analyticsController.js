const { getDb } = require('../services/firebaseService');

// GET /api/analytics/overview
async function getOverview(req, res, next) {
  try {
    const db = getDb();
    const tenantId = req.user.role === 'superadmin' ? null : req.user.tenantId;

    let regQuery = db.collection('registrations').where('paymentStatus', '==', 'paid');
    let eventQuery = db.collection('events').where('status', '==', 'published');

    if (tenantId) {
      regQuery = regQuery.where('tenantId', '==', tenantId);
      eventQuery = eventQuery.where('tenantId', '==', tenantId);
    }

    const [regSnap, eventSnap] = await Promise.all([regQuery.get(), eventQuery.get()]);

    const registrations = regSnap.docs.map(d => d.data());
    const totalRevenue = registrations.reduce((sum, r) => sum + (r.amountPaid || 0), 0);
    const checkedIn = registrations.filter(r => r.checkedIn).length;
    const checkInRate = registrations.length > 0 ? Math.round((checkedIn / registrations.length) * 100) : 0;

    res.json({
      totalRegistrations: registrations.length,
      totalRevenue,
      checkedIn,
      checkInRate,
      activeEvents: eventSnap.size,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/analytics/daily
async function getDailyStats(req, res, next) {
  try {
    const db = getDb();
    const tenantId = req.user.role === 'superadmin' ? null : req.user.tenantId;

    const since = new Date();
    since.setDate(since.getDate() - 14);

    let query = db.collection('registrations')
      .where('paymentStatus', '==', 'paid')
      .where('createdAt', '>=', since);

    if (tenantId) query = query.where('tenantId', '==', tenantId);

    const snap = await query.get();
    const byDate = {};

    snap.docs.forEach(d => {
      const data = d.data();
      const date = data.createdAt?.toDate
        ? data.createdAt.toDate().toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);
      byDate[date] = byDate[date] || { registrations: 0, checkedIn: 0 };
      byDate[date].registrations++;
      if (data.checkedIn) byDate[date].checkedIn++;
    });

    // Fill missing days
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ date: key, registrations: byDate[key]?.registrations || 0, checkedIn: byDate[key]?.checkedIn || 0 });
    }

    res.json({ daily: days });
  } catch (err) {
    next(err);
  }
}

// GET /api/analytics/events
async function getEventStats(req, res, next) {
  try {
    const db = getDb();
    const tenantId = req.user.role === 'superadmin' ? null : req.user.tenantId;

    let query = db.collection('registrations').where('paymentStatus', '==', 'paid');
    if (tenantId) query = query.where('tenantId', '==', tenantId);

    const snap = await query.get();
    const byEvent = {};

    snap.docs.forEach(d => {
      const data = d.data();
      if (!byEvent[data.eventId]) {
        byEvent[data.eventId] = { eventId: data.eventId, revenue: 0, count: 0 };
      }
      byEvent[data.eventId].revenue += data.amountPaid || 0;
      byEvent[data.eventId].count++;
    });

    // Fetch event titles
    const eventIds = Object.keys(byEvent);
    const titles = {};
    if (eventIds.length > 0) {
      await Promise.all(eventIds.map(async id => {
        const doc = await db.collection('events').doc(id).get();
        titles[id] = doc.exists ? doc.data().title : id;
      }));
    }

    const result = Object.values(byEvent).map(e => ({ ...e, eventTitle: titles[e.eventId] || e.eventId }));
    result.sort((a, b) => b.revenue - a.revenue);

    res.json({ events: result });
  } catch (err) {
    next(err);
  }
}

module.exports = { getOverview, getDailyStats, getEventStats };
