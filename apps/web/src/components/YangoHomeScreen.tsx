'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { colors } from '@vagrova/ui';
import {
  FileText,
  Globe,
  LocateFixed,
  LogOut,
  Menu,
  Phone,
  ShieldCheck,
  Siren,
  Truck,
  User,
  X,
} from 'lucide-react';
import { NotificationBellButton } from '@/components/InAppNotifications';

const RouteMap = dynamic(() => import('@/components/RouteMap'), {
  ssr: false,
  loading: () => (
    <div style={{ height: '100%', backgroundColor: '#E5ECEE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.gravelGrey, fontSize: '13px', fontWeight: 600 }}>
      Loading Accra map...
    </div>
  ),
});

interface YangoHomeScreenProps {
  customerName: string;
  isReturningClient: boolean;
  totalTrips: number;
  language: 'EN' | 'TWI' | 'GA';
  onCycleLanguage: () => void;
  unreadNotifications: number;
  onOpenNotifications: () => void;
  pickupAddress: string;
  popularLocations: ReadonlyArray<{ name: string; area: string; eta: string }>;
  lastBooking: {
    equipmentId?: string | null;
    equipmentName: string;
    serviceGroup: 'TRANSPORT' | 'MACHINERY';
    pickupAddress: string;
    deliveryAddress: string;
  } | null;
  onQuickDestination: (destination: string) => void;
  onOpenSearch: () => void;
  onOpenServiceHub?: () => void;
  onSelectCategory: (category: 'CRANE' | 'CARGO' | 'MACHINERY' | 'BUS') => void;
  onEmergencyDelivery: () => void;
  onRebookLast: () => void;
  onOpenJobs?: () => void;
  onEditProfile?: () => void;
  onSignOut?: () => void;
}

export default function YangoHomeScreen({
  customerName,
  totalTrips,
  language,
  onCycleLanguage,
  unreadNotifications,
  onOpenNotifications,
  pickupAddress,
  onOpenSearch,
  onOpenServiceHub,
  onSelectCategory,
  onEmergencyDelivery,
  onOpenJobs,
  onEditProfile,
  onSignOut,
}: YangoHomeScreenProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<'CARGO' | 'MACHINERY'>('CARGO');

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
        backgroundColor: '#FFFFFF',
        overflowX: 'hidden',
      }}
    >
      {/* 1. Clean Uncluttered Map Hero (Image 2 Inspired — zero text/pills blocking the map) */}
      <div
        style={{
          position: 'relative',
          flex: '1 1 auto',
          minHeight: 'clamp(360px, 56dvh, 520px)',
          width: '100%',
          overflow: 'hidden',
          backgroundColor: '#E5ECEE',
        }}
      >
        <RouteMap
          height="100%"
          showLiveTruck={false}
          pickupLabel={pickupAddress || 'Accra, GH'}
          dropoffLabel="Tema Port"
        />

        {/* Minimal Floating Header (Left: V Badge, Right: Emergency + Bell + Menu) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 500,
            padding: 'calc(env(safe-area-inset-top, 0px) + 14px) 16px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '999px',
              backgroundColor: colors.asphalt,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(13, 109, 120, 0.28)',
            }}
          >
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 900, fontSize: '18px', color: colors.safetyAmber }}>
              V
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={onEmergencyDelivery}
              aria-label="Emergency Delivery"
              className="vagrova-card-tap"
              style={{
                height: '36px',
                padding: '0 11px',
                borderRadius: '999px',
                border: '1px solid #A93226',
                backgroundColor: colors.rustRed,
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(192, 57, 43, 0.28)',
              }}
            >
              <Siren size={14} color="#FFFFFF" strokeWidth={2.4} />
              <span>Emergency</span>
            </button>

            <NotificationBellButton
              unreadCount={unreadNotifications}
              onClick={onOpenNotifications}
            />

            {(onOpenJobs || onEditProfile || onSignOut) && (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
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
                  boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
                }}
              >
                <Menu size={16} color={colors.asphalt} />
              </button>
            )}
          </div>
        </div>

        {/* Center Floating Pickup Pin */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '54%',
            transform: 'translate(-50%, -50%)',
            zIndex: 480,
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '7px 11px',
            boxShadow: '0 8px 20px rgba(0,0,0,0.16)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '8px',
              backgroundColor: colors.asphalt,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Truck size={14} color={colors.safetyAmber} />
          </div>
          <div>
            <div style={{ fontSize: '10px', color: colors.gravelGrey, fontWeight: 600, lineHeight: 1.1 }}>Pickup</div>
            <div style={{ fontSize: '12px', color: colors.asphalt, fontWeight: 800, lineHeight: 1.2 }}>Ready</div>
          </div>
        </div>

        {/* Bottom-Right GPS Re-center Button */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Set pickup location"
          style={{
            position: 'absolute',
            right: '14px',
            bottom: '34px',
            zIndex: 500,
            width: '40px',
            height: '40px',
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: `1px solid ${colors.grey200}`,
            boxShadow: '0 6px 16px rgba(0,0,0,0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <LocateFixed size={18} color={colors.asphalt} />
        </button>
      </div>

      {/* 2. Clean Image-2 Inspired Bottom Sheet (2 Side-by-Side Cards + Quote Row + Primary CTA) */}
      <div
        style={{
          marginTop: '-22px',
          position: 'relative',
          zIndex: 520,
          backgroundColor: '#FFFFFF',
          borderTopLeftRadius: '26px',
          borderTopRightRadius: '26px',
          padding: '12px 18px max(20px, env(safe-area-inset-bottom))',
          boxShadow: '0 -8px 26px rgba(0, 0, 0, 0.08)',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '4px',
            borderRadius: '999px',
            backgroundColor: '#DCE5E7',
            margin: '0 auto 14px',
          }}
        />

        {/* 2 Large Side-by-Side Vehicle Cards (Image 2 style) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
          <button
            type="button"
            onClick={() => {
              setSelectedCard('CARGO');
              onSelectCategory('CARGO');
            }}
            className="vagrova-card-tap"
            style={{
              backgroundColor: selectedCard === 'CARGO' ? '#F2F9F9' : '#FFFFFF',
              border: selectedCard === 'CARGO' ? `2px solid ${colors.asphalt}` : `1.5px solid ${colors.grey200}`,
              borderRadius: '18px',
              padding: '12px',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <div style={{ width: '100%', height: '68px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
              <img
                src="/trucks/book-truck.jpg"
                alt="Cargo & Crane"
                style={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }}
              />
            </div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: 900, color: '#084B52' }}>
              Cargo &amp; Crane
            </div>
            <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#5A767A', marginTop: '2px' }}>
              Trucks, flatbeds &amp; lifting
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedCard('MACHINERY');
              onSelectCategory('MACHINERY');
            }}
            className="vagrova-card-tap"
            style={{
              backgroundColor: selectedCard === 'MACHINERY' ? '#F2F9F9' : '#FFFFFF',
              border: selectedCard === 'MACHINERY' ? `2px solid ${colors.asphalt}` : `1.5px solid ${colors.grey200}`,
              borderRadius: '18px',
              padding: '12px',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <div style={{ width: '100%', height: '68px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
              <img
                src="/trucks/excavator-tile.jpg"
                alt="Machinery & Bus"
                style={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }}
              />
            </div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: 900, color: '#084B52' }}>
              Machinery &amp; Bus
            </div>
            <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#5A767A', marginTop: '2px' }}>
              Plant hire &amp; group buses
            </div>
          </button>
        </div>

        {/* Clean Single-Line Info Row (Image 2 style) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 2px 12px',
            fontSize: '12.5px',
            fontWeight: 700,
            color: '#345256',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={15} color={colors.weighbridgeGreen} />
            <span>Quote by Phone</span>
          </span>
          <span style={{ color: '#084B52', fontWeight: 800 }}>MoMo / Bank</span>
        </div>

        {/* Single Primary Pill CTA → Opens Image 3 Follow-Up Screen */}
        <button
          type="button"
          onClick={onOpenServiceHub || onOpenSearch}
          className="vagrova-card-tap"
          style={{
            width: '100%',
            height: '54px',
            borderRadius: '999px',
            backgroundColor: colors.asphalt,
            color: colors.safetyAmber,
            border: 'none',
            fontFamily: 'var(--font-heading)',
            fontSize: '16px',
            fontWeight: 900,
            cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(13, 109, 120, 0.22)',
          }}
        >
          Request Service →
        </button>
      </div>

      {/* Slide-Over Account & Operations Drawer */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(8, 75, 82, 0.45)',
            zIndex: 900,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="anim-step-forward"
            style={{
              width: 'min(82vw, 310px)',
              height: '100dvh',
              backgroundColor: '#FFFFFF',
              padding: 'max(20px, env(safe-area-inset-top)) 18px max(24px, env(safe-area-inset-bottom))',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '-12px 0 32px rgba(0,0,0,0.16)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                <img src="/vagrova-logo.png" alt="Vagrova" style={{ height: '24px', width: 'auto', mixBlendMode: 'multiply' }} />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '999px',
                    border: `1px solid ${colors.grey200}`,
                    backgroundColor: '#F7FAFA',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <X size={16} color={colors.asphalt} />
                </button>
              </div>

              <div style={{ backgroundColor: '#F3F9F9', border: `1px solid ${colors.grey200}`, borderRadius: '14px', padding: '14px', marginBottom: '18px' }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 800, color: '#084B52' }}>
                  {customerName || 'Vagrova Client'}
                </div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#456367', marginTop: '2px' }}>
                  {totalTrips > 0 ? `${totalTrips} completed trip${totalTrips === 1 ? '' : 's'}` : 'Verified Customer Account'}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {onOpenJobs && (
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); onOpenJobs(); }}
                    style={{ width: '100%', padding: '12px 10px', borderRadius: '10px', border: 'none', backgroundColor: 'transparent', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14.5px', fontWeight: 700, color: '#084B52', cursor: 'pointer', textAlign: 'left' }}
                  >
                    <FileText size={18} color={colors.asphalt} />
                    <span>My Jobs &amp; Waybills</span>
                  </button>
                )}

                {onEditProfile && (
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); onEditProfile(); }}
                    style={{ width: '100%', padding: '12px 10px', borderRadius: '10px', border: 'none', backgroundColor: 'transparent', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14.5px', fontWeight: 700, color: '#084B52', cursor: 'pointer', textAlign: 'left' }}
                  >
                    <User size={18} color={colors.asphalt} />
                    <span>Account &amp; Profile</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onCycleLanguage}
                  style={{ width: '100%', padding: '12px 10px', borderRadius: '10px', border: 'none', backgroundColor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '14.5px', fontWeight: 700, color: '#084B52', cursor: 'pointer' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Globe size={18} color={colors.asphalt} />
                    <span>Language</span>
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: 800, padding: '3px 8px', borderRadius: '999px', backgroundColor: '#EBF2F3', color: colors.asphalt }}>
                    {language}
                  </span>
                </button>

                <a
                  href="tel:+233302000000"
                  style={{ width: '100%', padding: '12px 10px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14.5px', fontWeight: 700, color: '#084B52', textDecoration: 'none' }}
                >
                  <Phone size={18} color={colors.asphalt} />
                  <span>Call Dispatch Desk</span>
                </a>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px', paddingTop: '12px', borderTop: `1px solid ${colors.grey200}`, fontSize: '11px' }}>
                <Link href="/legal?tab=privacy" style={{ color: colors.gravelGrey }}>Privacy</Link>
                <Link href="/legal?tab=terms" style={{ color: colors.gravelGrey }}>Terms</Link>
                <Link href="/legal?tab=refund" style={{ color: colors.gravelGrey }}>Refunds</Link>
              </div>
            </div>

            {onSignOut && (
              <button
                type="button"
                onClick={() => { setMenuOpen(false); onSignOut(); }}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '12px', border: `1px solid ${colors.grey200}`, backgroundColor: '#FAFDFD', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 800, color: colors.rustRed, cursor: 'pointer' }}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
