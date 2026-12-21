'use client';

import React from 'react';
import { ArrowLeft, Siren, User } from 'lucide-react';
import { colors } from '@vagrova/ui';

interface ServiceHubScreenProps {
  customerName: string;
  language: 'EN' | 'TWI' | 'GA';
  onCycleLanguage: () => void;
  onBack: () => void;
  onSelectCategory: (category: 'CRANE' | 'CARGO' | 'MACHINERY' | 'BUS') => void;
  onEmergencyDelivery: () => void;
}

const SERVICE_CARDS: Array<{
  id: 'CRANE' | 'CARGO' | 'MACHINERY' | 'BUS';
  label: string;
  img: string;
}> = [
  { id: 'CRANE', label: 'Crane Service', img: '/trucks/heavy-plant.jpg' },
  { id: 'CARGO', label: 'Cargo & Trucks', img: '/trucks/book-truck.jpg' },
  { id: 'MACHINERY', label: 'Heavy Machinery', img: '/trucks/excavator-tile.jpg' },
  { id: 'BUS', label: 'Bus Transport', img: '/trucks/bus-tile.jpg' },
];

export default function ServiceHubScreen({
  customerName,
  language,
  onCycleLanguage,
  onBack,
  onSelectCategory,
  onEmergencyDelivery,
}: ServiceHubScreenProps) {
  return (
    <div
      className="anim-screen-slide"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#F8FBFA',
        minHeight: '100dvh',
        padding: 'max(16px, env(safe-area-inset-top)) 20px max(22px, env(safe-area-inset-bottom))',
      }}
    >
      {/* Top Bar */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to map"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '999px',
            border: `1px solid ${colors.grey200}`,
            backgroundColor: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={16} color={colors.asphalt} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '999px',
              backgroundColor: '#E7EFEF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <User size={15} color={colors.asphalt} />
          </div>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#084B52' }}>
            {customerName ? customerName.split(' ')[0] : 'Guest'}
          </span>
        </div>
      </header>

      {/* Center Brand + 2x2 Grid (Image 3 layout) */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '16px',
              backgroundColor: colors.asphalt,
              margin: '0 auto 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(13, 109, 120, 0.2)',
            }}
          >
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 900, fontSize: '26px', color: colors.safetyAmber }}>
              V
            </span>
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '22px',
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: '#084B52',
              marginBottom: '4px',
            }}
          >
            VAGROVA
          </h1>
          <p style={{ fontSize: '13px', fontWeight: 600, color: '#5A767A' }}>
            Your haulage, cranes &amp; machinery in one place
          </p>
        </div>

        {/* 2x2 Airy Service Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '22px' }}>
          {SERVICE_CARDS.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectCategory(card.id)}
              className="vagrova-card-tap anim-pop-stagger"
              style={{
                backgroundColor: '#FFFFFF',
                border: `1px solid ${colors.grey200}`,
                borderRadius: '18px',
                padding: '18px 12px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                boxShadow: '0 6px 18px rgba(13, 109, 120, 0.06)',
                cursor: 'pointer',
                animationDelay: `${idx * 45}ms`,
              }}
            >
              <div style={{ width: '100%', height: '78px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img
                  src={card.img}
                  alt={card.label}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }}
                />
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '14.5px', fontWeight: 800, color: '#084B52' }}>
                {card.label}
              </span>
            </button>
          ))}
        </div>
      </main>

      {/* Bottom Emergency Delivery Priority Pill */}
      <button
        type="button"
        onClick={onEmergencyDelivery}
        className="vagrova-card-tap"
        style={{
          width: '100%',
          height: '52px',
          borderRadius: '999px',
          backgroundColor: colors.rustRed,
          color: '#FFFFFF',
          border: 'none',
          fontFamily: 'var(--font-heading)',
          fontSize: '15px',
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          cursor: 'pointer',
          boxShadow: '0 6px 16px rgba(192, 57, 43, 0.25)',
        }}
      >
        <Siren size={17} color="#FFFFFF" />
        <span>Emergency Delivery (Urgent Dispatch)</span>
      </button>
    </div>
  );
}
