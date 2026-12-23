'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Camera, PhoneCall, PhoneMissed, FileCheck2, History, UserCheck, Volume2, VolumeX, Clock } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { adminApi } from '@/lib/api';

const DEMO_QUOTES = [
  {
    id: 'demo-1',
    jobNumber: 'VGJ-004820',
    serviceGroup: 'TRANSPORT',
    bookingStatus: 'SUBMITTED',
    customer: { user: { name: 'Mensah Construction', phone: '+233 24 450 1234' } },
    vehicleType: 'TIPPER',
    weightTonnes: 28,
    pickupAddress: 'Accra',
    deliveryAddress: 'Kumasi',
    description: 'Granite aggregate haulage',
    photoKeys: ['1', '2', '3'],
    createdAt: new Date().toISOString(),
    quotes: [],
    communicationLogs: [],
  },
  {
    id: 'demo-2',
    jobNumber: 'VGJ-004815',
    serviceGroup: 'MACHINERY',
    bookingStatus: 'NEGOTIATING',
    customer: { user: { name: 'Bright Asante', phone: '+233 55 782 9900' } },
    vehicleType: 'LOWBED',
    equipmentType: { name: 'Excavator', pricingModel: 'DAILY' },
    weightTonnes: 22,
    pickupAddress: 'Tarkwa Mining Concession',
    deliveryAddress: 'Tarkwa Mining Concession',
    description: 'Excavator: Site clearing & drainage trenching',
    projectDetail: {
      projectLocation: 'Tarkwa Mining Concession, Western Region',
      expectedDuration: 14,
      durationUnit: 'DAYS',
      operatorRequired: true,
      fuelArrangement: 'COMPANY_SUPPLIED',
    },
    photoKeys: ['1', '2'],
    createdAt: new Date().toISOString(),
    quotes: [],
    communicationLogs: [],
  },
];

const STATUS_STYLES: Record<string, { edge: string; bg: string; text: string }> = {
  SUBMITTED: { edge: '#B3391B', bg: '#F5D5CF', text: '#7C2712' },
  UNDER_REVIEW: { edge: '#43AEC5', bg: '#EBF2F3', text: '#0D6D78' },
  NEGOTIATING: { edge: '#FFC600', bg: '#FFF5D6', text: '#7A5300' },
  QUOTED: { edge: '#FFC600', bg: '#FFF5D6', text: '#7A5300' },
  ACCEPTED: { edge: '#1E825A', bg: '#D4F0E5', text: '#13573C' },
};

