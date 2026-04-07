const { getStorage } = require('./firebaseService');
const path = require('path');

/**
 * Upload a file buffer to Firebase Storage
 * @param {Buffer} buffer
 * @param {string} destination - path in bucket e.g. 'banners/event123.jpg'
 * @param {string} contentType
 * @returns {string} public URL
 */
async function uploadFile(buffer, destination, contentType = 'image/jpeg') {
  const bucket = getStorage().bucket();
  const file = bucket.file(destination);

  await file.save(buffer, {
    metadata: { contentType },
    resumable: false,
  });

  await file.makePublic();
  return `https://storage.googleapis.com/${bucket.name}/${destination}`;
}

/**
 * Delete a file from Firebase Storage
 */
async function deleteFile(destination) {
  const bucket = getStorage().bucket();
  await bucket.file(destination).delete({ ignoreNotFound: true });
}

module.exports = { uploadFile, deleteFile };
