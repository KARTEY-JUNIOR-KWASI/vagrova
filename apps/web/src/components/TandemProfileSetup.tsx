'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  MapPin,
  User,
} from 'lucide-react';
import { colors } from '@vagrova/ui';

interface TandemProfileSetupProps {
  accountType: 'individual' | 'company';
  setAccountType: (type: 'individual' | 'company') => void;
  customerName: string;
  setCustomerName: (name: string) => void;
  companyName: string;
  setCompanyName: (name: string) => void;
  customerEmail: string;
  setCustomerEmail: (email: string) => void;
  acceptedTermsAndAge: boolean;
  setAcceptedTermsAndAge: (accepted: boolean) => void;
  authLoading: boolean;
  authError: string | null;
  setAuthError: (err: string | null) => void;
  onBackToOtp: () => void;
  onComplete: (interests: string[]) => Promise<void>;
}

const HAUL_INTERESTS = [
  { id: 'crane', label: 'Crane & Lifting', image: '/trucks/heavy-plant.jpg' },
  { id: 'cargo', label: 'Cargo & Containers', image: '/trucks/book-truck.jpg' },
  { id: 'machinery', label: 'Heavy Machinery', image: '/trucks/excavator-tile.jpg' },
  { id: 'bus', label: 'Bus & Group Transport', image: '/trucks/bus-tile.jpg' },
  { id: 'emergency', label: 'Emergency Delivery', image: null },
  { id: 'farm', label: 'Farm & Bulk Goods', image: null },
] as const;

