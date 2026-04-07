import { QRCodeSVG } from 'qrcode.react';
import { formatDate } from '../../utils/dateHelpers';
import { formatINR } from '../../utils/formatCurrency';
import Badge from '../ui/Badge';

export function QRDisplay({ qrData, size = 180 }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="bg-white p-3 rounded-xl">
        <QRCodeSVG value={qrData} size={size} fgColor="#03071e" bgColor="#ffffff" level="H" />
      </div>
      <p className="text-brand-500 text-xs text-center">Show this at the venue entrance</p>
    </div>
  );
}

export function TicketCard({ ticket }) {
  function downloadQR() {
    const svg = document.getElementById(`qr-${ticket.id}`);
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    canvas.width = 300; canvas.height = 300;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 300, 300);
      ctx.drawImage(img, 0, 0, 300, 300);
      const a = document.createElement('a');
      a.download = `ticket-${ticket.id}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  }

  return (
    <div className="bg-brand-900 border border-brand-800 rounded-2xl overflow-hidden">
      <div className="bg-gradient-to-r from-brand-800 to-brand-900 px-5 py-4 border-b border-brand-700">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-heading font-bold text-white text-base">{ticket.eventTitle}</h3>
            <p className="text-brand-300 text-xs mt-1">{formatDate(ticket.eventDate)}</p>
            <p className="text-brand-400 text-xs">{ticket.eventVenue}</p>
          </div>
          <Badge status={ticket.isValid ? 'upcoming' : 'closed'} />
        </div>
      </div>
      <div className="p-5 flex flex-col sm:flex-row items-center gap-5">
        <div className="bg-white p-2 rounded-xl shrink-0">
          <QRCodeSVG id={`qr-${ticket.id}`} value={ticket.qrData} size={120} fgColor="#03071e" bgColor="#ffffff" level="H" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-brand-400">Ticket type</span>
              <span className="text-white font-medium">{ticket.ticketTypeName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-400">Status</span>
              <span className={ticket.isValid ? 'text-green-400' : 'text-red-400'}>
                {ticket.isValid ? 'Valid' : 'Used'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-400">Ticket ID</span>
              <span className="text-brand-200 font-mono text-xs">{ticket.id}</span>
            </div>
          </div>
          <button
            onClick={downloadQR}
            className="mt-4 w-full text-xs font-semibold text-brand-300 border border-brand-700 hover:border-brand-500 hover:text-brand-100 py-2 rounded-lg transition-all"
          >
            Download QR
          </button>
        </div>
      </div>
    </div>
  );
}
