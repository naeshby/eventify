const nodemailer = require('nodemailer');
const { generateQRBuffer, generateQRDataURL } = require('./qrService');

function getTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
}

function confirmationTemplate({ attendeeName, eventTitle, eventDate, eventVenue, ticketTypeName, amountPaid, ticketId, qrDataURL, clientUrl }) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="580" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;max-width:580px;">
        <tr>
          <td style="background:#03071e;padding:28px 32px;text-align:center;">
            <h1 style="color:#d00000;margin:0;font-size:28px;letter-spacing:2px;">SMARTSTAMP</h1>
            <p style="color:#faa307;margin:6px 0 0;font-size:13px;">Your ticket is confirmed!</p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <h2 style="color:#03071e;font-size:20px;margin:0 0 8px;">Hi ${attendeeName},</h2>
            <p style="color:#555;font-size:15px;line-height:1.6;margin:0 0 24px;">
              Great news! Your registration for <strong style="color:#d00000;">${eventTitle}</strong> is confirmed. 
              Your QR ticket is attached to this email.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#fff5f5;border-left:4px solid #d00000;border-radius:4px;margin-bottom:24px;">
              <tr><td style="padding:20px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding:6px 0;color:#888;font-size:13px;">Event</td>
                    <td style="padding:6px 0;color:#03071e;font-size:13px;font-weight:600;text-align:right;">${eventTitle}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#888;font-size:13px;">Date</td>
                    <td style="padding:6px 0;color:#03071e;font-size:13px;font-weight:600;text-align:right;">${eventDate}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#888;font-size:13px;">Venue</td>
                    <td style="padding:6px 0;color:#03071e;font-size:13px;font-weight:600;text-align:right;">${eventVenue}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#888;font-size:13px;">Ticket Type</td>
                    <td style="padding:6px 0;color:#03071e;font-size:13px;font-weight:600;text-align:right;">${ticketTypeName}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#888;font-size:13px;">Amount Paid</td>
                    <td style="padding:6px 0;color:#d00000;font-size:15px;font-weight:700;text-align:right;">₹${amountPaid}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#888;font-size:13px;">Ticket ID</td>
                    <td style="padding:6px 0;color:#370617;font-size:12px;font-family:monospace;text-align:right;">${ticketId}</td>
                  </tr>
                </table>
              </td></tr>
            </table>
            <div style="text-align:center;margin-bottom:24px;">
              <p style="color:#555;font-size:13px;margin:0 0 12px;">Show this QR code at the venue entrance</p>
              <img src="cid:ticket-qr" alt="QR Code" style="width:200px;height:200px;border:2px solid #f48c06;border-radius:8px;" />
            </div>
            <div style="text-align:center;margin-bottom:24px;">
              <a href="${clientUrl}/my-tickets" style="background:#d00000;color:#ffffff;padding:14px 32px;text-decoration:none;border-radius:8px;font-size:15px;font-weight:600;display:inline-block;">View My Tickets</a>
            </div>
            <p style="color:#aaa;font-size:12px;text-align:center;margin:0;">
              This is an automated email from SmartStamp. Please do not reply.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function reminderTemplate({ attendeeName, eventTitle, eventDate, eventVenue, ticketId, clientUrl }) {
  return `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="580" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;max-width:580px;">
        <tr>
          <td style="background:#03071e;padding:28px 32px;text-align:center;">
            <h1 style="color:#d00000;margin:0;font-size:28px;letter-spacing:2px;">SMARTSTAMP</h1>
            <p style="color:#faa307;margin:6px 0 0;font-size:13px;">Event reminder — tomorrow!</p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <h2 style="color:#03071e;margin:0 0 12px;">Hi ${attendeeName},</h2>
            <p style="color:#555;font-size:15px;line-height:1.6;">
              Just a reminder that <strong style="color:#d00000;">${eventTitle}</strong> is happening <strong>tomorrow</strong>!
            </p>
            <p style="color:#555;font-size:14px;"><strong>Date:</strong> ${eventDate}<br><strong>Venue:</strong> ${eventVenue}</p>
            <p style="color:#555;font-size:14px;">Your Ticket ID: <code style="background:#fff5f5;padding:2px 6px;border-radius:4px;color:#d00000;">${ticketId}</code></p>
            <div style="text-align:center;margin:24px 0;">
              <a href="${clientUrl}/my-tickets" style="background:#d00000;color:#fff;padding:14px 32px;text-decoration:none;border-radius:8px;font-size:15px;font-weight:600;display:inline-block;">View My Ticket</a>
            </div>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function paymentFailedTemplate({ attendeeName, eventTitle, clientUrl, eventId }) {
  return `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="580" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;max-width:580px;">
        <tr><td style="background:#03071e;padding:28px 32px;text-align:center;">
          <h1 style="color:#d00000;margin:0;font-size:28px;">SMARTSTAMP</h1>
        </td></tr>
        <tr><td style="padding:32px;">
          <h2 style="color:#03071e;">Hi ${attendeeName},</h2>
          <p style="color:#555;font-size:15px;">Your payment for <strong>${eventTitle}</strong> was unsuccessful. No amount has been deducted.</p>
          <div style="text-align:center;margin:24px 0;">
            <a href="${clientUrl}/events/${eventId}" style="background:#d00000;color:#fff;padding:14px 32px;text-decoration:none;border-radius:8px;font-size:15px;font-weight:600;display:inline-block;">Try Again</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/**
 * Send registration confirmation email with QR code attachment
 */
async function sendConfirmationEmail({ to, attendeeName, eventTitle, eventDate, eventVenue, ticketTypeName, amountPaid, ticketId, qrData }) {
  const transporter = getTransporter();
  const qrBuffer = await generateQRBuffer(qrData);
  const qrDataURL = await generateQRDataURL(qrData);
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  await transporter.sendMail({
    from: `"SmartStamp" <${process.env.GMAIL_USER}>`,
    to,
    subject: `Your ticket for ${eventTitle} is confirmed!`,
    html: confirmationTemplate({ attendeeName, eventTitle, eventDate, eventVenue, ticketTypeName, amountPaid, ticketId, qrDataURL, clientUrl }),
    attachments: [{
      filename: 'ticket-qr.png',
      content: qrBuffer,
      cid: 'ticket-qr',
    }],
  });
}

/**
 * Send event reminder email
 */
async function sendReminderEmail({ to, attendeeName, eventTitle, eventDate, eventVenue, ticketId }) {
  const transporter = getTransporter();
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  await transporter.sendMail({
    from: `"SmartStamp" <${process.env.GMAIL_USER}>`,
    to,
    subject: `Reminder: ${eventTitle} is tomorrow!`,
    html: reminderTemplate({ attendeeName, eventTitle, eventDate, eventVenue, ticketId, clientUrl }),
  });
}

/**
 * Send payment failure email
 */
async function sendPaymentFailedEmail({ to, attendeeName, eventTitle, eventId }) {
  const transporter = getTransporter();
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  await transporter.sendMail({
    from: `"SmartStamp" <${process.env.GMAIL_USER}>`,
    to,
    subject: `Payment unsuccessful — ${eventTitle}`,
    html: paymentFailedTemplate({ attendeeName, eventTitle, clientUrl, eventId }),
  });
}

module.exports = { sendConfirmationEmail, sendReminderEmail, sendPaymentFailedEmail };
