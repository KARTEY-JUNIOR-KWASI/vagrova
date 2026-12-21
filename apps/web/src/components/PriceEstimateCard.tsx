'use client';

import React from 'react';
import { colors } from '@vagrova/ui';
import { PhoneCall, ShieldCheck } from 'lucide-react';

export interface EquipmentRateInfo {
  id?: string;
  code?: string;
  name: string;
  pricingModel?: string;
  baseRateMinor?: string | number;
  unitRateMinor?: string | number;
  mobilisationMinor?: string | number;
}

const DEFAULT_RATES_BY_NAME: Record<string, { pricingModel: string; base: number; unit: number; mob: number }> = {
  'Cargo Station': { pricingModel: 'PROJECT_CONTRACT', base: 1500, unit: 0, mob: 0 },
  Crane: { pricingModel: 'HOURLY', base: 2500, unit: 650, mob: 800 },
  'Flatbed Truck': { pricingModel: 'PER_KM', base: 1800, unit: 35, mob: 0 },
  Forklift: { pricingModel: 'HOURLY', base: 1200, unit: 350, mob: 500 },
  'Lowbed Truck': { pricingModel: 'PER_KM', base: 2800, unit: 50, mob: 0 },
  'Tipper Truck': { pricingModel: 'PER_KM', base: 1200, unit: 30, mob: 0 },
  'Towing Truck': { pricingModel: 'PER_KM', base: 900, unit: 25, mob: 0 },
  Trailer: { pricingModel: 'PER_KM', base: 1600, unit: 34, mob: 0 },
  Backhoe: { pricingModel: 'DAILY', base: 3200, unit: 3200, mob: 1200 },
  'Dozer / Bulldozer': { pricingModel: 'DAILY', base: 5200, unit: 5200, mob: 2000 },
  Excavator: { pricingModel: 'DAILY', base: 4500, unit: 4500, mob: 1800 },
  Grader: { pricingModel: 'DAILY', base: 4800, unit: 4800, mob: 1800 },
  'Payloader / Wheel Loader': { pricingModel: 'DAILY', base: 3800, unit: 3800, mob: 1500 },
  'Roller / Compactor': { pricingModel: 'DAILY', base: 2800, unit: 2800, mob: 1100 },
  'Water Tanker': { pricingModel: 'DAILY', base: 2200, unit: 2200, mob: 600 },
};

export function formatGhs(amount: number): string {
  return `GHS ${Math.round(amount).toLocaleString('en-GH')}`;
}

export function getRateGhs(eq?: EquipmentRateInfo | null) {
  if (!eq) return { pricingModel: 'PER_KM', base: 1800, unit: 35, mob: 0 };
  const fallback = DEFAULT_RATES_BY_NAME[eq.name] ?? { pricingModel: 'PER_KM', base: 1800, unit: 35, mob: 0 };
  const base = eq.baseRateMinor !== undefined ? Number(eq.baseRateMinor) / 100 : fallback.base;
  const unit = eq.unitRateMinor !== undefined ? Number(eq.unitRateMinor) / 100 : fallback.unit;
  const mob = eq.mobilisationMinor !== undefined ? Number(eq.mobilisationMinor) / 100 : fallback.mob;
  return {
    pricingModel: eq.pricingModel || fallback.pricingModel,
    base: Number.isFinite(base) ? base : fallback.base,
    unit: Number.isFinite(unit) ? unit : fallback.unit,
    mob: Number.isFinite(mob) ? mob : fallback.mob,
  };
}

export function estimateRouteKm(pickup?: string, delivery?: string): number {
  const combined = `${pickup || ''} ${delivery || ''}`.toLowerCase();
  if (combined.includes('kumasi')) return 248;
  if (combined.includes('takoradi') || combined.includes('tarkwa')) return 235;
  if (combined.includes('tamale')) return 615;
  if (combined.includes('cape coast')) return 148;
  if (combined.includes('koforidua')) return 85;
  if (combined.includes('kasoa')) return 34;
  if (combined.includes('tema') && combined.includes('spintex')) return 18;
  if (combined.includes('tema')) return 28;
  return 24;
}

interface PriceEstimateCardProps {
  equipment?: EquipmentRateInfo | null;
  mode: 'TRANSPORT' | 'MACHINERY' | 'CARGO_STATION';
  pickupAddress?: string;
  deliveryAddress?: string;
  durationValue?: string;
  durationUnit?: 'HOURS' | 'DAYS' | 'WEEKS' | 'MONTHS';
  includeMobilisation?: boolean;
  stagingDays?: string;
}

export default function PriceEstimateCard({
  equipment,
}: PriceEstimateCardProps) {
  return (
    <div
      style={{
        backgroundColor: '#F3F9F9',
        border: `1.5px solid ${colors.asphalt}`,
        borderRadius: '12px',
        padding: '14px',
        marginBottom: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <PhoneCall size={15} color={colors.asphalt} />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 800,
              letterSpacing: '0.06em',
              color: colors.asphalt,
              textTransform: 'uppercase',
            }}
          >
            Quotation By Negotiation
          </span>
        </div>
        <span
          style={{
            fontSize: '10px',
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: '999px',
            backgroundColor: colors.safetyAmber,
            color: colors.asphalt,
          }}
        >
          Manual Quote
        </span>
      </div>

      <p style={{ fontSize: '13px', fontWeight: 600, color: '#274448', lineHeight: 1.45, marginBottom: '8px' }}>
        {equipment?.name ? `Your ${equipment.name} request ` : 'Your request '}will be reviewed directly by our dispatch team. We will call you to discuss the job details, agree on the final rate, and send your official quotation.
      </p>

      <div style={{ fontSize: '11.5px', fontWeight: 700, color: colors.weighbridgeGreen, display: 'flex', alignItems: 'center', gap: '5px' }}>
        <ShieldCheck size={13} color={colors.weighbridgeGreen} />
        <span>No upfront charge — you only pay after approving the final quote</span>
      </div>
    </div>
  );
}
