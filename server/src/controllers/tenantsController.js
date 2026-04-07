const { getDb, admin } = require('../services/firebaseService');

// GET /api/tenants
async function listTenants(req, res, next) {
  try {
    const db = getDb();
    const snap = await db.collection('tenants').orderBy('createdAt', 'desc').get();
    const tenants = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ tenants });
  } catch (err) {
    next(err);
  }
}

// GET /api/tenants/:id
async function getTenant(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('tenants').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Tenant not found' });
    res.json({ tenant: { id: doc.id, ...doc.data() } });
  } catch (err) {
    next(err);
  }
}

// POST /api/tenants
async function createTenant(req, res, next) {
  try {
    const db = getDb();
    const { collegeName, slug, adminUid, logoUrl, plan = 'free' } = req.body;

    if (!collegeName || !slug) {
      return res.status(400).json({ error: 'collegeName and slug required' });
    }

    // Check slug uniqueness
    const existing = await db.collection('tenants').where('slug', '==', slug).limit(1).get();
    if (!existing.empty) {
      return res.status(409).json({ error: 'Slug already taken' });
    }

    const tenantData = {
      collegeName,
      slug,
      logoUrl: logoUrl || '',
      adminUid: adminUid || '',
      plan,
      isActive: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const ref = await db.collection('tenants').add(tenantData);

    // Update the admin user's tenantId if provided
    if (adminUid) {
      await db.collection('users').doc(adminUid).update({
        tenantId: ref.id,
        role: 'admin',
      });
    }

    res.status(201).json({ tenant: { id: ref.id, ...tenantData } });
  } catch (err) {
    next(err);
  }
}

// PUT /api/tenants/:id
async function updateTenant(req, res, next) {
  try {
    const db = getDb();
    const { collegeName, logoUrl, plan } = req.body;
    const updates = {};
    if (collegeName) updates.collegeName = collegeName;
    if (logoUrl) updates.logoUrl = logoUrl;
    if (plan) updates.plan = plan;
    updates.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await db.collection('tenants').doc(req.params.id).update(updates);
    res.json({ message: 'Tenant updated' });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/tenants/:id/suspend
async function suspendTenant(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('tenants').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Tenant not found' });

    const newState = !doc.data().isActive;
    await db.collection('tenants').doc(req.params.id).update({ isActive: newState });
    res.json({ message: newState ? 'Tenant activated' : 'Tenant suspended', isActive: newState });
  } catch (err) {
    next(err);
  }
}

module.exports = { listTenants, getTenant, createTenant, updateTenant, suspendTenant };
