'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { adminApi } from '@/lib/api';

interface PaymentRow {
  id: string;
  ref: string;
  job: string;
  payer: string;
  kind: string;
  method: string;
  amountGHS: string;
  status: string;
  date: string;
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [confirmingRef, setConfirmingRef] = useState<string | null>(null);
  const [evidenceRef, setEvidenceRef] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [refundingPayment, setRefundingPayment] = useState<PaymentRow | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [refundSaving, setRefundSaving] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('vagrova_admin_token') : null;
    if (!token) return;
    adminApi
      .listAdminPayments()
      .then((rows) => {
        if (!Array.isArray(rows)) return;
        setPayments(
          rows.map((p: any) => ({
            id: p.id,
            ref: p.providerRef || p.id.slice(0, 10).toUpperCase(),
            job: p.job?.jobRequest?.jobNumber || '—',
            payer: p.job?.jobRequest?.customer?.user?.name || 'Customer',
            kind: 'Booking Payment',
            method: String(p.method || 'MOMO').replace(/_/g, ' '),
            amountGHS: (Number(p.amountMinorUnits || 0) / 100).toLocaleString('en-GH', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }),
            status: p.status || 'PENDING',
            date: new Date(p.createdAt).toLocaleString(),
          })),
        );
      })
      .catch(() => {});
  }, []);

  const handleConfirmManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmingRef) return;
    if (!evidenceRef.trim() && !notes.trim()) {
      setConfirmError('Please enter a receipt/MoMo transaction ID or verification notes.');
      return;
    }
    setSaving(true);
    setConfirmError(null);
    try {
      await adminApi.manualConfirmPayment(confirmingRef, notes.trim(), evidenceRef.trim() || undefined);
      setPayments(
        payments.map((p) => (p.ref === confirmingRef ? { ...p, status: 'CONFIRMED' } : p)),
      );
      setConfirmingRef(null);
      setEvidenceRef('');
      setNotes('');
    } catch (err) {
      setConfirmError(err instanceof Error ? err.message : 'Manual confirmation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleIssueRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundingPayment) return;
    if (!refundReason.trim()) {
      setRefundError('Please enter a refund reason for the audit ledger.');
      return;
    }
    setRefundSaving(true);
    setRefundError(null);
    try {
      await adminApi.issueRefund(refundingPayment.id, refundReason.trim());
      setPayments(
        payments.map((p) => (p.id === refundingPayment.id ? { ...p, status: 'REFUNDED' } : p)),
      );
      setRefundingPayment(null);
      setRefundReason('');
    } catch (err) {
      setRefundError(err instanceof Error ? err.message : 'Refund failed');
    } finally {
      setRefundSaving(false);
    }
  };

  return (
    <AdminShell>
      <div style={{ maxWidth: '1400px' }}>
        <div style={{ marginBottom: '20px' }}>
          <h1 style={{ fontFamily: '"Archivo", sans-serif', fontSize: '24px', fontWeight: 700, color: '#0D6D78' }}>
            Payments & Settlements
          </h1>
          <p style={{ color: '#6B7075', fontSize: '13px', marginTop: '2px' }}>
            Customer MoMo/bank deposits, carrier payouts, and double-entry ledger reconciliation.
          </p>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Job No.</th>
                <th>Party</th>
                <th>Type</th>
                <th>Method</th>
                <th>Amount (GHS)</th>
                <th>Timestamp</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => {
                const isConfirmed = p.status === 'CONFIRMED';
                const isHeld = p.status === 'DISPUTED_HOLD';
                return (
                  <tr key={p.ref}>
                    <td style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '12px', fontWeight: 600 }}>{p.ref}</td>
                    <td style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '12px' }}>{p.job}</td>
                    <td style={{ fontWeight: 600 }}>{p.payer}</td>
                    <td>{p.kind}</td>
                    <td>{p.method}</td>
                    <td style={{ fontFamily: '"IBM Plex Mono", monospace', fontWeight: 700 }}>{p.amountGHS}</td>
                    <td style={{ fontSize: '12px', color: '#6B7075' }}>{p.date}</td>
                    <td>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          borderLeft: `3px solid ${isConfirmed ? '#2E7D4F' : isHeld ? '#B3391B' : '#FFC600'}`,
                          backgroundColor: isConfirmed ? '#D4EEE0' : isHeld ? '#F5D5CF' : '#FFF5D6',
                          color: isConfirmed ? '#1C5235' : isHeld ? '#7C2712' : '#7A5300',
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '0 3px 3px 0',
                        }}
                      >
                        {isConfirmed ? <CheckCircle2 size={11} /> : isHeld ? <AlertTriangle size={11} /> : <Clock size={11} />}
                        {p.status}
                      </span>
                    </td>
                    <td>
                      {p.status === 'PROCESSING' ? (
                        <button
                          className="btn-primary"
                          style={{ height: '28px', fontSize: '11px', padding: '0 10px' }}
                          onClick={() => {
                            setConfirmingRef(p.ref);
                            setConfirmError(null);
                          }}
                        >
                          Confirm Proof
                        </button>
                      ) : p.status === 'CONFIRMED' ? (
                        <button
                          type="button"
                          style={{
                            height: '28px',
                            fontSize: '11px',
                            padding: '0 10px',
                            borderRadius: '6px',
                            border: '1px solid #E5B8B0',
                            backgroundColor: '#FFF5F3',
                            color: '#B3391B',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setRefundingPayment(p);
                            setRefundReason('');
                            setRefundError(null);
                          }}
                        >
                          Issue Refund
                        </button>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#BCB8B1' }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {confirmingRef && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(13, 109, 120, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
            }}
          >
            <form
              onSubmit={handleConfirmManual}
              style={{
                width: '100%',
                maxWidth: '420px',
                backgroundColor: '#FFFFFF',
                borderRadius: '10px',
                padding: '22px',
                border: '1px solid #CFE0E3',
              }}
            >
              <h2 style={{ fontFamily: '"Archivo", sans-serif', fontSize: '18px', fontWeight: 700, color: '#0D6D78', marginBottom: '6px' }}>
                Verify Payment Proof ({confirmingRef})
              </h2>
              <p style={{ fontSize: '12.5px', color: '#4B6B70', marginBottom: '14px' }}>
                An audit record with evidence is required before confirming this payment.
              </p>

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#4B6B70', textTransform: 'uppercase', marginBottom: '4px' }}>
                MoMo / Bank Slip Reference *
              </label>
              <input
                className="input"
                value={evidenceRef}
                onChange={(e) => setEvidenceRef(e.target.value)}
                placeholder="e.g. MOMO-TXN-8849201"
                style={{ width: '100%', marginBottom: '12px' }}
              />

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#4B6B70', textTransform: 'uppercase', marginBottom: '4px' }}>
                Verification Notes *
              </label>
              <input
                className="input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Verified against MTN MoMo merchant statement"
                style={{ width: '100%', marginBottom: '12px' }}
              />

              {confirmError && (
                <div style={{ backgroundColor: '#FADBD8', color: '#C0392B', fontSize: '12px', fontWeight: 600, padding: '8px 10px', borderRadius: '4px', marginBottom: '12px' }}>
                  {confirmError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setConfirmingRef(null)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #CFE0E3', backgroundColor: '#FFFFFF', color: '#0D6D78', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '8px 14px' }}>
                  {saving ? 'Confirming...' : 'Confirm & Post Ledger'}
                </button>
              </div>
            </form>
          </div>
        )}

        {refundingPayment && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(13, 109, 120, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
            }}
          >
            <form
              onSubmit={handleIssueRefund}
              style={{
                width: '100%',
                maxWidth: '420px',
                backgroundColor: '#FFFFFF',
                borderRadius: '10px',
                padding: '22px',
                border: '1px solid #CFE0E3',
              }}
            >
              <h2 style={{ fontFamily: '"Archivo", sans-serif', fontSize: '18px', fontWeight: 700, color: '#B3391B', marginBottom: '6px' }}>
                Issue Customer Refund ({refundingPayment.ref})
              </h2>
              <p style={{ fontSize: '12.5px', color: '#4B6B70', marginBottom: '14px' }}>
                Refund <strong>GHS {refundingPayment.amountGHS}</strong> for Job <strong>{refundingPayment.job}</strong>. This posts a double-entry reversal to the ledger and cannot be undone.
              </p>

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#4B6B70', textTransform: 'uppercase', marginBottom: '4px' }}>
                Refund Reason (Audit Trail) *
              </label>
              <input
                className="input"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="e.g. Truck breakdown before mobilisation, customer requested refund"
                style={{ width: '100%', marginBottom: '12px' }}
              />

              {refundError && (
                <div style={{ backgroundColor: '#FADBD8', color: '#C0392B', fontSize: '12px', fontWeight: 600, padding: '8px 10px', borderRadius: '4px', marginBottom: '12px' }}>
                  {refundError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setRefundingPayment(null)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #CFE0E3', backgroundColor: '#FFFFFF', color: '#0D6D78', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={refundSaving}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', backgroundColor: '#B3391B', color: '#FFFFFF', fontWeight: 700, cursor: 'pointer' }}
                >
                  {refundSaving ? 'Processing...' : 'Confirm Refund'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
