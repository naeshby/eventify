const jwt = require('jsonwebtoken');
const { verifyIdToken, upsertUser, getDb } = require('../services/firebaseService');

function signJWT(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRY || '7d' });
}

async function getUserDoc(uid) {
  const db = getDb();
  const snap = await db.collection('users').doc(uid).get();
  return snap.exists ? snap.data() : null;
}

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { idToken, displayName, tenantId } = req.body;
    if (!idToken) return res.status(400).json({ error: 'idToken required' });

    const decoded = await verifyIdToken(idToken);
    const user = await upsertUser({
      uid: decoded.uid,
      email: decoded.email || '',
      displayName: displayName || decoded.name || '',
      role: 'attendee',
      tenantId: tenantId || '',
      photoUrl: decoded.picture || '',
    });

    const token = signJWT({
      uid: decoded.uid,
      email: decoded.email,
      role: user.role || 'attendee',
      tenantId: user.tenantId || '',
      displayName: user.displayName || '',
    });

    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: 'idToken required' });

    const decoded = await verifyIdToken(idToken);
    let user = await getUserDoc(decoded.uid);

    if (!user) {
      user = await upsertUser({
        uid: decoded.uid,
        email: decoded.email || '',
        displayName: decoded.name || '',
        role: 'attendee',
        tenantId: '',
        photoUrl: decoded.picture || '',
      });
    } else {
      const db = getDb();
      const { admin } = require('../services/firebaseService');
      await db.collection('users').doc(decoded.uid).update({
        lastLogin: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    const token = signJWT({
      uid: decoded.uid,
      email: decoded.email || user.email,
      role: user.role || 'attendee',
      tenantId: user.tenantId || '',
      displayName: user.displayName || '',
    });

    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/google
async function googleAuth(req, res, next) {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: 'idToken required' });

    const decoded = await verifyIdToken(idToken);
    const user = await upsertUser({
      uid: decoded.uid,
      email: decoded.email || '',
      displayName: decoded.name || '',
      role: 'attendee',
      tenantId: '',
      photoUrl: decoded.picture || '',
    });

    const existingUser = await getUserDoc(decoded.uid);
    const finalUser = existingUser || user;

    const token = signJWT({
      uid: decoded.uid,
      email: decoded.email,
      role: finalUser.role || 'attendee',
      tenantId: finalUser.tenantId || '',
      displayName: finalUser.displayName || '',
    });

    res.json({ token, user: finalUser });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/phone-verify
async function phoneVerify(req, res, next) {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: 'idToken required' });

    const decoded = await verifyIdToken(idToken);
    let user = await getUserDoc(decoded.uid);

    if (!user) {
      user = await upsertUser({
        uid: decoded.uid,
        email: decoded.email || '',
        displayName: decoded.name || '',
        phone: decoded.phone_number || '',
        role: 'attendee',
        tenantId: '',
        photoUrl: '',
      });
    }

    const token = signJWT({
      uid: decoded.uid,
      email: user.email || '',
      role: user.role || 'attendee',
      tenantId: user.tenantId || '',
      displayName: user.displayName || '',
    });

    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res, next) {
  try {
    const user = await getUserDoc(req.user.uid);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, googleAuth, phoneVerify, getMe };