export default function TandemProfileSetup({
  accountType,
  setAccountType,
  customerName,
  setCustomerName,
  companyName,
  setCompanyName,
  customerEmail,
  setCustomerEmail,
  acceptedTermsAndAge,
  setAcceptedTermsAndAge,
  authLoading,
  authError,
  setAuthError,
  onBackToOtp,
  onComplete,
}: TandemProfileSetupProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['cargo']);

  const toggleInterest = (id: string) => {
    setAuthError(null);
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleBack = () => {
    setAuthError(null);
    if (step === 1) {
      onBackToOtp();
    } else {
      setStep((s) => (s === 3 ? 2 : 1));
    }
  };

  const handleStep1Next = () => {
    if (accountType === 'company' && !companyName.trim()) {
      setAuthError('Please enter your company or business name.');
      return;
    }
    setAuthError(null);
    setStep(2);
  };

  const handleStep2Next = () => {
    setAuthError(null);
    setStep(3);
  };

  const handleSubmit = async () => {
    if (!customerName.trim()) {
      setAuthError('Please enter your full name to continue.');
      return;
    }
    if (accountType === 'company' && !companyName.trim()) {
      setAuthError('Please enter your company name.');
      return;
    }
    if (!acceptedTermsAndAge) {
      setAuthError('Please confirm you are 18+ and accept the Terms & Privacy Policy.');
      return;
    }
    await onComplete(selectedInterests);
  };

  const progressPercent = step === 1 ? '33%' : step === 2 ? '66%' : '100%';

  return (
    <div
      className="anim-screen-slide"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#FFFFFF',
        minHeight: '100dvh',
        overflowX: 'hidden',
      }}
    >
      <div>
        {/* Top Header + Tandem-style Step Progress Bar */}
        <header
          style={{
            padding: 'max(18px, env(safe-area-inset-top)) 20px 12px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
            }}
          >
            <button
              type="button"
              onClick={handleBack}
              aria-label="Back"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '999px',
                border: `1px solid ${colors.grey200}`,
                backgroundColor: '#F7FAFA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={17} color={colors.asphalt} />
            </button>

            <img
              src="/vagrova-logo.png"
              alt="Vagrova"
              style={{ height: '22px', width: 'auto', mixBlendMode: 'multiply' }}
            />

            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 700,
                color: colors.asphalt,
              }}
            >
              {step}/3
            </span>
          </div>

          <div
            style={{
              width: '100%',
              height: '5px',
              borderRadius: '999px',
              backgroundColor: '#E7EFEF',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: progressPercent,
                height: '100%',
                borderRadius: '999px',
                backgroundColor: colors.asphalt,
                transition: 'width 260ms ease',
              }}
            />
          </div>
        </header>

        {/* Step Content */}
        <div key={step} className="anim-step-forward" style={{ padding: '20px 20px 16px' }}>
          {step === 1 && (
            <div>
              <h1
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '28px',
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#084B52',
                  lineHeight: 1.15,
                  marginBottom: '8px',
                }}
              >
                Who are we hauling for?
              </h1>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#345256', lineHeight: 1.45, marginBottom: '22px' }}>
                This helps us format your consignment notes and quotes properly.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAccountType('individual');
                  }}
                  className="vagrova-card-tap anim-pop-stagger"
                  style={{
                    width: '100%',
                    padding: '18px 16px',
                    borderRadius: '16px',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    cursor: 'pointer',
                    backgroundColor: accountType === 'individual' ? '#F2F9F9' : '#FFFFFF',
                    border: `2px solid ${accountType === 'individual' ? colors.asphalt : colors.grey200}`,
                    animationDelay: '40ms',
                  }}
                >
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '12px',
                      backgroundColor: accountType === 'individual' ? colors.asphalt : '#F4F7F7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <User size={22} color={accountType === 'individual' ? colors.safetyAmber : colors.asphalt} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: 900, color: '#084B52' }}>
                      Individual
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#456367', marginTop: '2px' }}>
                      Personal moves, home deliveries, or one-off trips
                    </div>
                  </div>
                  {accountType === 'individual' && (
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '999px',
                        backgroundColor: colors.asphalt,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Check size={14} color="#FFFFFF" strokeWidth={3} />
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAccountType('company');
                  }}
                  className="vagrova-card-tap anim-pop-stagger"
                  style={{
                    width: '100%',
                    padding: '18px 16px',
                    borderRadius: '16px',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    cursor: 'pointer',
                    backgroundColor: accountType === 'company' ? '#F2F9F9' : '#FFFFFF',
                    border: `2px solid ${accountType === 'company' ? colors.asphalt : colors.grey200}`,
                    animationDelay: '100ms',
                  }}
                >
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '12px',
                      backgroundColor: accountType === 'company' ? colors.asphalt : '#F4F7F7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Building2 size={22} color={accountType === 'company' ? colors.safetyAmber : colors.asphalt} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: 900, color: '#084B52' }}>
                      Company / Business
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#456367', marginTop: '2px' }}>
                      Contractors, farms, warehouses &amp; corporate fleets
                    </div>
                  </div>
                  {accountType === 'company' && (
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '999px',
                        backgroundColor: colors.asphalt,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Check size={14} color="#FFFFFF" strokeWidth={3} />
                    </div>
                  )}
                </button>
              </div>

              {accountType === 'company' && (
                <div style={{ marginTop: '6px' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Company / Business Name *
                  </label>
                  <input
                    value={companyName}
                    onChange={(e) => {
                      setAuthError(null);
                      setCompanyName(e.target.value);
                    }}
                    placeholder="e.g. Mensah Civil Works Ltd"
                    style={{
                      width: '100%',
                      height: '48px',
                      border: `1.5px solid ${colors.asphalt}`,
                      borderRadius: '12px',
                      padding: '0 14px',
                      fontSize: '15px',
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div>
              <h1
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '28px',
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#084B52',
                  lineHeight: 1.15,
                  marginBottom: '8px',
                }}
              >
                What do you move most often?
              </h1>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#345256', lineHeight: 1.45, marginBottom: '20px' }}>
                Tap all that apply so we can tailor your Vagrova experience.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {HAUL_INTERESTS.map((item, idx) => {
                  const active = selectedInterests.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleInterest(item.id)}
                      className="vagrova-card-tap anim-pop-stagger"
                      style={{
                        padding: '11px 15px',
                        borderRadius: '999px',
                        border: `1.5px solid ${active ? colors.asphalt : colors.grey200}`,
                        backgroundColor: active ? colors.asphalt : '#F7FAFA',
                        color: active ? '#FFFFFF' : '#084B52',
                        fontSize: '14px',
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        animationDelay: `${idx * 45}ms`,
                      }}
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt=""
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '999px',
                            objectFit: 'contain',
                            backgroundColor: '#FFFFFF',
                            padding: '1px',
                          }}
                        />
                      )}
                      <span>{item.label}</span>
                      {active && <Check size={14} color={colors.safetyAmber} strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h1
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '28px',
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#084B52',
                  lineHeight: 1.15,
                  marginBottom: '8px',
                }}
              >
                What should we call you?
              </h1>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#345256', lineHeight: 1.45, marginBottom: '20px' }}>
                Your name appears on driver dispatch cards and digital waybills.
              </p>

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                Your Full Name *
              </label>
              <input
                value={customerName}
                onChange={(e) => {
                  setAuthError(null);
                  setCustomerName(e.target.value);
                }}
                placeholder="e.g. Samuel Mensah"
                style={{
                  width: '100%',
                  height: '48px',
                  border: `1.5px solid ${colors.asphalt}`,
                  borderRadius: '12px',
                  padding: '0 14px',
                  fontSize: '15px',
                  marginBottom: '14px',
                }}
              />

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="For PDF receipts & invoices"
                style={{
                  width: '100%',
                  height: '48px',
                  border: `1px solid ${colors.grey300}`,
                  borderRadius: '12px',
                  padding: '0 14px',
                  fontSize: '15px',
                  marginBottom: '16px',
                }}
              />

              {/* Tandem-style Location Pre-Prompt */}
              <div
                style={{
                  backgroundColor: '#F3F9F9',
                  border: '1px solid #D9ECEE',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  marginBottom: '16px',
                }}
              >
                <MapPin size={18} color={colors.asphalt} style={{ marginTop: '2px', flexShrink: 0 }} />
                <div style={{ fontSize: '12.5px', color: colors.asphalt, lineHeight: 1.45 }}>
                  <strong>Quick tip:</strong> Allow location on the next screen so nearby cranes, trucks &amp; buses can pinpoint your pickup faster.
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: colors.gravelGrey, lineHeight: 1.45, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={acceptedTermsAndAge}
                  onChange={(e) => {
                    setAuthError(null);
                    setAcceptedTermsAndAge(e.target.checked);
                  }}
                  style={{ marginTop: '3px', flexShrink: 0 }}
                />
                <span>
                  I confirm I am <strong>18+ years old</strong> and agree to Vagrova&apos;s{' '}
                  <Link href="/legal?tab=terms" style={{ color: colors.asphalt, fontWeight: 700, textDecoration: 'underline' }}>Terms</Link>,{' '}
                  <Link href="/legal?tab=privacy" style={{ color: colors.asphalt, fontWeight: 700, textDecoration: 'underline' }}>Privacy Policy</Link>, and{' '}
                  <Link href="/legal?tab=refund" style={{ color: colors.asphalt, fontWeight: 700, textDecoration: 'underline' }}>Refund Policy</Link>.
                </span>
              </label>
            </div>
          )}

          {authError && (
            <div style={{ backgroundColor: colors.redLight, color: colors.rustRed, fontSize: '13px', fontWeight: 600, padding: '10px 12px', borderRadius: '8px', marginTop: '14px' }}>
              {authError}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Action */}
      <div style={{ padding: '12px 20px max(22px, env(safe-area-inset-bottom))' }}>
        {step === 1 && (
          <button
            type="button"
            onClick={handleStep1Next}
            className="vagrova-card-tap"
            style={{
              width: '100%',
              height: '54px',
              borderRadius: '14px',
              backgroundColor: colors.safetyAmber,
              color: colors.asphalt,
              border: 'none',
              fontFamily: 'var(--font-heading)',
              fontSize: '16px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <span>Continue</span>
            <ArrowRight size={18} />
          </button>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              type="button"
              onClick={handleStep2Next}
              className="vagrova-card-tap"
              style={{
                width: '100%',
                height: '54px',
                borderRadius: '14px',
                backgroundColor: colors.safetyAmber,
                color: colors.asphalt,
                border: 'none',
                fontFamily: 'var(--font-heading)',
                fontSize: '16px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <span>Continue</span>
              <ArrowRight size={18} />
            </button>
            <button
              type="button"
              onClick={handleStep2Next}
              style={{
                width: '100%',
                height: '36px',
                background: 'none',
                border: 'none',
                fontSize: '13px',
                fontWeight: 700,
                color: colors.gravelGrey,
                cursor: 'pointer',
              }}
            >
              Skip for now
            </button>
          </div>
        )}

        {step === 3 && (
          <button
            type="button"
            disabled={authLoading}
            onClick={handleSubmit}
            className="vagrova-card-tap"
            style={{
              width: '100%',
              height: '54px',
              borderRadius: '14px',
              backgroundColor: colors.safetyAmber,
              color: colors.asphalt,
              border: 'none',
              fontFamily: 'var(--font-heading)',
              fontSize: '16px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <span>{authLoading ? 'Saving Profile...' : 'Finish Setup & Start Booking'}</span>
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
