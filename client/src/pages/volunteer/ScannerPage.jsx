import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '../../components/layout/PageWrapper';
import Button from '../../components/ui/Button';
import { useOrgEvents } from '../../hooks/useEvents';
import api from '../../services/api';
import toast from 'react-hot-toast';

const RESULT_STATES = { idle: null, valid: 'valid', already: 'already', invalid: 'invalid', wrong: 'wrong' };

export default function ScannerPage() {
  const { events } = useOrgEvents();
  const [selectedEventId, setSelectedEventId] = useState('');
  const [scannerActive, setScannerActive] = useState(false);
  const [manualId, setManualId] = useState('');
  const [result, setResult] = useState(null);
  const [resultState, setResultState] = useState(RESULT_STATES.idle);
  const [scanning, setScanning] = useState(false);
  const [checkedInCount, setCheckedInCount] = useState(0);
  const scannerRef = useRef(null);
  const html5QrRef = useRef(null);

  useEffect(() => {
    return () => { if (html5QrRef.current) html5QrRef.current.stop().catch(() => {}); };
  }, []);

  async function validateQR(qrData) {
    if (!selectedEventId) { toast.error('Select an event first'); return; }
    setScanning(true);
    try {
      const res = await api.post('/tickets/scan', { qrData, eventId: selectedEventId });
      setResult(res.data);
      setResultState(RESULT_STATES.valid);
      setCheckedInCount(c => c + 1);
      toast.success(`✓ Valid — ${res.data.attendeeName}`);
    } catch (err) {
      const errCode = err.response?.data?.error;
      if (errCode === 'ALREADY_SCANNED') setResultState(RESULT_STATES.already);
      else if (errCode === 'WRONG_EVENT') setResultState(RESULT_STATES.wrong);
      else setResultState(RESULT_STATES.invalid);
      setResult(err.response?.data);
    } finally { setScanning(false); }
  }

  async function startScanner() {
    if (!selectedEventId) { toast.error('Select an event first'); return; }
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      html5QrRef.current = new Html5Qrcode('qr-reader');
      await html5QrRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          await html5QrRef.current.stop();
          setScannerActive(false);
          await validateQR(decodedText);
        },
        () => {}
      );
      setScannerActive(true);
    } catch (err) {
      toast.error('Camera access denied or not available');
    }
  }

  async function stopScanner() {
    if (html5QrRef.current) {
      await html5QrRef.current.stop().catch(() => {});
      html5QrRef.current = null;
    }
    setScannerActive(false);
  }

  async function handleManual(e) {
    e.preventDefault();
    if (!manualId.trim()) return;
    // Generate a minimal QR payload for manual entry (ticketId-only lookup)
    const qrData = btoa(JSON.stringify({ ticketId: manualId.trim(), eventId: selectedEventId, attendeeUid: '', tenantId: '' }));
    await validateQR(qrData);
    setManualId('');
  }

  const resultConfig = {
    valid: { bg: 'bg-green-900/40 border-green-700', text: 'text-green-300', icon: '✓', title: 'Valid Ticket' },
    already: { bg: 'bg-yellow-900/40 border-yellow-700', text: 'text-yellow-300', icon: '⚠', title: 'Already Checked In' },
    invalid: { bg: 'bg-red-900/40 border-red-700', text: 'text-red-300', icon: '✗', title: 'Invalid Ticket' },
    wrong: { bg: 'bg-orange-900/40 border-orange-700', text: 'text-orange-300', icon: '⚠', title: 'Wrong Event' },
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="page-title">QR Scanner</h1>
          <p className="page-sub">Validate attendee tickets at venue entry</p>
        </div>
        <div className="bg-brand-800 border border-brand-700 rounded-xl px-4 py-2 text-center">
          <p className="text-brand-400 text-xs">Checked in today</p>
          <p className="text-white font-heading font-bold text-2xl">{checkedInCount}</p>
        </div>
      </div>

      {/* Event selector */}
      <div className="mb-6 max-w-sm">
        <select className="input" value={selectedEventId} onChange={e => { setSelectedEventId(e.target.value); setResult(null); setResultState(null); }}>
          <option value="">Select event to scan for...</option>
          {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Camera scanner */}
        <div className="bg-brand-900 border border-brand-800 rounded-2xl p-5">
          <h2 className="font-heading font-semibold text-white mb-4">Camera Scanner</h2>
          <div id="qr-reader" className="w-full rounded-xl overflow-hidden mb-4" style={{ minHeight: scannerActive ? 280 : 0 }} />
          {!scannerActive && (
            <div className="w-full h-48 bg-brand-800 rounded-xl flex flex-col items-center justify-center mb-4 border-2 border-dashed border-brand-700">
              <div className="text-4xl mb-2 opacity-40">📷</div>
              <p className="text-brand-500 text-sm">Camera preview will appear here</p>
            </div>
          )}
          <div className="flex gap-3">
            {!scannerActive ? (
              <Button onClick={startScanner} disabled={!selectedEventId} className="flex-1">Start Camera</Button>
            ) : (
              <Button variant="danger" onClick={stopScanner} className="flex-1">Stop Camera</Button>
            )}
          </div>
        </div>

        {/* Manual entry + result */}
        <div className="space-y-4">
          <div className="bg-brand-900 border border-brand-800 rounded-2xl p-5">
            <h2 className="font-heading font-semibold text-white mb-4">Manual Entry</h2>
            <form onSubmit={handleManual} className="flex gap-3">
              <input
                className="input flex-1"
                placeholder="Enter Ticket ID..."
                value={manualId}
                onChange={e => setManualId(e.target.value)}
              />
              <Button type="submit" loading={scanning} disabled={!selectedEventId || !manualId.trim()} className="shrink-0 px-4">
                Validate
              </Button>
            </form>
            <p className="text-brand-600 text-xs mt-2">Format: EVT-XXXXXX-timestamp-XXXX</p>
          </div>

          {/* Result display */}
          {resultState && resultState !== 'idle' && (() => {
            const cfg = resultConfig[resultState];
            return (
              <div className={`${cfg.bg} border rounded-2xl p-5 animate-fade-in`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`text-3xl font-bold ${cfg.text}`}>{cfg.icon}</div>
                  <div>
                    <p className={`font-heading font-bold text-lg ${cfg.text}`}>{cfg.title}</p>
                    {resultState === 'valid' && result?.attendeeName && (
                      <p className="text-white font-semibold">{result.attendeeName}</p>
                    )}
                  </div>
                </div>
                {resultState === 'valid' && (
                  <div className="space-y-1 text-sm border-t border-white/10 pt-3">
                    <div className="flex justify-between">
                      <span className="text-brand-300">Ticket type</span>
                      <span className="text-white font-medium">{result?.ticketTypeName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-brand-300">Event</span>
                      <span className="text-white font-medium">{result?.eventTitle}</span>
                    </div>
                  </div>
                )}
                {resultState === 'already' && (
                  <p className="text-yellow-200 text-sm">This ticket has already been scanned and checked in.</p>
                )}
                {resultState === 'invalid' && (
                  <p className="text-red-200 text-sm">This QR code or ticket ID is not recognised. Please check and try again.</p>
                )}
                {resultState === 'wrong' && (
                  <p className="text-orange-200 text-sm">This ticket belongs to a different event.</p>
                )}
                <button onClick={() => { setResult(null); setResultState(null); }} className="mt-4 text-xs text-brand-400 hover:text-brand-200 transition-colors">
                  Clear result → scan next
                </button>
              </div>
            );
          })()}
        </div>
      </div>
    </DashboardLayout>
  );
}
