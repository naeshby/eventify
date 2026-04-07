const { getDb, admin } = require('../services/firebaseService');

// GET /api/users
async function listUsers(req, res, next) {
  try {
    const db = getDb();
    const tenantId = req.user.role === 'superadmin' ? null : req.user.tenantId;
    let query = db.collection('users').orderBy('createdAt', 'desc');
    if (tenantId) query = query.where('tenantId', '==', tenantId);

    const snap = await query.limit(100).get();
    const users = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

// GET /api/users/:uid
async function getUser(req, res, next) {
  try {
    const db = getDb();
    const doc = await db.collection('users').doc(req.params.uid).get();
    if (!doc.exists) return res.status(404).json({ error: 'User not found' });
    res.json({ user: { id: doc.id, ...doc.data() } });
  } catch (err) {
    next(err);
  }
}

// PUT /api/users/:uid/role
async function updateRole(req, res, next) {
  try {
    const db = getDb();
    const { role } = req.body;
    const allowed = ['attendee', 'organiser', 'volunteer', 'admin'];
    if (!allowed.includes(role)) {
      return res.status(400).json({ error: `Role must be one of: ${allowed.join(', ')}` });
    }

    await db.collection('users').doc(req.params.uid).update({
      role,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.json({ message: 'Role updated', role });
  } catch (err) {
    next(err);
  }
}

// PUT /api/users/profile — update own profile
async function updateProfile(req, res, next) {
  try {
    const db = getDb();
    const { displayName, phone, college } = req.body;
    const updates = {};
    if (displayName) updates.displayName = displayName;
    if (phone) updates.phone = phone;
    if (college) updates.college = college;
    updates.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await db.collection('users').doc(req.user.uid).update(updates);
    res.json({ message: 'Profile updated' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listUsers, getUser, updateRole, updateProfile };
