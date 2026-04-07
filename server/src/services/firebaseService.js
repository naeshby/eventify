const admin = require('firebase-admin');

let db, storage, auth;

function initFirebase() {
  if (admin.apps.length) return;

  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    : undefined;

  if (process.env.NODE_ENV === 'test') {
    // In test mode, skip real Firebase init
    return;
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      privateKey,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    }),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
}

function getDb() {
  if (!db) {
    initFirebase();
    if (admin.apps.length) db = admin.firestore();
  }
  return db;
}

function getAuth() {
  if (!auth) {
    initFirebase();
    if (admin.apps.length) auth = admin.auth();
  }
  return auth;
}

function getStorage() {
  if (!storage) {
    initFirebase();
    if (admin.apps.length) storage = admin.storage();
  }
  return storage;
}

/**
 * Verify a Firebase ID token and return decoded claims
 * @param {string} idToken
 */
async function verifyIdToken(idToken) {
  const authInstance = getAuth();
  return authInstance.verifyIdToken(idToken);
}

/**
 * Get a user by UID from Firebase Auth
 * @param {string} uid
 */
async function getFirebaseUser(uid) {
  const authInstance = getAuth();
  return authInstance.getUser(uid);
}

/**
 * Upsert a user document in Firestore
 */
async function upsertUser({ uid, email, displayName, phone, role, tenantId, photoUrl }) {
  const firestore = getDb();
  const userRef = firestore.collection('users').doc(uid);
  const existing = await userRef.get();

  if (existing.exists) {
    await userRef.update({ lastLogin: admin.firestore.FieldValue.serverTimestamp() });
    return existing.data();
  }

  const userData = {
    uid,
    email: email || '',
    displayName: displayName || '',
    phone: phone || '',
    role: role || 'attendee',
    tenantId: tenantId || '',
    photoUrl: photoUrl || '',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    lastLogin: admin.firestore.FieldValue.serverTimestamp(),
  };

  await userRef.set(userData);
  return userData;
}

module.exports = { getDb, getAuth, getStorage, verifyIdToken, getFirebaseUser, upsertUser, admin };
