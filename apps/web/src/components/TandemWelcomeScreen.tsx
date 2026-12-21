'use client';

import React from 'react';
import { ArrowRight, Phone, Truck } from 'lucide-react';
import { colors } from '@vagrova/ui';

interface TandemWelcomeScreenProps {
  language: 'EN' | 'TWI' | 'GA';
  onChangeLanguage: (lang: 'EN' | 'TWI' | 'GA') => void;
  onGetStarted: () => void;
  onSignIn: () => void;
  onDriverOnboarding: () => void;
}

const ORBIT_CATEGORIES = [
  {
    id: 'crane',
    label: 'Crane',
    image: '/trucks/heavy-plant.jpg',
    top: '0%',
    left: '50%',
  },
  {
    id: 'cargo',
    label: 'Cargo',
    image: '/trucks/book-truck.jpg',
    top: '50%',
    left: '100%',
  },
  {
    id: 'machinery',
    label: 'Machinery',
    image: '/trucks/excavator-tile.jpg',
    top: '100%',
    left: '50%',
  },
  {
    id: 'bus',
    label: 'Bus',
    image: '/trucks/bus-tile.jpg',
    top: '50%',
    left: '0%',
  },
] as const;

export default function TandemWelcomeScreen({
  language,
  onChangeLanguage,
  onGetStarted,
  onSignIn,
  onDriverOnboarding,
}: TandemWelcomeScreenProps) {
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
      <style>{`
        @keyframes vagrovaOrbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes vagrovaCounterOrbit {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(-360deg); }
        }
        @keyframes vagrovaPulseRing {
          0%, 100% { transform: scale(1); opacity: 0.55; }
          50% { transform: scale(1.06); opacity: 0.9; }
        }
      `}</style>

      {/* Top Bar */}
      <header
        style={{
          padding: 'max(18px, env(safe-area-inset-top)) 20px 10px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <img
          src="/vagrova-logo.png"
          alt="Vagrova"
          style={{ height: '26px', width: 'auto', display: 'block', mixBlendMode: 'multiply' }}
        />
        <div
          style={{
            display: 'flex',
            border: `1px solid ${colors.grey200}`,
            borderRadius: '999px',
            overflow: 'hidden',
            backgroundColor: '#F7FAFA',
          }}
        >
          {(['EN', 'TWI', 'GA'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onChangeLanguage(lang)}
              style={{
                padding: '5px 10px',
                fontSize: '11px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: language === lang ? colors.asphalt : 'transparent',
                color: language === lang ? colors.safetyAmber : colors.gravelGrey,
              }}
            >
              {lang}
            </button>
          ))}
        </div>
      </header>

      {/* Center Rotating 4-Category Showcase + Tandem-style Value Copy */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '12px 24px 16px',
          textAlign: 'center',
        }}
      >
        {/* Orbital Ring Stage — fluid sizing for 320px iPhone SE up to Pro Max & Android */}
        <div
          style={{
            position: 'relative',
            width: 'clamp(200px, 58vw, 252px)',
            height: 'clamp(200px, 58vw, 252px)',
            margin: 'clamp(4px, 1.5vh, 10px) auto clamp(16px, 3vh, 26px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Soft ambient teal backdrop */}
          <div
            style={{
              position: 'absolute',
              inset: '22px',
              borderRadius: '999px',
              background:
                'radial-gradient(circle, rgba(13,109,120,0.12) 0%, rgba(13,109,120,0.03) 65%, transparent 100%)',
              animation: 'vagrovaPulseRing 4s ease-in-out infinite',
            }}
          />

          {/* Dashed orbital track */}
          <div
            style={{
              position: 'absolute',
              inset: '20px',
              borderRadius: '999px',
              border: '1.5px dashed rgba(13, 109, 120, 0.24)',
            }}
          />

          {/* Center VAGROVA Emblem */}
          <div
            style={{
              width: 'clamp(58px, 16vw, 72px)',
              height: 'clamp(58px, 16vw, 72px)',
              borderRadius: '999px',
              backgroundColor: colors.asphalt,
              boxShadow: '0 10px 24px rgba(13, 109, 120, 0.24)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
              border: '3px solid #FFFFFF',
            }}
          >
            <svg viewBox="0 0 48 48" width="30" height="30" fill="none" aria-hidden="true">
              <path d="M8 10L21 40L26.5 29L17 10H8Z" fill={colors.safetyAmber} />
              <path d="M31 10L21 40L26.5 40L40 10H31Z" fill="#FFFFFF" />
            </svg>
          </div>

          {/* Rotating Container holding all 4 Category Pictures */}
          <div
            style={{
              position: 'absolute',
              inset: '20px',
              animation: 'vagrovaOrbit 18s linear infinite',
            }}
          >
            {ORBIT_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                style={{
                  position: 'absolute',
                  top: cat.top,
                  left: cat.left,
                  width: 'clamp(64px, 18vw, 76px)',
                  height: 'clamp(64px, 18vw, 76px)',
                  borderRadius: '18px',
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${colors.grey200}`,
                  boxShadow: '0 8px 20px rgba(13, 109, 120, 0.14)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '5px 5px 4px',
                  animation: 'vagrovaCounterOrbit 18s linear infinite',
                }}
              >
                <img
                  src={cat.image}
                  alt={cat.label}
                  style={{
                    width: 'clamp(38px, 11vw, 50px)',
                    height: 'clamp(32px, 9.5vw, 42px)',
                    objectFit: 'contain',
                    mixBlendMode: 'multiply',
                    display: 'block',
                  }}
                />
                <span
                  style={{
                    fontSize: 'clamp(9.5px, 2.6vw, 11px)',
                    fontWeight: 900,
                    letterSpacing: '-0.01em',
                    color: '#084B52',
                    lineHeight: 1.1,
                    marginTop: '2px',
                  }}
                >
                  {cat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Tandem-Style Bold Mobile Headline & Subcopy */}
        <h1
          className="anim-fade-up"
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(24px, 6.5vw, 31px)',
            fontWeight: 900,
            letterSpacing: '-0.03em',
            color: '#084B52',
            lineHeight: 1.1,
            marginBottom: '10px',
            maxWidth: '330px',
            animationDelay: '60ms',
          }}
        >
          Move anything across Ghana, fast.
        </h1>
        <p
          className="anim-fade-up"
          style={{
            fontSize: 'clamp(13.5px, 3.8vw, 15.5px)',
            fontWeight: 600,
            color: '#345256',
            lineHeight: 1.45,
            maxWidth: '320px',
            marginBottom: 'clamp(16px, 3vh, 26px)',
            animationDelay: '120ms',
          }}
        >
          Book verified cranes, cargo trucks, heavy machinery &amp; buses in seconds—with live tracking and upfront pricing.
        </p>

        {/* Primary & Secondary CTAs */}
        <div
          className="anim-fade-up"
          style={{
            width: '100%',
            maxWidth: '340px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            animationDelay: '180ms',
          }}
        >
          <button
            type="button"
            onClick={onGetStarted}
            className="vagrova-card-tap"
            style={{
              width: '100%',
              height: '56px',
              borderRadius: '14px',
              backgroundColor: colors.safetyAmber,
              color: '#084B52',
              border: 'none',
              fontFamily: 'var(--font-heading)',
              fontSize: '17px',
              fontWeight: 900,
              letterSpacing: '-0.01em',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              boxShadow: '0 6px 18px rgba(245, 180, 0, 0.3)',
            }}
          >
            <span>Get Started</span>
            <ArrowRight size={19} strokeWidth={2.5} />
          </button>

          <button
            type="button"
            onClick={onSignIn}
            className="vagrova-card-tap"
            style={{
              width: '100%',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#F4F8F8',
              color: '#084B52',
              border: `1.5px solid ${colors.grey200}`,
              fontSize: '15px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            I already have an account
          </button>
        </div>
      </main>

      {/* Subtle Footer Links (Driver Onboarding + Dispatch) */}
      <footer
        style={{
          padding: '12px 20px max(18px, env(safe-area-inset-bottom))',
          borderTop: `1px solid ${colors.grey200}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          backgroundColor: '#FAFDFD',
        }}
      >
        <button
          type="button"
          onClick={onDriverOnboarding}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12.5px',
            fontWeight: 700,
            color: colors.asphalt,
            cursor: 'pointer',
          }}
        >
          <Truck size={15} color={colors.asphalt} />
          <span>Drive / List a Truck</span>
        </button>

        <a
          href="tel:+233302000000"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '12.5px',
            fontWeight: 700,
            color: colors.gravelGrey,
            textDecoration: 'none',
          }}
        >
          <Phone size={13} color={colors.asphalt} />
          <span>Dispatch Help</span>
        </a>
      </footer>
    </div>
  );
}
