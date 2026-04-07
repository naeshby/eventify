const { getDb, admin } = require('../services/firebaseService');
const { createOrder, verifySignature } = require('../services/razorpayService');
const { generateTicketId } = require('../utils/ticketIdGenerator');
const { generateQRData } = require('../services/qrService');
const { sendConfirmationEmail } = require('../services/emailService');
const logger = require('../utils/logger');

// POST /api/payments/create-order
async function createPaymentOrder(req, res, next) {
  try {
    const { eventId, ticketTypeId, quantity = 1 } = req.body;
    if (!eventId || !ticketTypeId) {
      return res.status(400).json({ error: 'eventId and ticketTypeId required' });
    }

    const db = getDb();
    const eventDoc = await db.collection('events').doc(eventId).get();
    if (!eventDoc.exists) return res.status(404).json({ error: 'Event not found' });

    const event = eventDoc.data();
    const ticketType = event.ticketTypes.find(tt => tt.id === ticketTypeId);
    if (!ticketType) return res.status(404).json({ error: 'Ticket type not found' });
    if (ticketType.quantityAvailable - ticketType.quantitySold < quantity) {
      return res.status(400).json({ error: 'Not enough tickets available' });
    }

    const totalAmount = ticketType.price * quantity;
    const order = await createOrder(totalAmount, {
      eventId,
      ticketTypeId,
      attendeeUid: req.user.uid,
      tenantId: event.tenantId,
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
      eventTitle: event.title,
      ticketTypeName: ticketType.name,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/payments/verify
async function verifyPayment(req, res, next) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      eventId,
      ticketTypeId,
      attendeeDetails,
    } = req.body;

    // Verify signature
    const isValid = verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!isValid) {
      return res.status(400).json({ error: 'Payment verification failed. Invalid signature.' });
    }

    const db = getDb();
    const eventDoc = await db.collection('events').doc(eventId).get();
    if (!eventDoc.exists) return res.status(404).json({ error: 'Event not found' });

    const event = eventDoc.data();
    const ticketType = event.ticketTypes.find(tt => tt.id === ticketTypeId);
    if (!ticketType) return res.status(404).json({ error: 'Ticket type not found' });

    const ticketId = generateTicketId(eventId);
    const qrData = generateQRData({
      ticketId,
      eventId,
      attendeeUid: req.user.uid,
      tenantId: event.tenantId,
    });

    // Write registration
    const regRef = db.collection('registrations').doc(ticketId);
    const registration = {
      id: ticketId,
      eventId,
      tenantId: event.tenantId,
      attendeeUid: req.user.uid,
      attendeeName: attendeeDetails?.name || req.user.displayName || '',
      attendeeEmail: attendeeDetails?.email || req.user.email || '',
      attendeePhone: attendeeDetails?.phone || '',
      college: attendeeDetails?.college || '',
      ticketTypeId,
      ticketTypeName: ticketType.name,
      amountPaid: ticketType.price,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: 'paid',
      qrData,
      ticketId,
      checkedIn: false,
      checkedInAt: null,
      checkedInBy: null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    await regRef.set(registration);

    // Write ticket (denormalised for fast QR lookup)
    const ticketRef = db.collection('tickets').doc(ticketId);
    await ticketRef.set({
      id: ticketId,
      registrationId: ticketId,
      eventId,
      tenantId: event.tenantId,
      attendeeUid: req.user.uid,
      attendeeName: attendeeDetails?.name || req.user.displayName || '',
      ticketTypeName: ticketType.name,
      eventTitle: event.title,
      eventDate: event.date,
      eventVenue: event.venue,
      qrData,
      isValid: true,
      scannedAt: null,
      scannedBy: null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Update ticket quantity sold
    const updatedTypes = event.ticketTypes.map(tt =>
      tt.id === ticketTypeId ? { ...tt, quantitySold: (tt.quantitySold || 0) + 1 } : tt
    );
    await db.collection('events').doc(eventId).update({ ticketTypes: updatedTypes });

    // Send confirmation email (non-blocking)
    sendConfirmationEmail({
      to: attendeeDetails?.email || req.user.email,
      attendeeName: attendeeDetails?.name || req.user.displayName || 'Attendee',
      eventTitle: event.title,
      eventDate: event.date,
      eventVenue: event.venue,
      ticketTypeName: ticketType.name,
      amountPaid: ticketType.price,
      ticketId,
      qrData,
    }).catch(err => logger.error('Failed to send confirmation email:', err.message));

    res.json({ success: true, ticketId, qrData, registration });
  } catch (err) {
    next(err);
  }
}

module.exports = { createPaymentOrder, verifyPayment };
