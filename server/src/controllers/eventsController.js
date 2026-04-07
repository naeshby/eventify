const { getDb, admin } = require('../services/firebaseService');
const { v4: uuidv4 } = require('crypto');

function generateId() {
  return require('crypto').randomBytes(10).toString('hex');
}

// GET /api/events
async function listEvents(req, res, next) {
  try {
    const db = getDb();
    const { tenantSlug, tag, limit = 20 } = req.query;
    let query = db.collection('events').where('status', '==', 'published');

    if (tenantSlug) {
      const tenantSnap = await db.collection('tenants').where('slug', '==', tenantSlug).limit(1).get();
      if (!tenantSnap.empty) {
        query = query.where('tenantId', '==', tenantSnap.docs[0].id);
      }
    }

    if (tag) {
      query = query.where('tags', 'array-contains', tag);
    }

    query = query.orderBy('date', 'asc').limit(parseInt(limit));
    const snap = await query.get();
    const events = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ events });
  } catch (err) {
    next(err);
  }
}

// GET /api/events/:id
async function getEvent(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('events').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Event not found' });
    res.json({ event: { id: doc.id, ...doc.data() } });
  } catch (err) {
    next(err);
  }
}

// POST /api/events
async function createEvent(req, res, next) {
  try {
    const db = getDb();
    const { title, description, date, endDate, venue, capacity, ticketTypes, bannerUrl, tags } = req.body;

    const ticketTypesWithIds = (ticketTypes || []).map(tt => ({
      id: generateId(),
      name: tt.name,
      price: parseFloat(tt.price),
      quantityAvailable: parseInt(tt.quantityAvailable),
      quantitySold: 0,
    }));

    const eventData = {
      tenantId: req.user.tenantId,
      title,
      description: description || '',
      date,
      endDate: endDate || '',
      venue,
      capacity: parseInt(capacity),
      ticketTypes: ticketTypesWithIds,
      bannerUrl: bannerUrl || '',
      organiserUid: req.user.uid,
      status: 'draft',
      tags: tags || [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const ref = await db.collection('events').add(eventData);
    res.status(201).json({ event: { id: ref.id, ...eventData } });
  } catch (err) {
    next(err);
  }
}

// PUT /api/events/:id
async function updateEvent(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('events').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Event not found' });

    const event = doc.data();
    if (event.tenantId !== req.user.tenantId && req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const allowed = ['title', 'description', 'date', 'endDate', 'venue', 'capacity', 'ticketTypes', 'bannerUrl', 'tags'];
    const updates = {};
    allowed.forEach(key => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });
    updates.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await db.collection('events').doc(req.params.id).update(updates);
    res.json({ event: { id: req.params.id, ...event, ...updates } });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/events/:id
async function deleteEvent(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('events').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Event not found' });

    const event = doc.data();
    if (event.tenantId !== req.user.tenantId && req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    await db.collection('events').doc(req.params.id).update({
      status: 'closed',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.json({ message: 'Event closed successfully' });
  } catch (err) {
    next(err);
  }
}

// POST /api/events/:id/publish
async function publishEvent(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('events').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Event not found' });

    const event = doc.data();
    if (event.tenantId !== req.user.tenantId && req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const newStatus = event.status === 'published' ? 'draft' : 'published';
    await db.collection('events').doc(req.params.id).update({
      status: newStatus,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.json({ message: `Event ${newStatus}`, status: newStatus });
  } catch (err) {
    next(err);
  }
}

module.exports = { listEvents, getEvent, createEvent, updateEvent, deleteEvent, publishEvent };
