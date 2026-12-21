'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, MapPin, Calendar, Wrench } from 'lucide-react';
import { colors } from '@vagrova/ui';
import PriceEstimateCard, { type EquipmentRateInfo } from './PriceEstimateCard';

interface MachineryRequestWizardProps {
  selectedEquipmentName: string;
  selectedEquipmentObj: EquipmentRateInfo | null;
  projectLocation: string;
  setProjectLocation: (v: string) => void;
  workDescription: string;
  setWorkDescription: (v: string) => void;
  startDate: string;
  setStartDate: (v: string) => void;
  expectedDuration: string;
  setExpectedDuration: (v: string) => void;
  durationUnit: 'HOURS' | 'DAYS' | 'WEEKS' | 'MONTHS';
  setDurationUnit: (v: 'HOURS' | 'DAYS' | 'WEEKS' | 'MONTHS') => void;
  workingCapacity: string;
  setWorkingCapacity: (v: string) => void;
  fuelArrangement: 'COMPANY_SUPPLIED' | 'CUSTOMER_SUPPLIED';
  setFuelArrangement: (v: 'COMPANY_SUPPLIED' | 'CUSTOMER_SUPPLIED') => void;
  siteAccessibility: string;
  setSiteAccessibility: (v: string) => void;
  operatorRequired: boolean;
  setOperatorRequired: (v: boolean) => void;
  transportNeeded: boolean;
  setTransportNeeded: (v: boolean) => void;
  specialInstructions: string;
  setSpecialInstructions: (v: string) => void;
  submitting: boolean;
  onBackHome: () => void;
  onSubmit: () => Promise<void>;
}