export default function QuotationsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [liveMode, setLiveMode] = useState(false);

  const [internalNotes, setInternalNotes] = useState('');
  const [commChannel, setCommChannel] = useState('PHONE');
  const [commSummary, setCommSummary] = useState('');

  const [transportGhs, setTransportGhs] = useState('2500');
  const [rentalGhs, setRentalGhs] = useState('4500');
  const [loadingGhs, setLoadingGhs] = useState('400');
  const [mobilisationGhs, setMobilisationGhs] = useState('1200');
  const [operationalGhs, setOperationalGhs] = useState('300');
  const [negotiationNotes, setNegotiationNotes] = useState('');
  const [generatedInvoice, setGeneratedInvoice] = useState<{ invoiceNumber: string; pdfUrl: string } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [queueFilter, setQueueFilter] = useState<'ALL' | 'UNCALLED' | 'FOLLOW_UP' | 'ACTIVE'>('ALL');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const seenIdsRef = useRef<Set<string> | null>(null);

  const playAlertChime = () => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {}
  };

  const loadQueue = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('vagrova_admin_token') : null;
    if (!token) return;
    adminApi
      .getQuotesQueue(1, 50)
      .then((res) => {
        const rows = Array.isArray(res) ? res : res?.items;
        if (Array.isArray(rows)) {
          const incomingIds = new Set(rows.map((r: any) => r.id));
          if (seenIdsRef.current !== null) {
            const hasNewSubmitted = rows.some(
              (r: any) => !seenIdsRef.current!.has(r.id) && r.bookingStatus === 'SUBMITTED',
            );
            if (hasNewSubmitted) {
              playAlertChime();
            }
          }
          seenIdsRef.current = incomingIds;
          setRequests(rows);
          setSelected((prev: any) => rows.find((r: any) => r.id === prev?.id) ?? rows[0] ?? null);
          if (!selected && rows[0]) {
            setInternalNotes(rows[0]?.internalNotes || '');
          }
          setLiveMode(true);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadQueue();
    const timer = setInterval(loadQueue, 15000);
    const clock = setInterval(() => setNowMs(Date.now()), 15000);
    return () => {
      clearInterval(timer);
      clearInterval(clock);
    };
  }, [soundEnabled]);

  const totalGhs =
    (Number(transportGhs) || 0) +
    (Number(rentalGhs) || 0) +
    (Number(loadingGhs) || 0) +
    (Number(mobilisationGhs) || 0) +
    (Number(operationalGhs) || 0);

  const handleAssignMe = async () => {
    if (!liveMode || !selected?.id) {
      alert('Connect Live API in the top bar to assign Booking Officers.');
      return;
    }
    try {
      await adminApi.assignBookingOfficer(selected.id, internalNotes);
      loadQueue();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to assign');
    }
  };

  const handleLogComm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commSummary.trim()) return;
    if (!liveMode) {
      alert('Communication logged locally (connect Live API to save to PostgreSQL).');
      setCommSummary('');
      return;
    }
    try {
      await adminApi.logCommunication(selected.id, commChannel, commSummary.trim());
      setCommSummary('');
      loadQueue();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to log communication');
    }
  };

  const handleRecordRevision = async () => {
    if (!liveMode) {
      alert(`Negotiation revision GHS ${totalGhs.toLocaleString()} recorded (demo mode).`);
      return;
    }
    try {
      await adminApi.recordNegotiationRevision(selected.id, {
        transportChargeMinor: Math.round((Number(transportGhs) || 0) * 100),
        rentalChargeMinor: Math.round((Number(rentalGhs) || 0) * 100),
        loadingChargeMinor: Math.round((Number(loadingGhs) || 0) * 100),
        mobilisationChargeMinor: Math.round((Number(mobilisationGhs) || 0) * 100),
        operationalChargeMinor: Math.round((Number(operationalGhs) || 0) * 100),
        negotiationNotes,
      });
      setNegotiationNotes('');
      loadQueue();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to record revision');
    }
  };

  const handleSendOfficialQuote = async () => {
    const totalMinor = String(Math.round(totalGhs * 100));
    const depositMinor = String(Math.round(totalGhs * 30));
    if (!liveMode) {
      alert(`Official Quotation GHS ${totalGhs.toLocaleString()} sent to customer (demo mode).`);
      return;
    }
    const breakdown = [
      { code: 'TRANSPORT', name: 'Transport Charge', amountMinorUnits: String(Math.round((Number(transportGhs) || 0) * 100)) },
      { code: 'RENTAL', name: 'Machinery / Vehicle Rental', amountMinorUnits: String(Math.round((Number(rentalGhs) || 0) * 100)) },
      { code: 'LOADING', name: 'Loading & Offloading', amountMinorUnits: String(Math.round((Number(loadingGhs) || 0) * 100)) },
      { code: 'MOBILISATION', name: 'Mobilisation / Demobilisation', amountMinorUnits: String(Math.round((Number(mobilisationGhs) || 0) * 100)) },
      { code: 'OPERATIONAL', name: 'Operational / Fuel', amountMinorUnits: String(Math.round((Number(operationalGhs) || 0) * 100)) },
    ].filter((item) => Number(item.amountMinorUnits) > 0);

    try {
      await adminApi.sendOfficialQuote(selected.id, {
        totalMinorUnits: totalMinor,
        depositMinorUnits: depositMinor,
        breakdown,
        validityHours: 48,
        notes: negotiationNotes.trim() || undefined,
      });
      loadQueue();
      alert(`Official Quotation sent for ${selected.jobNumber}.`);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to send quote');
    }
  };

  const handleMarkNoAnswer = async () => {
    if (!liveMode || !selected?.id) {
      alert('Connect Live API in the top bar to log follow-ups.');
      return;
    }
    try {
      await adminApi.logCommunication(
        selected.id,
        'PHONE_NO_ANSWER',
        'Customer did not answer phone call — scheduled for follow-up.',
      );
      if (selected.bookingStatus === 'SUBMITTED') {
        await adminApi.assignBookingOfficer(selected.id, internalNotes || 'No answer on first call — follow-up needed.');
      }
      loadQueue();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to log no-answer follow-up');
    }
  };

  const activeRevisions = selected?.quotes?.[0]?.revisions || [];
  const getNoAnswerCount = (q: any) =>
    Array.isArray(q?.communicationLogs)
      ? q.communicationLogs.filter((c: any) => c.channel === 'PHONE_NO_ANSWER').length
      : 0;

  const filteredRequests = requests.filter((q) => {
    if (queueFilter === 'UNCALLED') return q.bookingStatus === 'SUBMITTED';
    if (queueFilter === 'FOLLOW_UP') return getNoAnswerCount(q) > 0 && !['ACCEPTED', 'PAID', 'CANCELLED'].includes(q.bookingStatus);
    if (queueFilter === 'ACTIVE') return ['UNDER_REVIEW', 'NEGOTIATING', 'QUOTED'].includes(q.bookingStatus);
    return true;
  });
  const overdueSubmitted = requests.filter(
    (r) => r.bookingStatus === 'SUBMITTED' && nowMs - new Date(r.createdAt).getTime() >= 5 * 60 * 1000,
  );

  return (
    <AdminShell>
      <div style={{ maxWidth: '1400px' }}>
        {overdueSubmitted.length > 0 && (
          <div
            style={{
              backgroundColor: '#FADBD8',
              border: '1px solid #F5B7B1',
              color: '#87241B',
              padding: '10px 16px',
              borderRadius: '8px',
              marginBottom: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '13px',
              fontWeight: 800,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} />
              SLA ALERT: {overdueSubmitted.length} customer order{overdueSubmitted.length === 1 ? '' : 's'} waiting over 5 minutes without a call!
            </span>
            <span>Claim &amp; Call Now</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '20px' }}>
          <div>
            <h1 style={{ fontFamily: '"Archivo", sans-serif', fontSize: '24px', fontWeight: 700, color: '#0D6D78' }}>
              Booking Requests, Negotiation & Quotations
            </h1>
            <p style={{ color: '#4B6B70', fontSize: '13px', marginTop: '2px' }}>
              Company-controlled review, customer negotiation revisions, and official quotation dispatch.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="btn-secondary"
              style={{ height: '32px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              title="Toggle new-order sound alert"
            >
              {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span>{soundEnabled ? 'Alert On' : 'Muted'}</span>
            </button>
            <button onClick={loadQueue} className="btn-secondary" style={{ height: '32px', fontSize: '12px' }}>
              Refresh
            </button>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0D6D78', backgroundColor: '#FFFFFF', padding: '6px 12px', borderRadius: '6px', border: '1px solid #CFE0E3' }}>
              {requests.length} Requests · {liveMode ? 'Live PostgreSQL' : 'Connect Live API to load'}
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '430px 1fr', gap: '20px', alignItems: 'start' }}>
          {/* Left Column: Booking Queue */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { id: 'ALL', label: `All (${requests.length})` },
                { id: 'UNCALLED', label: `Uncalled (${requests.filter((r) => r.bookingStatus === 'SUBMITTED').length})` },
                { id: 'FOLLOW_UP', label: `No Answer (${requests.filter((r) => getNoAnswerCount(r) > 0).length})` },
                { id: 'ACTIVE', label: 'Negotiating' },
              ].map((tab) => {
                const active = queueFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setQueueFilter(tab.id as any)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '999px',
                      border: `1px solid ${active ? '#0D6D78' : '#CFE0E3'}`,
                      backgroundColor: active ? '#0D6D78' : '#FFFFFF',
                      color: active ? '#FFC600' : '#0D6D78',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {filteredRequests.length === 0 && (
              <div className="card" style={{ padding: '24px 18px', textAlign: 'center', color: '#4B6B70', fontSize: '13px' }}>
                <div style={{ fontWeight: 700, color: '#0D6D78', marginBottom: '4px' }}>No requests in this view</div>
                Switch filter tabs or wait for new customer haulage &amp; machinery bookings.
              </div>
            )}
            {filteredRequests.map((q) => {
              const ss = STATUS_STYLES[q.bookingStatus || 'SUBMITTED'] || STATUS_STYLES.SUBMITTED;
              const isSelected = selected?.id === q.id;
              const waitMinutes = Math.max(0, Math.floor((nowMs - new Date(q.createdAt).getTime()) / 60000));
              const isSlaOverdue = q.bookingStatus === 'SUBMITTED' && waitMinutes >= 5;
              const noAnswerCount = getNoAnswerCount(q);
              return (
                <button
                  key={q.id}
                  onClick={() => {
                    setSelected(q);
                    setInternalNotes(q.internalNotes || '');
                  }}
                  className="card"
                  style={{
                    textAlign: 'left',
                    padding: '14px 16px',
                    borderLeft: `4px solid ${isSlaOverdue ? '#C0392B' : ss.edge}`,
                    borderColor: isSelected ? '#0D6D78' : isSlaOverdue ? '#E6B0AA' : '#CFE0E3',
                    borderWidth: isSelected ? '2px' : '1px',
                    backgroundColor: isSlaOverdue ? '#FFF8F7' : '#FFFFFF',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '11px', fontWeight: 700, color: '#4B6B70' }}>
                      {q.jobNumber} · {q.serviceGroup || 'TRANSPORT'}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      {noAnswerCount > 0 && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '2px 6px',
                            borderRadius: '4px',
                            backgroundColor: '#FFF5D6',
                            color: '#7A5300',
                          }}
                        >
                          No Answer ×{noAnswerCount}
                        </span>
                      )}
                      {q.bookingStatus === 'SUBMITTED' && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '2px 6px',
                            borderRadius: '4px',
                            backgroundColor: isSlaOverdue ? '#C0392B' : '#FFF5D6',
                            color: isSlaOverdue ? '#FFFFFF' : '#7A5300',
                          }}
                        >
                          {isSlaOverdue ? `OVERDUE ${waitMinutes}m` : `${waitMinutes}m wait`}
                        </span>
                      )}
                      <span style={{ backgroundColor: ss.bg, color: ss.text, fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '4px' }}>
                        {q.bookingStatus || 'SUBMITTED'}
                      </span>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: '#0D6D78' }}>
                    {q.customer?.user?.name || 'Customer'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#4B6B70', marginTop: '3px' }}>
                    {q.equipmentType?.name || q.vehicleType} · {q.pickupAddress} → {q.deliveryAddress}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Review, Negotiation Revisions & Official Quote */}
          {selected && (
            <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #CFE0E3', paddingBottom: '14px' }}>
                <div>
                  <div style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '12px', fontWeight: 700, color: '#4B6B70' }}>
                    {selected.jobNumber} · {selected.serviceGroup || 'TRANSPORT'}
                  </div>
                  <h2 style={{ fontFamily: '"Archivo", sans-serif', fontSize: '20px', fontWeight: 800, color: '#0D6D78', marginTop: '2px' }}>
                    {selected.customer?.user?.name} ({selected.customer?.user?.phone})
                  </h2>
                  <div style={{ fontSize: '13px', color: '#4B6B70', marginTop: '4px' }}>
                    {selected.description}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={handleMarkNoAnswer}
                    style={{
                      height: '36px',
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '0 12px',
                      borderRadius: '6px',
                      border: '1px solid #F5D5CF',
                      backgroundColor: '#FFF5F5',
                      color: '#87241B',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <PhoneMissed size={14} />
                    No Answer
                  </button>
                  <button
                    onClick={handleAssignMe}
                    className="btn-secondary"
                    style={{ height: '36px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <UserCheck size={14} />
                    {selected.assignedOfficer ? `Officer: ${selected.assignedOfficer.name}` : 'Assign to Me'}
                  </button>
                </div>
              </div>

              {/* Project / Cargo Details & Internal Notes */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div style={{ backgroundColor: '#EBF2F3', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#0D6D78', textTransform: 'uppercase', marginBottom: '6px' }}>
                    {selected.serviceGroup === 'MACHINERY' ? 'Machinery Project Specs' : 'Cargo & Route Specs'}
                  </div>
                  {selected.projectDetail ? (
                    <div style={{ fontSize: '12px', color: '#0D6D78', lineHeight: 1.6 }}>
                      <div>Site: <strong>{selected.projectDetail.projectLocation}</strong></div>
                      <div>Duration: <strong>{selected.projectDetail.expectedDuration} {selected.projectDetail.durationUnit}</strong></div>
                      <div>Operator: <strong>{selected.projectDetail.operatorRequired ? 'Included' : 'Customer'}</strong> · Fuel: <strong>{selected.projectDetail.fuelArrangement}</strong></div>
                    </div>
                  ) : (
                    <div style={{ fontSize: '12px', color: '#0D6D78', lineHeight: 1.6 }}>
                      <div>Route: <strong>{selected.pickupAddress} → {selected.deliveryAddress}</strong></div>
                      <div>Weight: <strong>{selected.weightTonnes}t</strong> · Photos: <strong>{selected.photoKeys?.length || 0}</strong></div>
                    </div>
                  )}
                </div>

                <div style={{ backgroundColor: '#EBF2F3', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#0D6D78', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Internal Staff Notes
                  </div>
                  <textarea
                    rows={3}
                    className="input"
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder="Record site verification or internal remarks..."
                    style={{ width: '100%', fontSize: '12px' }}
                  />
                </div>
              </div>

              {/* Official Communication Log */}
              <div style={{ borderTop: '1px solid #CFE0E3', paddingTop: '14px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0D6D78', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <PhoneCall size={14} /> Official Customer Communication Log
                </div>
                <form onSubmit={handleLogComm} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <select className="input" value={commChannel} onChange={(e) => setCommChannel(e.target.value)} style={{ width: '120px', height: '36px', fontSize: '12px' }}>
                    <option value="PHONE">PHONE</option>
                    <option value="WHATSAPP">WHATSAPP</option>
                    <option value="EMAIL">EMAIL</option>
                  </select>
                  <input
                    className="input"
                    value={commSummary}
                    onChange={(e) => setCommSummary(e.target.value)}
                    placeholder="Log negotiation call or customer confirmation..."
                    style={{ flex: 1, height: '36px', fontSize: '12px' }}
                  />
                  <button type="submit" className="btn-secondary" style={{ height: '36px', fontSize: '12px' }}>
                    Log Call
                  </button>
                </form>
                {(selected.communicationLogs || []).slice(0, 3).map((c: any) => (
                  <div key={c.id} style={{ fontSize: '12px', color: '#4B6B70', padding: '4px 0' }}>
                    <strong>[{c.channel}]</strong> {c.summary}
                  </div>
                ))}
              </div>

              {/* Negotiation Price Builder & Revisions */}
              <div style={{ borderTop: '1px solid #CFE0E3', paddingTop: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0D6D78', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <History size={14} /> Price Negotiation & Breakdown (GHS)
                  </div>
                  <div style={{ fontFamily: '"Archivo", sans-serif', fontSize: '18px', fontWeight: 800, color: '#0D6D78' }}>
                    Total: GHS {totalGhs.toLocaleString()}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', marginBottom: '10px' }}>
                  {[
                    { label: 'Transport', val: transportGhs, set: setTransportGhs },
                    { label: 'Rental', val: rentalGhs, set: setRentalGhs },
                    { label: 'Loading', val: loadingGhs, set: setLoadingGhs },
                    { label: 'Mobilisation', val: mobilisationGhs, set: setMobilisationGhs },
                    { label: 'Operational', val: operationalGhs, set: setOperationalGhs },
                  ].map((f) => (
                    <div key={f.label}>
                      <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: '#4B6B70', textTransform: 'uppercase', marginBottom: '4px' }}>
                        {f.label}
                      </label>
                      <input type="number" className="input" value={f.val} onChange={(e) => f.set(e.target.value)} style={{ width: '100%', height: '36px', fontSize: '13px' }} />
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  <input
                    className="input"
                    value={negotiationNotes}
                    onChange={(e) => setNegotiationNotes(e.target.value)}
                    placeholder="Negotiation notes (e.g. Agreed 14-day rate including operator & lowbed)..."
                    style={{ flex: 1, height: '38px', fontSize: '12px' }}
                  />
                  <button onClick={handleRecordRevision} className="btn-secondary" style={{ height: '38px', fontSize: '12px' }}>
                    Save Revision
                  </button>
                  <button onClick={handleSendOfficialQuote} className="btn-primary" style={{ height: '38px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <FileCheck2 size={14} /> Send Official Quotation
                  </button>
                  {selected?.quotes?.[0]?.id && (
                    <button
                      onClick={async () => {
                        if (!liveMode) {
                          alert('Connect Live API to generate PDF Pro Forma Invoice.');
                          return;
                        }
                        const currentQuoteTotalMinor = Number(selected.quotes[0]?.totalMinorUnits || 0);
                        if (currentQuoteTotalMinor <= 0) {
                          alert(
                            'This quotation is currently GHS 0.00. Please click "Send Official Quotation" (or "Save Revision") first to save your entered amount before generating the PDF Pro Forma.',
                          );
                          return;
                        }
                        try {
                          const inv = await adminApi.generateProFormaInvoice(selected.quotes[0].id, negotiationNotes || undefined);
                          setGeneratedInvoice({ invoiceNumber: inv.invoiceNumber, pdfUrl: inv.pdfUrl });
                          loadQueue();
                        } catch (err) {
                          alert(err instanceof Error ? err.message : 'Failed to generate Pro Forma Invoice');
                        }
                      }}
                      className="btn-secondary"
                      style={{ height: '38px', fontSize: '12px' }}
                    >
                      Generate PDF Pro Forma
                    </button>
                  )}
                </div>

                {generatedInvoice && (
                  <div style={{ backgroundColor: '#D4F0E5', color: '#13573C', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Pro Forma Invoice {generatedInvoice.invoiceNumber} issued & saved!</span>
                    <span>PDF Ready ({generatedInvoice.pdfUrl})</span>
                  </div>
                )}

                {activeRevisions.length > 0 && (
                  <div style={{ backgroundColor: '#EBF2F3', borderRadius: '8px', padding: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#0D6D78', marginBottom: '4px' }}>
                      Revision History ({activeRevisions.length})
                    </div>
                    {activeRevisions.map((rev: any) => (
                      <div key={rev.id} style={{ fontSize: '12px', color: '#4B6B70', display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                        <span>v{rev.version} · {rev.negotiationNotes || 'Price revision'}</span>
                        <strong>GHS {(Number(rev.proposedTotalMinor) / 100).toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
