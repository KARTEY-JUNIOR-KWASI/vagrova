'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Package } from 'lucide-react';
import { colors } from '@vagrova/ui';

interface LoadCategoryOption {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: string | number }>;
}

interface LoadDetailsWizardProps {
  categories: ReadonlyArray<LoadCategoryOption>;
  loadCategory: string;
  setLoadCategory: (id: string) => void;
  weightTonnes: string;
  setWeightTonnes: (v: string) => void;
  loadDescription: string;
  setLoadDescription: (v: string) => void;
  isOversized: boolean;
  setIsOversized: (v: boolean) => void;
  needLoadingHelp: boolean;
  setNeedLoadingHelp: (v: boolean) => void;
  needOffloadingHelp: boolean;
  setNeedOffloadingHelp: (v: boolean) => void;
  isHazardous: boolean;
  setIsHazardous: (v: boolean) => void;
  onBackToVehicles: () => void;
  onContinueToPhotos: () => void;
}

export default function LoadDetailsWizard({
  categories,
  loadCategory,
  setLoadCategory,
  weightTonnes,
  setWeightTonnes,
  loadDescription,
  setLoadDescription,
  isOversized,
  setIsOversized,
  needLoadingHelp,
  setNeedLoadingHelp,
  needOffloadingHelp,
  setNeedOffloadingHelp,
  isHazardous,
  setIsHazardous,
  onBackToVehicles,
  onContinueToPhotos,
}: LoadDetailsWizardProps) {
  const [step, setStep] = useState<1 | 2>(1);

  const handleBack = () => {
    if (step === 1) onBackToVehicles();
    else setStep(1);
  };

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
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 800, color: '#084B52' }}>
              Load Details
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: colors.gravelGrey }}>
              {step}/2
            </span>
          </div>
          <div style={{ width: '100%', height: '5px', borderRadius: '999px', backgroundColor: '#E7EFEF', overflow: 'hidden' }}>
            <div style={{ width: step === 1 ? '50%' : '100%', height: '100%', borderRadius: '999px', backgroundColor: colors.asphalt, transition: 'width 260ms ease' }} />
          </div>
        </header>

        <div key={step} className="anim-step-forward" style={{ padding: '18px 20px' }}>
          {step === 1 && (
            <div>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#F2F9F9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Package size={22} color={colors.asphalt} />
              </div>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 6vw, 28px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#084B52', marginBottom: '6px' }}>
                What are you moving?
              </h1>
              <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#345256', marginBottom: '18px', lineHeight: 1.45 }}>
                Pick a load type and estimated weight.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const active = loadCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setLoadCategory(cat.id)}
                      className="vagrova-card-tap"
                      style={{
                        padding: '14px 12px',
                        borderRadius: '14px',
                        border: `1.5px solid ${active ? colors.asphalt : colors.grey200}`,
                        backgroundColor: active ? colors.asphalt : '#FAFDFD',
                        color: active ? colors.safetyAmber : '#084B52',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        fontSize: '13.5px',
                        fontWeight: 800,
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <Icon size={18} />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                Estimated Weight (Tonnes)
              </label>
              <input
                type="number"
                value={weightTonnes}
                onChange={(e) => setWeightTonnes(e.target.value)}
                placeholder="e.g. 20"
                style={{
                  width: '100%',
                  height: '50px',
                  border: `1.5px solid ${colors.asphalt}`,
                  borderRadius: '12px',
                  padding: '0 14px',
                  fontSize: '16px',
                  fontWeight: 700,
                  backgroundColor: '#FAFDFD',
                }}
              />
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 6vw, 28px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#084B52', marginBottom: '6px' }}>
                Cargo notes &amp; handling
              </h1>
              <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#345256', marginBottom: '18px', lineHeight: 1.45 }}>
                Add a brief description and any special handling needed.
              </p>

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                Cargo Description
              </label>
              <textarea
                value={loadDescription}
                onChange={(e) => setLoadDescription(e.target.value)}
                rows={3}
                placeholder="e.g. 40ft container, steel rods, or bags of cement"
                style={{
                  width: '100%',
                  border: `1px solid ${colors.grey200}`,
                  borderRadius: '12px',
                  padding: '12px 14px',
                  fontSize: '15px',
                  backgroundColor: '#FAFDFD',
                  marginBottom: '18px',
                }}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Oversized or wide load', checked: isOversized, set: setIsOversized },
                  { label: 'Loading help needed at pickup', checked: needLoadingHelp, set: setNeedLoadingHelp },
                  { label: 'Offloading help needed at delivery', checked: needOffloadingHelp, set: setNeedOffloadingHelp },
                  { label: 'Fragile or hazardous goods', checked: isHazardous, set: setIsHazardous },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => opt.set(!opt.checked)}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius: '14px',
                      border: `1.5px solid ${opt.checked ? colors.asphalt : colors.grey200}`,
                      backgroundColor: opt.checked ? '#F2F9F9' : '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '14px',
                      fontWeight: 700,
                      color: '#084B52',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{opt.label}</span>
                    <div
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '999px',
                        backgroundColor: opt.checked ? colors.asphalt : '#E7EFEF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {opt.checked && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: '12px 20px max(22px, env(safe-area-inset-bottom))', borderTop: `1px solid ${colors.grey200}`, backgroundColor: '#FFFFFF' }}>
        <button
          type="button"
          onClick={() => (step === 1 ? setStep(2) : onContinueToPhotos())}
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
          <span>{step === 1 ? 'Next' : 'Continue to Photos'}</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