export default function MachineryRequestWizard({
  selectedEquipmentName,
  selectedEquipmentObj,
  projectLocation,
  setProjectLocation,
  workDescription,
  setWorkDescription,
  startDate,
  setStartDate,
  expectedDuration,
  setExpectedDuration,
  durationUnit,
  setDurationUnit,
  workingCapacity,
  setWorkingCapacity,
  fuelArrangement,
  setFuelArrangement,
  siteAccessibility,
  setSiteAccessibility,
  operatorRequired,
  setOperatorRequired,
  transportNeeded,
  setTransportNeeded,
  specialInstructions,
  setSpecialInstructions,
  submitting,
  onBackHome,
  onSubmit,
}: MachineryRequestWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showExtra, setShowExtra] = useState(false);

  const handleBack = () => {
    if (step === 1) onBackHome();
    else setStep((s) => (s === 3 ? 2 : 1));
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
      }}
    >
      <div>
        {/* Clean Header + Progress Bar */}
        <header style={{ padding: 'max(16px, env(safe-area-inset-top)) 20px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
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
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: 700,
                color: colors.asphalt,
                backgroundColor: '#F2F9F9',
                padding: '4px 10px',
                borderRadius: '999px',
              }}
            >
              {selectedEquipmentName}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: colors.gravelGrey }}>
              {step}/3
            </span>
          </div>
          <div style={{ width: '100%', height: '5px', borderRadius: '999px', backgroundColor: '#E7EFEF', overflow: 'hidden' }}>
            <div style={{ width: progressPercent, height: '100%', borderRadius: '999px', backgroundColor: colors.asphalt, transition: 'width 260ms ease' }} />
          </div>
        </header>

        {/* Step Content */}
        <div key={step} className="anim-step-forward" style={{ padding: '18px 20px' }}>
          {step === 1 && (
            <div>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#F2F9F9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <MapPin size={22} color={colors.asphalt} />
              </div>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 6vw, 28px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#084B52', marginBottom: '6px' }}>
                Where is the project?
              </h1>
              <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#345256', marginBottom: '22px', lineHeight: 1.45 }}>
                Tell us the site location and the job you need done.
              </p>

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                Project Location *
              </label>
              <input
                value={projectLocation}
                onChange={(e) => setProjectLocation(e.target.value)}
                placeholder="e.g. East Legon Hills, Accra"
                style={{
                  width: '100%',
                  height: '50px',
                  padding: '0 14px',
                  borderRadius: '12px',
                  border: `1.5px solid ${colors.asphalt}`,
                  backgroundColor: '#FAFDFD',
                  fontSize: '15px',
                  marginBottom: '16px',
                }}
              />

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                Description of Work *
              </label>
              <textarea
                rows={3}
                value={workDescription}
                onChange={(e) => setWorkDescription(e.target.value)}
                placeholder="e.g. Site clearing, trenching, or foundation excavation"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: `1px solid ${colors.grey200}`,
                  backgroundColor: '#FAFDFD',
                  fontSize: '15px',
                }}
              />
            </div>
          )}

          {step === 2 && (
            <div>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#F2F9F9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Calendar size={22} color={colors.asphalt} />
              </div>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 6vw, 28px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#084B52', marginBottom: '6px' }}>
                When &amp; for how long?
              </h1>
              <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#345256', marginBottom: '22px', lineHeight: 1.45 }}>
                Pick your preferred start date and estimated duration.
              </p>

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{
                  width: '100%',
                  height: '50px',
                  padding: '0 14px',
                  borderRadius: '12px',
                  border: `1.5px solid ${colors.asphalt}`,
                  backgroundColor: '#FAFDFD',
                  fontSize: '15px',
                  marginBottom: '18px',
                }}
              />

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                Duration
              </label>
              <input
                type="number"
                min={1}
                value={expectedDuration}
                onChange={(e) => setExpectedDuration(e.target.value)}
                style={{
                  width: '100%',
                  height: '50px',
                  padding: '0 14px',
                  borderRadius: '12px',
                  border: `1px solid ${colors.grey200}`,
                  backgroundColor: '#FAFDFD',
                  fontSize: '16px',
                  fontWeight: 700,
                  marginBottom: '14px',
                }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                {(['HOURS', 'DAYS', 'WEEKS', 'MONTHS'] as const).map((unit) => {
                  const active = durationUnit === unit;
                  return (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setDurationUnit(unit)}
                      style={{
                        height: '44px',
                        borderRadius: '12px',
                        border: `1.5px solid ${active ? colors.asphalt : colors.grey200}`,
                        backgroundColor: active ? colors.asphalt : '#FAFDFD',
                        color: active ? colors.safetyAmber : '#084B52',
                        fontSize: '13px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {unit.charAt(0) + unit.slice(1).toLowerCase()}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#F2F9F9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Wrench size={22} color={colors.asphalt} />
              </div>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 6vw, 28px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#084B52', marginBottom: '6px' }}>
                Site &amp; operator setup
              </h1>
              <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#345256', marginBottom: '18px', lineHeight: 1.45 }}>
                Confirm what you need included with the machine.
              </p>

              {/* Tappable Setup Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                {[
                  { label: 'Include Certified Operator', sub: 'Experienced Vagrova operator on site', checked: operatorRequired, toggle: () => setOperatorRequired(!operatorRequired) },
                  { label: 'Include Lowbed Mobilisation', sub: 'Transport machine to & from your site', checked: transportNeeded, toggle: () => setTransportNeeded(!transportNeeded) },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={opt.toggle}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius: '14px',
                      border: `1.5px solid ${opt.checked ? colors.asphalt : colors.grey200}`,
                      backgroundColor: opt.checked ? '#F2F9F9' : '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '14.5px', fontWeight: 800, color: '#084B52' }}>{opt.label}</div>
                      <div style={{ fontSize: '12px', color: '#456367', marginTop: '2px' }}>{opt.sub}</div>
                    </div>
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '999px',
                        backgroundColor: opt.checked ? colors.asphalt : '#E7EFEF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {opt.checked && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                    </div>
                  </button>
                ))}
              </div>

              {/* Fuel Pills */}
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                Fuel Arrangement
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
                {[
                  { id: 'COMPANY_SUPPLIED', label: 'Company Supplied' },
                  { id: 'CUSTOMER_SUPPLIED', label: 'Customer Supplied' },
                ].map((f) => {
                  const active = fuelArrangement === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFuelArrangement(f.id as any)}
                      style={{
                        height: '44px',
                        borderRadius: '12px',
                        border: `1.5px solid ${active ? colors.asphalt : colors.grey200}`,
                        backgroundColor: active ? colors.asphalt : '#FAFDFD',
                        color: active ? '#FFFFFF' : '#084B52',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              {/* Optional Site Details Toggle */}
              <button
                type="button"
                onClick={() => setShowExtra((v) => !v)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '4px 0',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: colors.asphalt,
                  textDecoration: 'underline',
                  marginBottom: '12px',
                  cursor: 'pointer',
                }}
              >
                {showExtra ? 'Hide extra site notes' : '+ Add capacity, terrain & special instructions (optional)'}
              </button>

              {showExtra && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                  <input
                    value={workingCapacity}
                    onChange={(e) => setWorkingCapacity(e.target.value)}
                    placeholder="Working capacity (e.g. 20-ton class)"
                    style={{ width: '100%', height: '44px', padding: '0 12px', borderRadius: '10px', border: `1px solid ${colors.grey200}`, backgroundColor: '#FAFDFD', fontSize: '13.5px' }}
                  />
                  <input
                    value={siteAccessibility}
                    onChange={(e) => setSiteAccessibility(e.target.value)}
                    placeholder="Terrain / gate access (e.g. Gravel road, wide gate)"
                    style={{ width: '100%', height: '44px', padding: '0 12px', borderRadius: '10px', border: `1px solid ${colors.grey200}`, backgroundColor: '#FAFDFD', fontSize: '13.5px' }}
                  />
                  <input
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Special instructions (permits, shift hours...)"
                    style={{ width: '100%', height: '44px', padding: '0 12px', borderRadius: '10px', border: `1px solid ${colors.grey200}`, backgroundColor: '#FAFDFD', fontSize: '13.5px' }}
                  />
                </div>
              )}

              <PriceEstimateCard equipment={selectedEquipmentObj} mode="MACHINERY" />
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div style={{ padding: '12px 20px max(22px, env(safe-area-inset-bottom))', borderTop: `1px solid ${colors.grey200}`, backgroundColor: '#FFFFFF' }}>
        {step < 3 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
            className="vagrova-card-tap"
            style={{
              width: '100%',
              height: '54px',
              borderRadius: '14px',
              backgroundColor: colors.safetyAmber,
              color: '#084B52',
              border: 'none',
              fontFamily: 'var(--font-heading)',
              fontSize: '16px',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <span>Next</span>
            <ArrowRight size={18} />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={onSubmit}
            className="vagrova-card-tap"
            style={{
              width: '100%',
              height: '54px',
              borderRadius: '14px',
              backgroundColor: colors.safetyAmber,
              color: '#084B52',
              border: 'none',
              fontFamily: 'var(--font-heading)',
              fontSize: '16px',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <span>{submitting ? 'Submitting Request...' : 'Submit Machinery Request'}</span>
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
