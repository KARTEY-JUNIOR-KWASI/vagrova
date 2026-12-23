'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PriceEstimateCard from '@/components/PriceEstimateCard';
import LiveTrackingView from '@/components/LiveTrackingView';
import OnboardingHero from '@/components/OnboardingHero';
import QuoteReviewModal from '@/components/QuoteReviewModal';
import DigitalWaybillModal from '@/components/DigitalWaybillModal';
import LocationAutocompleteInput from '@/components/LocationAutocompleteInput';
import YangoHomeScreen from '@/components/YangoHomeScreen';
import TandemWelcomeScreen from '@/components/TandemWelcomeScreen';
import TandemProfileSetup from '@/components/TandemProfileSetup';
import MachineryRequestWizard from '@/components/MachineryRequestWizard';
import LoadDetailsWizard from '@/components/LoadDetailsWizard';
import ServiceHubScreen from '@/components/ServiceHubScreen';
import {
  ToastBanner,
  NotificationBellButton,
  NotificationDrawer,
  type AppNotificationItem,
} from '@/components/InAppNotifications';
import {
  Phone,
  Mic,
  MapPin,
  Camera,
  Volume2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Truck,
  Navigation,
  Clock,
  HelpCircle,
  Upload,
  X,
  PhoneCall,
  Package,
  HardHat,
  Wheat,
  Box,
  Layers,
  Search,
  Calendar,
  Plus,
  ArrowUpDown,
  Home,
  FileText,
  ChevronRight,
  LocateFixed,
  User,
  Building2,
  KeyRound,
} from 'lucide-react';
import {
  colors,
  VEHICLE_TYPES,
  VEHICLE_LABELS,
  VEHICLE_CAPACITY,
  VEHICLE_USE,
  type VehicleType,
  TruckIcon,
  ConsignmentNote,
  PlateNumber,
  StatusChip,
} from '@vagrova/ui';
import { vagrovaApi } from '@/lib/api';
import { connectTrackingSocket } from '@/lib/socket';
import TruckApproachIntro from '@/components/TruckApproachIntro';

const RouteMap = dynamic(() => import('@/components/RouteMap'), {
  ssr: false,
  loading: () => (
    <div style={{ width: '100%', height: '240px', backgroundColor: '#EBF2F3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: '#4B6B70' }}>
      Loading Accra – Tema map...
    </div>
  ),
});

type Screen =
  | 'splash'
  | 'welcome'
  | 'auth_phone'
  | 'auth_otp'
  | 'auth_profile'
  | 'home'
  | 'service_hub'
  | 'route'
  | 'vehicles'
  | 'truck_detail'
  | 'load'
  | 'photos'
  | 'quote'
  | 'machinery_request'
  | 'cargo_station_request'
  | 'request_submitted'
  | 'tracking'
  | 'jobs'
  | 'callback';

const POPULAR_LOCATIONS = [
  { name: 'Tema Port, Container Terminal 3', area: 'Tema, Greater Accra', distance: '24.5 km', eta: '38 min' },
  { name: 'Spintex Heavy Industrial Area', area: 'Spintex Rd, Accra', distance: '14.2 km', eta: '25 min' },
  { name: 'Kasoa North Quarry Site', area: 'Kasoa, Central Region', distance: '28.0 km', eta: '45 min' },
  { name: 'George W. Bush Hwy N246', area: 'Lapaz / Achimota, Accra', distance: '4.5 km', eta: '12 min' },
];

const VEHICLE_ESTIMATES: Record<VehicleType, { eta: string; fromGhs: string; tag?: string }> = {
  tipper: { eta: '12 min', fromGhs: '1,200', tag: 'POPULAR' },
  flatbed: { eta: '15 min', fromGhs: '1,800', tag: 'RECOMMENDED' },
  lowbed: { eta: '22 min', fromGhs: '2,800', tag: 'HEAVY PLANT' },
  container_carrier: { eta: '18 min', fromGhs: '1,500' },
  tanker: { eta: '25 min', fromGhs: '2,000' },
  crane_truck: { eta: '28 min', fromGhs: '2,500' },
  tow_recovery: { eta: '10 min', fromGhs: '900', tag: 'FASTEST' },
  refrigerated: { eta: '20 min', fromGhs: '1,600' },
};

const LOAD_CATEGORIES = [
  { id: 'building_materials', label: 'Building Materials', icon: HardHat },
  { id: 'machinery', label: 'Machinery / Plant', icon: Truck },
  { id: 'containers', label: 'Shipping Container', icon: Box },
  { id: 'farm_produce', label: 'Farm Produce', icon: Wheat },
  { id: 'general_goods', label: 'General Heavy Goods', icon: Package },
] as const;

export default function CustomerOrderingApp() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>('splash');
  const [language, setLanguage] = useState<'EN' | 'TWI' | 'GA'>('EN');
  const [driverPhotoUrl, setDriverPhotoUrl] = useState<string | null>(null);
  const [driverDisplayName, setDriverDisplayName] = useState('');
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [liveTripStatus, setLiveTripStatus] = useState<string | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [myJobs, setMyJobs] = useState<any[]>([]);
  const [myQuoteRequests, setMyQuoteRequests] = useState<any[]>([]);
  const [activeQuoteReview, setActiveQuoteReview] = useState<any | null>(null);
  const [activeWaybillJobId, setActiveWaybillJobId] = useState<string | null>(null);
  const [selectedTrackingJob, setSelectedTrackingJob] = useState<any | null>(null);

  // Managed Equipment Catalog & Category A/B Request State
  const [serviceGroup, setServiceGroup] = useState<'TRANSPORT' | 'MACHINERY'>('TRANSPORT');
  const [equipmentCatalog, setEquipmentCatalog] = useState<any[]>([]);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(null);
  const [selectedEquipmentName, setSelectedEquipmentName] = useState<string>('Excavator');
  const [submittedJobNumber, setSubmittedJobNumber] = useState<string>('');
  const [requestSubmitting, setRequestSubmitting] = useState(false);

  const [projectLocation, setProjectLocation] = useState('Tarkwa Mining Concession, Western Region');
  const [workDescription, setWorkDescription] = useState('Site clearing and trench excavation for drainage');
  const [startDate, setStartDate] = useState('2026-11-20');
  const [expectedDuration, setExpectedDuration] = useState('14');
  const [durationUnit, setDurationUnit] = useState<'HOURS' | 'DAYS' | 'WEEKS' | 'MONTHS'>('DAYS');
  const [workingCapacity, setWorkingCapacity] = useState('20-ton class');
  const [siteAccessibility, setSiteAccessibility] = useState('Gravel access road, wide gate');
  const [operatorRequired, setOperatorRequired] = useState(true);
  const [fuelArrangement, setFuelArrangement] = useState<'COMPANY_SUPPLIED' | 'CUSTOMER_SUPPLIED'>('COMPANY_SUPPLIED');
  const [transportNeeded, setTransportNeeded] = useState(true);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Cargo Station Hub-to-Hub Freight State
  const [stationHub, setStationHub] = useState('Tema Port Hub');
  const [stationMode, setStationMode] = useState('Hub-to-Hub Consolidated Freight');
  const [stationStagingDays, setStationStagingDays] = useState('2');

  const [isReturningClient, setIsReturningClient] = useState(false);
  const [totalTrips, setTotalTrips] = useState(0);
  const [lastBooking, setLastBooking] = useState<{
    equipmentId?: string | null;
    equipmentName: string;
    serviceGroup: 'TRANSPORT' | 'MACHINERY';
    pickupAddress: string;
    deliveryAddress: string;
  } | null>(null);

  const saveLastBooking = (booking: {
    equipmentId?: string | null;
    equipmentName: string;
    serviceGroup: 'TRANSPORT' | 'MACHINERY';
    pickupAddress: string;
    deliveryAddress: string;
  }) => {
    setLastBooking(booking);
    if (typeof window !== 'undefined') {
      localStorage.setItem('vagrova_last_booking', JSON.stringify(booking));
    }
  };

  const selectedEquipmentObj =
    equipmentCatalog
      .flatMap((cat) => cat.equipmentTypes || [])
      .find((eq: any) => eq.id === selectedEquipmentId || eq.name === selectedEquipmentName) || {
      name: selectedEquipmentName,
    };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedToken = localStorage.getItem('vagrova_customer_token');
      const savedPhone = localStorage.getItem('vagrova_customer_phone');
      const savedCustomerName = localStorage.getItem('vagrova_customer_name');
      const savedCompany = localStorage.getItem('vagrova_customer_company');
      if (savedToken) setAuthToken(savedToken);
      if (savedPhone) setAuthPhone(savedPhone);
      if (savedCustomerName && savedCustomerName !== 'New User') {
        setCustomerName(savedCustomerName);
        setIsReturningClient(true);
      }
      if (savedCompany) setCompanyName(savedCompany);
      const savedLastBooking = localStorage.getItem('vagrova_last_booking');
      if (savedLastBooking) {
        try {
          setLastBooking(JSON.parse(savedLastBooking));
        } catch {}
      }

      if (savedToken) {
        vagrovaApi
          .getMe(savedToken)
          .then((me) => {
            if (me.user.name && me.user.name !== 'New User') {
              setCustomerName(me.user.name);
              localStorage.setItem('vagrova_customer_name', me.user.name);
            }
            if (me.user.companyName) {
              setCompanyName(me.user.companyName);
              localStorage.setItem('vagrova_customer_company', me.user.companyName);
            }
            setIsReturningClient(Boolean(me.isReturningUser));
            setTotalTrips(me.totalJobs ?? 0);
          })
          .catch((err) => {
            if (err?.status === 401) {
              localStorage.removeItem('vagrova_customer_token');
              setAuthToken(null);
              setIsReturningClient(false);
            }
          });

        vagrovaApi
          .getMyQuoteRequests(savedToken)
          .then((reqs) => {
            if (Array.isArray(reqs)) setMyQuoteRequests(reqs);
          })
          .catch(() => {});

        vagrovaApi
          .getMyJobs(savedToken)
          .then((jobs) => {
            if (Array.isArray(jobs)) {
              setMyJobs(jobs);
              if (jobs.length > 0) {
                const latest = jobs[0];
                setSelectedTrackingJob(latest);
                setActiveJobId(latest.id);
                saveLastBooking({
                  equipmentId: latest.equipmentTypeId || null,
                  equipmentName: latest.equipmentType?.name || latest.vehicleType || 'Flatbed Truck',
                  serviceGroup: latest.serviceGroup === 'MACHINERY' ? 'MACHINERY' : 'TRANSPORT',
                  pickupAddress: latest.pickupAddress || 'Tema Port',
                  deliveryAddress: latest.deliveryAddress || 'Accra',
                });
              }
            }
          })
          .catch(() => {});
      }
    }
  }, []);

  useEffect(() => {
    vagrovaApi
      .getEquipmentCatalog()
      .then((data) => {
        if (Array.isArray(data)) setEquipmentCatalog(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedPhoto = localStorage.getItem('vagrova_driver_photo');
      const savedName = localStorage.getItem('vagrova_driver_name');
      if (savedPhoto) setDriverPhotoUrl(savedPhoto);
      if (savedName) setDriverDisplayName(savedName);
    }
  }, [screen]);

  // First-time User Auth & Profile State
  const [authPhone, setAuthPhone] = useState('');
  const [authOtp, setAuthOtp] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [acceptedTermsAndAge, setAcceptedTermsAndAge] = useState(false);

  // In-App On-Screen Notifications & Toast State
  const [notifications, setNotifications] = useState<AppNotificationItem[]>([]);
  const [activeToast, setActiveToast] = useState<AppNotificationItem | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);

  const pushNotification = (
    title: string,
    message: string,
    type: AppNotificationItem['type'] = 'info',
  ) => {
    const item: AppNotificationItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      message,
      type,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setNotifications((prev) => [item, ...prev].slice(0, 25));
    setActiveToast(item);
    setTimeout(() => {
      setActiveToast((cur) => (cur?.id === item.id ? null : cur));
    }, 4500);
  };

  useEffect(() => {
    if (!authToken || screen !== 'tracking' || !activeJobId) return;
    const socket = connectTrackingSocket(authToken);
    socket.emit('joinJobRoom', { jobId: activeJobId });

    socket.on('truckLocationUpdated', (loc: { latitude: number; longitude: number }) => {
      if (typeof loc?.latitude === 'number' && typeof loc?.longitude === 'number') {
        setLiveCoords({ lat: loc.latitude, lng: loc.longitude });
      }
    });

    socket.on('jobStatusChanged', (payload: { status?: string }) => {
      if (payload?.status) {
        const cleanStatus = payload.status.replace(/_/g, ' ');
        setLiveTripStatus(cleanStatus);
        pushNotification('Trip Status Updated', `Your job is now ${cleanStatus}.`, 'success');
      }
    });

    socket.on('arrivingSoon', (payload: { message?: string; etaMinutes?: number }) => {
      pushNotification(
        `Arriving in ~${payload?.etaMinutes ?? 2} min`,
        payload?.message || 'Your assigned truck is almost at your location. Please get ready.',
        'warning',
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [authToken, screen, activeJobId]);
  const [accountType, setAccountType] = useState<'individual' | 'company'>('individual');
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  // Booking State
  const [pickupAddress, setPickupAddress] = useState('George W. Bush Hwy N246');
  const [pickupContactPhone] = useState('+233 24 123 4567');

  const [deliveryAddress, setDeliveryAddress] = useState('Tema Port, Container Terminal 3');
  const [deliveryContactPhone] = useState('+233 55 987 6543');
  const [deliveryLandmark, setDeliveryLandmark] = useState('Golden Jubilee Gate 2');
  const [extraStops, setExtraStops] = useState<string[]>([]);

  const [vehicleType, setVehicleType] = useState<VehicleType>('lowbed');
  const [vehicleFilter, setVehicleFilter] = useState<'all' | 'plant' | 'port' | 'fast'>('all');
  const [bookingPlan, setBookingPlan] = useState<'single' | 'multiday' | 'assisted'>('single');
  const [recordingVoice, setRecordingVoice] = useState(false);

  const [loadCategory, setLoadCategory] = useState('machinery');
  const [weightTonnes, setWeightTonnes] = useState('24');
  const [loadDescription, setLoadDescription] = useState('CAT 320D Excavator with bucket attachment');
  const [isOversized, setIsOversized] = useState(true);
  const [needLoadingHelp, setNeedLoadingHelp] = useState(false);
  const [needOffloadingHelp, setNeedOffloadingHelp] = useState(true);
  const [isHazardous, setIsHazardous] = useState(false);

  interface AttachedPhoto {
    id: string;
    name: string;
    size: string;
    file?: File;
    previewUrl?: string;
    fileKey?: string;
    status: 'uploading' | 'uploaded' | 'queued' | 'error';
    error?: string;
  }

  const [photos, setPhotos] = useState<AttachedPhoto[]>([]);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'momo' | 'bank' | 'cash'>('momo');
  const [momoNetwork, setMomoNetwork] = useState<'MTN MoMo' | 'Telecel Cash' | 'AT Money'>('MTN MoMo');
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackSent, setCallbackSent] = useState(false);

  const handleSwapAddresses = () => {
    const temp = pickupAddress;
    setPickupAddress(deliveryAddress);
    setDeliveryAddress(temp);
  };

  const handlePhotoFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const remaining = Math.max(0, 8 - photos.length);
    const selected = Array.from(fileList).slice(0, remaining);

    for (const file of selected) {
      if (!file.type.startsWith('image/')) {
        pushNotification('Unsupported File', `${file.name} is not an image file.`, 'error');
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        pushNotification('File Too Large', `${file.name} exceeds the 10 MB limit.`, 'error');
        continue;
      }

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const previewUrl = URL.createObjectURL(file);
      const sizeLabel =
        file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`;

      if (!authToken) {
        setPhotos((prev) => [
          ...prev,
          { id, name: file.name, size: sizeLabel, file, previewUrl, status: 'queued' },
        ]);
        continue;
      }

      setPhotos((prev) => [
        ...prev,
        { id, name: file.name, size: sizeLabel, file, previewUrl, status: 'uploading' },
      ]);

      try {
        const uploaded = await vagrovaApi.uploadFile(authToken, file, 'cargo');
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === id ? { ...p, fileKey: uploaded.fileKey, status: 'uploaded' } : p,
          ),
        );
      } catch (err) {
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  status: 'error',
                  error: err instanceof Error ? err.message : 'Upload failed',
                }
              : p,
          ),
        );
        pushNotification(
          'Photo Upload Failed',
          err instanceof Error ? err.message : `Could not upload ${file.name}.`,
          'error',
        );
      }
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#084D55',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      {/* Mobile-first App Frame (inspired by Bolt / Yango / Qargo) */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          minHeight: '100vh',
          backgroundColor: colors.waybillPaper,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          boxShadow: '0 0 40px rgba(0,0,0,0.45)',
        }}
      >
        <ToastBanner toast={activeToast} onDismiss={() => setActiveToast(null)} />
        <NotificationDrawer
          open={notifOpen}
          items={notifications}
          onClose={() => setNotifOpen(false)}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
        />
        <QuoteReviewModal
          requestItem={activeQuoteReview}
          authToken={authToken}
          defaultPhone={authPhone}
          onClose={() => setActiveQuoteReview(null)}
          onSuccess={(title, msg) => {
            pushNotification(title, msg, 'success');
            if (authToken) {
              vagrovaApi.getMyQuoteRequests(authToken).then((reqs) => Array.isArray(reqs) && setMyQuoteRequests(reqs)).catch(() => {});
              vagrovaApi.getMyJobs(authToken).then((jobs) => Array.isArray(jobs) && setMyJobs(jobs)).catch(() => {});
            }
          }}
          onError={(title, msg) => pushNotification(title, msg, 'error')}
        />
        <DigitalWaybillModal
          jobId={activeWaybillJobId}
          authToken={authToken}
          onClose={() => setActiveWaybillJobId(null)}
        />
        <div key={screen} className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 0A: REALISTIC TRUCK APPROACH + HEADLIGHT BLOOM LOGO INTRO
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'splash' && (
          <OnboardingHero
            onGetStarted={() => setScreen(authToken || customerName ? 'home' : 'welcome')}
            onDriverPortal={() => router.push('/driver')}
          />
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 0B: TANDEM-STYLE WELCOME WITH 4 ROTATING CATEGORIES
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'welcome' && (
          <TandemWelcomeScreen
            language={language}
            onChangeLanguage={setLanguage}
            onGetStarted={() => setScreen(authToken || customerName ? 'home' : 'auth_phone')}
            onSignIn={() => setScreen('auth_phone')}
            onDriverOnboarding={() => router.push('/driver?onboarding=1')}
          />
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 0B: FIRST-TIME LOGIN — PHONE ENTRY (Passwordless OTP)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'auth_phone' && (
          <div className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF', minHeight: '100vh' }}>
            <header style={{ padding: 'max(18px, env(safe-area-inset-top)) 20px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <img
                src="/vagrova-logo.png"
                alt="Vagrova"
                style={{ height: '28px', width: 'auto', display: 'block', mixBlendMode: 'multiply' }}
              />
              <button
                onClick={() => setScreen('welcome')}
                aria-label="Back to onboarding"
                style={{ width: '34px', height: '34px', borderRadius: '999px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.waybillPaper, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ArrowLeft size={16} color={colors.asphalt} />
              </button>
            </header>

            <div style={{ padding: '20px 20px 28px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '6px', backgroundColor: colors.waybillPaper, border: `1px solid ${colors.grey200}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Phone size={20} color={colors.asphalt} />
              </div>

              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: 900, letterSpacing: '-0.03em', color: '#084B52', lineHeight: 1.15, marginBottom: '8px' }}>
                Sign in or create account
              </h1>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#345256', marginBottom: '20px', lineHeight: 1.45 }}>
                Returning clients: enter your phone number for OTP to access your profile &amp; orders. First-time users will set up their account after verifying.
              </p>

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                Ghana Mobile Number
              </label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                <div style={{ height: '50px', padding: '0 12px', backgroundColor: colors.waybillPaper, border: `1px solid ${colors.grey300}`, borderRadius: '6px', display: 'flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, color: colors.asphalt }}>
                  +233
                </div>
                <input
                  type="tel"
                  value={authPhone}
                  onChange={(e) => {
                    setAuthError(null);
                    setAuthPhone(e.target.value);
                  }}
                  placeholder="024 123 4567"
                  style={{ flex: 1, height: '50px', border: `1.5px solid ${colors.asphalt}`, borderRadius: '6px', padding: '0 14px', fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 600 }}
                />
              </div>

              {authError && (
                <div style={{ backgroundColor: colors.redLight, color: colors.rustRed, fontSize: '13px', fontWeight: 600, padding: '10px 12px', borderRadius: '6px', marginBottom: '14px' }}>
                  {authError}
                </div>
              )}

              <button
                disabled={authLoading}
                onClick={async () => {
                  const cleaned = authPhone.replace(/[\s\-()]/g, '');
                  if (cleaned.length < 9) {
                    setAuthError('Please enter a valid 9 or 10-digit Ghana mobile number.');
                    return;
                  }
                  setAuthLoading(true);
                  setAuthError(null);
                  try {
                    await vagrovaApi.requestOtp(cleaned);
                    setScreen('auth_otp');
                  } catch (err: any) {
                    setAuthError(err?.message || 'Failed to send verification SMS. Please check your number and try again.');
                  } finally {
                    setAuthLoading(false);
                  }
                }}
                style={{ width: '100%', height: '52px', backgroundColor: colors.safetyAmber, color: colors.asphalt, border: 'none', borderRadius: '8px', fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
              >
                <span>{authLoading ? 'Sending Code...' : 'Send Verification Code'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 0C: FIRST-TIME LOGIN — 6-DIGIT OTP VERIFICATION
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'auth_otp' && (
          <div className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: colors.roadWhite, minHeight: '100vh' }}>
            <header style={{ padding: 'max(18px, env(safe-area-inset-top)) 20px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${colors.grey200}` }}>
              <button
                onClick={() => setScreen('auth_phone')}
                aria-label="Back"
                style={{ width: '36px', height: '36px', borderRadius: '4px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.waybillPaper, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ArrowLeft size={18} />
              </button>
              <img src="/vagrova-logo.png" alt="Vagrova" style={{ height: '22px', width: 'auto', mixBlendMode: 'multiply' }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey }}>2/2</span>
            </header>

            <div style={{ padding: '24px 20px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '6px', backgroundColor: colors.waybillPaper, border: `1px solid ${colors.grey200}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <KeyRound size={20} color={colors.asphalt} />
              </div>

              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '26px', fontWeight: 700, color: colors.asphalt, marginBottom: '6px' }}>
                Enter verification code
              </h1>
              <p style={{ fontSize: '14px', color: colors.gravelGrey, marginBottom: '20px', lineHeight: 1.5 }}>
                Sent via SMS to <strong style={{ fontFamily: 'var(--font-mono)', color: colors.asphalt }}>{authPhone || '024 123 4567'}</strong>.{' '}
                <button onClick={() => setScreen('auth_phone')} style={{ background: 'none', border: 'none', color: colors.asphalt, fontWeight: 700, textDecoration: 'underline', fontSize: '14px' }}>
                  Change
                </button>
              </p>

              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                6-Digit Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={authOtp}
                onChange={(e) => {
                  setAuthError(null);
                  setAuthOtp(e.target.value.replace(/\D/g, ''));
                }}
                placeholder="• • • • • •"
                style={{ width: '100%', height: '56px', border: `1.5px solid ${colors.asphalt}`, borderRadius: '6px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, letterSpacing: '0.45em', color: colors.asphalt, marginBottom: '14px' }}
              />

              {authError && (
                <div style={{ backgroundColor: colors.redLight, color: colors.rustRed, fontSize: '13px', fontWeight: 600, padding: '10px 12px', borderRadius: '6px', marginBottom: '14px' }}>
                  {authError}
                </div>
              )}

              <button
                disabled={authLoading}
                onClick={async () => {
                  if (authOtp.length !== 6) {
                    setAuthError('Please enter the 6-digit verification code.');
                    return;
                  }
                  setAuthLoading(true);
                  setAuthError(null);
                  try {
                    const res = await vagrovaApi.verifyOtp(authPhone.replace(/[\s\-()]/g, ''), authOtp);
                    setAuthToken(res.accessToken);
                    if (typeof window !== 'undefined') {
                      localStorage.setItem('vagrova_customer_token', res.accessToken);
                      localStorage.setItem('vagrova_customer_phone', authPhone);
                    }
                    const dbHasName = Boolean(res.user?.name && res.user.name !== 'New User');
                    const localSavedName =
                      typeof window !== 'undefined' ? localStorage.getItem('vagrova_customer_name') : null;
                    const hasLocalName = Boolean(localSavedName && localSavedName !== 'New User');
                    const isReturning = Boolean(res.isReturningUser || dbHasName || (res.totalJobs ?? 0) > 0 || hasLocalName);

                    if (isReturning) {
                      const resolvedName = dbHasName ? res.user.name : localSavedName || 'Valued Client';
                      setCustomerName(resolvedName);
                      setIsReturningClient(true);
                      setTotalTrips(res.totalJobs ?? 0);
                      if (typeof window !== 'undefined') {
                        localStorage.setItem('vagrova_customer_name', resolvedName);
                      }
                      if (res.user.companyName) {
                        setCompanyName(res.user.companyName);
                        if (typeof window !== 'undefined') {
                          localStorage.setItem('vagrova_customer_company', res.user.companyName);
                        }
                      } else if (!dbHasName && hasLocalName) {
                        // Sync legacy local name to PostgreSQL so future logins recognize them everywhere
                        vagrovaApi.updateProfile(res.accessToken, { name: resolvedName }).catch(() => {});
                      }
                      setScreen('home');
                    } else {
                      setIsReturningClient(false);
                      setScreen('auth_profile');
                    }
                  } catch (err: any) {
                    setAuthError(err?.message || 'Invalid or expired verification code.');
                  } finally {
                    setAuthLoading(false);
                  }
                }}
                style={{ width: '100%', height: '52px', backgroundColor: colors.safetyAmber, color: colors.asphalt, border: 'none', borderRadius: '8px', fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
              >
                <span>{authLoading ? 'Verifying...' : 'Verify & Continue'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 0D: TANDEM-STYLE 3-STEP PROFILE SETUP (First-time users)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'auth_profile' && (
          <TandemProfileSetup
            accountType={accountType}
            setAccountType={setAccountType}
            customerName={customerName}
            setCustomerName={setCustomerName}
            companyName={companyName}
            setCompanyName={setCompanyName}
            customerEmail={customerEmail}
            setCustomerEmail={setCustomerEmail}
            acceptedTermsAndAge={acceptedTermsAndAge}
            setAcceptedTermsAndAge={setAcceptedTermsAndAge}
            authLoading={authLoading}
            authError={authError}
            setAuthError={setAuthError}
            onBackToOtp={() => setScreen('auth_phone')}
            onComplete={async (interests) => {
              setAuthLoading(true);
              setAuthError(null);
              const cleanName = customerName.trim();
              const cleanCompany = accountType === 'company' ? companyName.trim() : '';
              try {
                if (authToken) {
                  await vagrovaApi.updateProfile(authToken, {
                    name: cleanName,
                    companyName: cleanCompany || undefined,
                    email: customerEmail.trim() || undefined,
                  });
                }
                if (typeof window !== 'undefined') {
                  localStorage.setItem('vagrova_customer_name', cleanName);
                  localStorage.setItem('vagrova_haul_interests', JSON.stringify(interests));
                  if (cleanCompany) {
                    localStorage.setItem('vagrova_customer_company', cleanCompany);
                  } else {
                    localStorage.removeItem('vagrova_customer_company');
                  }
                }
                setIsReturningClient(false);
                setScreen('home');
              } catch {
                if (typeof window !== 'undefined') {
                  localStorage.setItem('vagrova_customer_name', cleanName);
                  localStorage.setItem('vagrova_haul_interests', JSON.stringify(interests));
                }
                setScreen('home');
              } finally {
                setAuthLoading(false);
              }
            }}
          />
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 1: HOME (Ultra-Clean Minimalist + Editorial)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'home' && (
          <YangoHomeScreen
            customerName={customerName}
            isReturningClient={isReturningClient}
            totalTrips={totalTrips}
            language={language}
            onCycleLanguage={() => setLanguage(language === 'EN' ? 'TWI' : language === 'TWI' ? 'GA' : 'EN')}
            unreadNotifications={notifications.filter((n) => !n.read).length}
            onOpenNotifications={() => setNotifOpen(true)}
            onOpenJobs={() => setScreen('jobs')}
            onEditProfile={() => setScreen('auth_profile')}
            onSignOut={() => {
              if (typeof window !== 'undefined') {
                localStorage.removeItem('vagrova_customer_token');
                localStorage.removeItem('vagrova_customer_name');
                localStorage.removeItem('vagrova_customer_company');
              }
              setAuthToken(null);
              setCustomerName('');
              setCompanyName('');
              setIsReturningClient(false);
              setScreen('welcome');
            }}
            pickupAddress={pickupAddress}
            popularLocations={POPULAR_LOCATIONS}
            lastBooking={lastBooking}
            onQuickDestination={(dest) => {
              setDeliveryAddress(dest);
              setScreen('route');
            }}
            onOpenSearch={() => setScreen('route')}
            onOpenServiceHub={() => setScreen('service_hub')}
            onSelectCategory={(cat) => {
              if (cat === 'CRANE') {
                const craneEq = equipmentCatalog
                  .flatMap((c) => c.equipmentTypes || [])
                  .find((e: any) => e.code === 'CRANE');
                setSelectedEquipmentId(craneEq?.id || null);
                setSelectedEquipmentName('Crane');
                setServiceGroup('TRANSPORT');
                setVehicleType('crane_truck');
                setScreen('route');
              } else if (cat === 'CARGO') {
                setServiceGroup('TRANSPORT');
                setVehicleFilter('all');
                setScreen('vehicles');
              } else if (cat === 'MACHINERY') {
                const exc = equipmentCatalog
                  .flatMap((c) => c.equipmentTypes || [])
                  .find((e: any) => e.code === 'EXCAVATOR');
                setSelectedEquipmentId(exc?.id || null);
                setSelectedEquipmentName(exc?.name || 'Excavator');
                setServiceGroup('MACHINERY');
                setScreen('machinery_request');
              } else {
                setSelectedEquipmentId(null);
                setSelectedEquipmentName('Bus / Crew Transport');
                setServiceGroup('TRANSPORT');
                setScreen('route');
              }
            }}
            onEmergencyDelivery={() => {
              setSelectedEquipmentName('Emergency Delivery');
              setServiceGroup('TRANSPORT');
              setLoadDescription('URGENT EMERGENCY DELIVERY: Priority dispatch requested');
              pushNotification(
                'Emergency Priority Active',
                'Set your pickup & dropoff for urgent dispatch.',
                'warning',
              );
              setScreen('route');
            }}
            onRebookLast={() => {
              if (!lastBooking) return;
              setSelectedEquipmentId(lastBooking.equipmentId || null);
              setSelectedEquipmentName(lastBooking.equipmentName);
              setServiceGroup(lastBooking.serviceGroup);
              if (lastBooking.serviceGroup === 'MACHINERY') {
                setProjectLocation(lastBooking.pickupAddress);
                setScreen('machinery_request');
              } else {
                setPickupAddress(lastBooking.pickupAddress);
                setDeliveryAddress(lastBooking.deliveryAddress);
                setScreen('photos');
              }
            }}
          />
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 2: ROUTE ENTRY (Qargo + Bolt Style: Connected P & D)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'service_hub' && (
          <ServiceHubScreen
            customerName={customerName}
            language={language}
            onCycleLanguage={() => setLanguage(language === 'EN' ? 'TWI' : language === 'TWI' ? 'GA' : 'EN')}
            onBack={() => setScreen('home')}
            onSelectCategory={(cat) => {
              if (cat === 'CRANE') {
                const craneEq = equipmentCatalog
                  .flatMap((c) => c.equipmentTypes || [])
                  .find((e: any) => e.code === 'CRANE');
                setSelectedEquipmentId(craneEq?.id || null);
                setSelectedEquipmentName('Crane');
                setServiceGroup('TRANSPORT');
                setVehicleType('crane_truck');
                setScreen('route');
              } else if (cat === 'CARGO') {
                setServiceGroup('TRANSPORT');
                setVehicleFilter('all');
                setScreen('vehicles');
              } else if (cat === 'MACHINERY') {
                const exc = equipmentCatalog
                  .flatMap((c) => c.equipmentTypes || [])
                  .find((e: any) => e.code === 'EXCAVATOR');
                setSelectedEquipmentId(exc?.id || null);
                setSelectedEquipmentName('Excavator');
                setServiceGroup('MACHINERY');
                setVehicleType('lowbed');
                setScreen('machinery_request');
              } else if (cat === 'BUS') {
                setSelectedEquipmentId(null);
                setSelectedEquipmentName('Bus Charter / Group Transport');
                setServiceGroup('TRANSPORT');
                setVehicleType('flatbed');
                setLoadCategory('OTHER' as any);
                setLoadDescription('Group / Staff Bus Transport');
                setScreen('route');
              }
            }}
            onEmergencyDelivery={() => {
              setServiceGroup('TRANSPORT');
              setVehicleType('tow_recovery');
              setIsOversized(true);
              setLoadCategory('MACHINERY_PARTS' as any);
              setLoadDescription('EMERGENCY PRIORITY DISPATCH');
              setScreen('route');
            }}
          />
        )}

        {screen === 'route' && (
          <div className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: colors.roadWhite }}>
            <div style={{ padding: '14px 16px', borderBottom: `1px solid ${colors.grey200}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button
                onClick={() => setScreen('home')}
                aria-label="Back"
                style={{ width: '36px', height: '36px', borderRadius: '4px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.grey100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ArrowLeft size={18} />
              </button>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: 700 }}>
                Set Route & Site Contacts
              </span>
              <button
                onClick={handleSwapAddresses}
                title="Swap pickup and delivery"
                style={{ width: '36px', height: '36px', borderRadius: '4px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.grey100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ArrowUpDown size={16} />
              </button>
            </div>

            <div style={{ padding: '16px', flex: 1, overflowY: 'auto', paddingBottom: '100px' }}>
              <div style={{ border: `1.5px solid ${colors.asphalt}`, borderRadius: '6px', padding: '12px', backgroundColor: colors.waybillPaper, marginBottom: '12px' }}>
                {/* Pickup Row */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '10px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '4px', backgroundColor: colors.asphalt, color: colors.safetyAmber, fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      P
                    </div>
                    <div style={{ width: '2px', height: '38px', backgroundColor: colors.grey300, marginTop: '4px' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Pickup Location
                    </div>
                    <LocationAutocompleteInput
                      value={pickupAddress}
                      onChange={setPickupAddress}
                      placeholder="Enter pickup location"
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: colors.roadWhite, border: `1px solid ${colors.grey200}`, borderRadius: '4px', padding: '3px 8px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                        <Phone size={11} /> {pickupContactPhone}
                      </span>
                      <button
                        onClick={() => setPickupAddress('Current Location · JQ56+RCM Accra')}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: colors.roadWhite, border: `1px solid ${colors.grey200}`, borderRadius: '4px', padding: '3px 8px', fontSize: '11px', fontWeight: 600 }}
                      >
                        <LocateFixed size={11} /> Use GPS
                      </button>
                    </div>
                  </div>
                </div>

                {/* Extra Stops */}
                {extraStops.map((stop, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', paddingLeft: '4px' }}>
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: `2px solid ${colors.asphalt}`, backgroundColor: colors.roadWhite }} />
                    <input
                      value={stop}
                      onChange={(e) => {
                        const copy = [...extraStops];
                        copy[idx] = e.target.value;
                        setExtraStops(copy);
                      }}
                      placeholder="Enter extra stop"
                      style={{ flex: 1, height: '36px', border: 'none', borderBottom: `1px solid ${colors.grey300}`, backgroundColor: 'transparent', fontSize: '14px' }}
                    />
                    <button onClick={() => setExtraStops(extraStops.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: colors.rustRed }}>
                      <X size={15} />
                    </button>
                  </div>
                ))}

                {/* Dropoff Row */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <div style={{ paddingTop: '10px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '4px', backgroundColor: colors.safetyAmber, color: colors.asphalt, fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      D
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Dropoff Location
                    </div>
                    <LocationAutocompleteInput
                      value={deliveryAddress}
                      onChange={setDeliveryAddress}
                      placeholder="Enter dropoff location"
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px', alignItems: 'center' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: colors.roadWhite, border: `1px solid ${colors.grey200}`, borderRadius: '4px', padding: '3px 8px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                        <Phone size={11} /> {deliveryContactPhone}
                      </span>
                      <button
                        onClick={() => setRecordingVoice(!recordingVoice)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          backgroundColor: recordingVoice ? colors.redLight : colors.roadWhite,
                          border: `1px solid ${recordingVoice ? colors.rustRed : colors.grey200}`,
                          color: recordingVoice ? colors.rustRed : colors.asphalt,
                          borderRadius: '4px',
                          padding: '3px 8px',
                          fontSize: '11px',
                          fontWeight: 600,
                        }}
                      >
                        <Mic size={11} /> {recordingVoice ? 'Recording...' : 'Landmark Voice Note'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setExtraStops([...extraStops, ''])}
                style={{
                  width: '100%',
                  height: '44px',
                  backgroundColor: colors.roadWhite,
                  border: `1px solid ${colors.grey300}`,
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: colors.asphalt,
                  marginBottom: '18px',
                }}
              >
                <Plus size={16} /> Add Another Stop
              </button>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '4px' }}>
                  Delivery Landmark Note
                </label>
                <input
                  value={deliveryLandmark}
                  onChange={(e) => setDeliveryLandmark(e.target.value)}
                  placeholder="e.g. Behind Kasapreko depot, blue double gate"
                  style={{ width: '100%', height: '44px', border: `1px solid ${colors.grey300}`, borderRadius: '4px', padding: '0 12px', fontSize: '14px' }}
                />
              </div>

              <div style={{ fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                Suggested Sites in Accra & Tema
              </div>
              {POPULAR_LOCATIONS.map((loc) => (
                <button
                  key={loc.name}
                  onClick={() => setDeliveryAddress(loc.name)}
                  style={{
                    width: '100%',
                    backgroundColor: 'transparent',
                    border: 'none',
                    borderBottom: `1px solid ${colors.grey100}`,
                    padding: '11px 4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    textAlign: 'left',
                  }}
                >
                  <Clock size={16} color={colors.gravelGrey} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: colors.asphalt }}>{loc.name}</div>
                    <div style={{ fontSize: '12px', color: colors.gravelGrey }}>{loc.area}</div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: colors.gravelGrey }}>{loc.distance}</span>
                </button>
              ))}
            </div>

            <div style={{ position: 'sticky', bottom: 0, backgroundColor: colors.roadWhite, borderTop: `1px solid ${colors.grey200}`, padding: '12px 16px' }}>
              <button
                onClick={() => setScreen('vehicles')}
                style={{
                  width: '100%',
                  height: '52px',
                  backgroundColor: colors.safetyAmber,
                  color: colors.asphalt,
                  border: 'none',
                  borderRadius: '4px',
                  fontFamily: 'var(--font-heading)',
                  fontSize: '16px',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                }}
              >
                CONTINUE TO CHOOSE TRUCK
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 3: MAP + BOTTOM SHEET VEHICLE PICKER (Bolt / Yango Style)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'vehicles' && (
          <div className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: colors.roadWhite }}>
            <div
              style={{
                height: '240px',
                backgroundColor: '#E4DFD3',
                position: 'relative',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  right: '12px',
                  backgroundColor: colors.roadWhite,
                  border: `1px solid ${colors.grey300}`,
                  borderRadius: '6px',
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  zIndex: 1000,
                }}
              >
                <button onClick={() => setScreen('route')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center' }}>
                  <ArrowLeft size={18} />
                </button>
                <div style={{ flex: 1, fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {pickupAddress} → {deliveryAddress}
                </div>
                <button onClick={() => setScreen('route')} style={{ background: 'none', border: 'none' }}>
                  <Plus size={16} />
                </button>
              </div>

              <RouteMap height="240px" pickupLabel="Pickup · ~15 min" dropoffLabel="Dropoff · 28.5 km" />
            </div>

            <div
              style={{
                backgroundColor: colors.asphalt,
                color: colors.roadWhite,
                padding: '9px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              <span>Company Quotation · Reviewed by Vagrova Booking Officer</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: colors.safetyAmber }}>MANUAL QUOTE</span>
            </div>

            <div style={{ padding: '10px 14px 4px', display: 'flex', gap: '8px', overflowX: 'auto' }}>
              {[
                { id: 'all', label: 'All Equipment' },
                { id: 'TRANSPORT', label: 'Trucks & Transport' },
                { id: 'MACHINERY', label: 'Construction & Mining' },
              ].map((tab) => {
                const active = (tab.id === 'all' && vehicleFilter === 'all') || (tab.id !== 'all' && serviceGroup === tab.id && vehicleFilter !== 'all');
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      if (tab.id === 'all') {
                        setVehicleFilter('all');
                      } else {
                        setServiceGroup(tab.id as 'TRANSPORT' | 'MACHINERY');
                        setVehicleFilter('plant');
                      }
                    }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      border: `1px solid ${active ? colors.asphalt : colors.grey200}`,
                      backgroundColor: active ? colors.asphalt : colors.roadWhite,
                      color: active ? colors.safetyAmber : colors.asphalt,
                      fontSize: '12px',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '10px 14px', paddingBottom: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              {(equipmentCatalog.length > 0
                ? equipmentCatalog.flatMap((cat) =>
                    cat.equipmentTypes.map((eq: any) => ({ ...eq, group: cat.group })),
                  )
                : [
                    { id: 'crane', code: 'CRANE', name: 'Crane', group: 'TRANSPORT', pricingModel: 'HOURLY', legacyVehicleType: 'CRANE_TRUCK' },
                    { id: 'flatbed', code: 'FLATBED_TRUCK', name: 'Flatbed Truck', group: 'TRANSPORT', pricingModel: 'PER_KM', legacyVehicleType: 'FLATBED' },
                    { id: 'towing', code: 'TOWING_TRUCK', name: 'Towing Truck', group: 'TRANSPORT', pricingModel: 'PER_KM', legacyVehicleType: 'TOW_RECOVERY' },
                    { id: 'cargo_station', code: 'CARGO_STATION', name: 'Cargo Station', group: 'TRANSPORT', pricingModel: 'PROJECT_CONTRACT', legacyVehicleType: 'CONTAINER_CARRIER' },
                    { id: 'forklift', code: 'FORKLIFT', name: 'Forklift', group: 'TRANSPORT', pricingModel: 'HOURLY', legacyVehicleType: 'CRANE_TRUCK' },
                    { id: 'tipper', code: 'TIPPER_TRUCK', name: 'Tipper Truck', group: 'TRANSPORT', pricingModel: 'PER_KM', legacyVehicleType: 'TIPPER' },
                    { id: 'trailer', code: 'TRAILER', name: 'Trailer', group: 'TRANSPORT', pricingModel: 'PER_KM', legacyVehicleType: 'CONTAINER_CARRIER' },
                    { id: 'lowbed', code: 'LOWBED_TRUCK', name: 'Lowbed Truck', group: 'TRANSPORT', pricingModel: 'PER_KM', legacyVehicleType: 'LOWBED' },
                    { id: 'excavator', code: 'EXCAVATOR', name: 'Excavator', group: 'MACHINERY', pricingModel: 'DAILY', legacyVehicleType: 'LOWBED' },
                    { id: 'backhoe', code: 'BACKHOE', name: 'Backhoe', group: 'MACHINERY', pricingModel: 'DAILY', legacyVehicleType: 'LOWBED' },
                    { id: 'payloader', code: 'PAYLOADER', name: 'Payloader / Wheel Loader', group: 'MACHINERY', pricingModel: 'DAILY', legacyVehicleType: 'LOWBED' },
                    { id: 'dozer', code: 'DOZER', name: 'Dozer / Bulldozer', group: 'MACHINERY', pricingModel: 'DAILY', legacyVehicleType: 'LOWBED' },
                    { id: 'grader', code: 'GRADER', name: 'Grader', group: 'MACHINERY', pricingModel: 'DAILY', legacyVehicleType: 'LOWBED' },
                    { id: 'roller', code: 'ROLLER_COMPACTOR', name: 'Roller / Compactor', group: 'MACHINERY', pricingModel: 'DAILY', legacyVehicleType: 'LOWBED' },
                    { id: 'water_tanker', code: 'WATER_TANKER', name: 'Water Tanker', group: 'MACHINERY', pricingModel: 'DAILY', legacyVehicleType: 'TANKER' },
                  ]
              )
                .filter((eq: any) => vehicleFilter === 'all' || eq.group === serviceGroup)
                .map((eq: any) => {
                  const isSelected = selectedEquipmentId === eq.id || selectedEquipmentName === eq.name;
                  return (
                    <button
                      key={eq.id}
                      onClick={() => {
                        setSelectedEquipmentId(eq.id);
                        setSelectedEquipmentName(eq.name);
                        setServiceGroup(eq.group);
                        if (eq.legacyVehicleType) {
                          setVehicleType(eq.legacyVehicleType.toLowerCase() as VehicleType);
                        }
                        if (eq.group === 'MACHINERY') {
                          setScreen('machinery_request');
                        } else if (eq.code === 'CARGO_STATION') {
                          setScreen('cargo_station_request');
                        } else {
                          setScreen('load');
                        }
                      }}
                      className="vagrova-card-tap"
                      style={{
                        width: '100%',
                        backgroundColor: isSelected ? '#F2F9F9' : colors.roadWhite,
                        border: isSelected ? `2px solid ${colors.asphalt}` : `1px solid ${colors.grey200}`,
                        borderRadius: '16px',
                        padding: '12px 10px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: '72px',
                          borderRadius: '12px',
                          backgroundColor: '#F7FAFA',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '6px',
                        }}
                      >
                        <img
                          src={
                            eq.code === 'EXCAVATOR' || eq.code === 'BACKHOE' || eq.code === 'DOZER' || eq.code === 'GRADER'
                              ? '/trucks/excavator-tile.jpg'
                              : eq.group === 'MACHINERY' || eq.code === 'CRANE'
                              ? '/trucks/heavy-plant.jpg'
                              : eq.code === 'TRAILER' || eq.code === 'CARGO_STATION'
                              ? '/trucks/container-carrier.jpg'
                              : '/trucks/book-truck.jpg'
                          }
                          alt={eq.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }}
                        />
                      </div>
                      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '14px', fontWeight: 800, color: '#084B52', lineHeight: 1.2 }}>
                        {eq.name}
                      </div>
                      <span
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: colors.asphalt,
                          backgroundColor: '#EBF2F3',
                          padding: '3px 9px',
                          borderRadius: '999px',
                        }}
                      >
                        Select →
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setScreen('callback')}
                style={{
                  width: '100%',
                  backgroundColor: colors.grey100,
                  border: `1px solid ${colors.grey300}`,
                  borderRadius: '6px',
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left' }}>
                  <HelpCircle size={20} color={colors.asphalt} />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700 }}>Not sure which truck?</div>
                    <div style={{ fontSize: '12px', color: colors.gravelGrey }}>Call dispatch to recommend</div>
                  </div>
                </div>
                <ChevronRight size={16} />
              </button>
            </div>

            <div style={{ backgroundColor: colors.roadWhite, borderTop: `1px solid ${colors.grey200}`, padding: '12px 16px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setScreen('truck_detail')}
                  style={{
                    flex: 1,
                    height: '52px',
                    backgroundColor: colors.safetyAmber,
                    color: colors.asphalt,
                    border: 'none',
                    borderRadius: '4px',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '16px',
                    fontWeight: 700,
                  }}
                >
                  Select {VEHICLE_LABELS[vehicleType]}
                </button>
                <a
                  href="tel:+233302000000"
                  title="Call Vagrova"
                  style={{
                    width: '52px',
                    height: '52px',
                    backgroundColor: colors.asphalt,
                    color: colors.safetyAmber,
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Phone size={20} />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 3B: TRUCK SPEC & PLAN SHEET (Warm Cream + Dark Asphalt Sheet)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'truck_detail' && (
          <div className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: colors.waybillPaper }}>
            {/* Top Cream Stage with Hero Truck Image */}
            <div style={{ padding: '14px 16px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <button
                  onClick={() => setScreen('vehicles')}
                  aria-label="Back"
                  style={{ width: '36px', height: '36px', borderRadius: '4px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.roadWhite, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <ArrowLeft size={18} />
                </button>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey }}>
                  SPECIFICATIONS
                </span>
                <button
                  onClick={() => setScreen('home')}
                  aria-label="Close"
                  style={{ width: '36px', height: '36px', borderRadius: '4px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.roadWhite, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', padding: '6px 0 12px' }}>
                <img
                  src={
                    vehicleType === 'crane_truck'
                      ? '/trucks/heavy-plant.jpg'
                      : vehicleType === 'container_carrier'
                      ? '/trucks/container-carrier.jpg'
                      : '/trucks/book-truck.jpg'
                  }
                  alt={VEHICLE_LABELS[vehicleType]}
                  style={{ width: '270px', height: '140px', objectFit: 'contain', mixBlendMode: 'multiply' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '26px', fontWeight: 700, color: colors.asphalt, lineHeight: 1.1 }}>
                    {VEHICLE_LABELS[vehicleType]}
                  </h1>
                  <div style={{ fontSize: '13px', color: colors.gravelGrey, marginTop: '2px' }}>
                    {VEHICLE_USE[vehicleType]}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: colors.asphalt }}>
                    GH₵{VEHICLE_ESTIMATES[vehicleType].fromGhs}
                  </span>
                  <span style={{ fontSize: '11px', color: colors.gravelGrey }}>+</span>
                </div>
              </div>
            </div>

            {/* Dark Asphalt Bottom Sheet */}
            <div
              style={{
                flex: 1,
                backgroundColor: colors.asphalt,
                color: colors.roadWhite,
                borderTopLeftRadius: '18px',
                borderTopRightRadius: '18px',
                padding: '20px 18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                  Truck Overview
                </div>

                {/* 3 Spec Pills */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '20px' }}>
                  <div style={{ backgroundColor: colors.asphaltLight, borderRadius: '6px', padding: '10px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Truck size={14} color={colors.safetyAmber} />
                    <span>{VEHICLE_CAPACITY[vehicleType].replace('Up to ', '')}</span>
                  </div>
                  <div style={{ backgroundColor: colors.asphaltLight, borderRadius: '6px', padding: '10px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={14} color={colors.safetyAmber} />
                    <span>DVLA Verified</span>
                  </div>
                  <div style={{ backgroundColor: colors.asphaltLight, borderRadius: '6px', padding: '10px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Navigation size={14} color={colors.safetyAmber} />
                    <span>Live GPS</span>
                  </div>
                </div>

                {/* Driver Preview Card (shows uploaded Driver Photo) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '10px', padding: '10px 12px', marginBottom: '18px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '999px', backgroundColor: colors.waybillPaper, border: `2px solid ${colors.safetyAmber}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {driverPhotoUrl ? (
                      <img src={driverPhotoUrl} alt={driverDisplayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <User size={20} color={colors.asphalt} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: colors.roadWhite, display: 'flex', alignItems: 'center', gap: '5px' }}>
                      {driverDisplayName} <ShieldCheck size={14} color={colors.safetyAmber} />
                    </div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.75)' }}>
                      Verified Vagrova Operator
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                  Haulage Plan
                </div>

                {/* 3 Plan Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '20px' }}>
                  {[
                    { id: 'single', title: 'Single Trip', price: 'Standard', desc: 'Point-to-point' },
                    { id: 'multiday', title: 'Multi-Day', price: 'Project', desc: 'Site standby' },
                    { id: 'assisted', title: 'With Loading', price: '+ Crane/Crew', desc: 'Full handling' },
                  ].map((plan) => {
                    const active = bookingPlan === plan.id;
                    return (
                      <button
                        key={plan.id}
                        onClick={() => setBookingPlan(plan.id as any)}
                        style={{
                          backgroundColor: colors.asphaltLight,
                          border: active ? `1.5px solid ${colors.safetyAmber}` : '1.5px solid transparent',
                          borderRadius: '6px',
                          padding: '12px 10px',
                          textAlign: 'left',
                          color: colors.roadWhite,
                        }}
                      >
                        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '14px', fontWeight: 700, color: active ? colors.safetyAmber : colors.roadWhite }}>
                          {plan.title}
                        </div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, marginTop: '6px' }}>
                          {plan.price}
                        </div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.55)', marginTop: '2px' }}>
                          {plan.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Bar: Price + Amber CTA */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '14px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '14px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>Estimated from</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: colors.roadWhite }}>
                    GH₵{VEHICLE_ESTIMATES[vehicleType].fromGhs}
                  </div>
                </div>
                <button
                  onClick={() => setScreen('load')}
                  style={{
                    flex: 1,
                    height: '52px',
                    backgroundColor: colors.safetyAmber,
                    color: colors.asphalt,
                    border: 'none',
                    borderRadius: '4px',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '16px',
                    fontWeight: 700,
                  }}
                >
                  Continue to Load Details
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 4: LOAD DETAILS
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'load' && (
          <LoadDetailsWizard
            categories={LOAD_CATEGORIES}
            loadCategory={loadCategory}
            setLoadCategory={setLoadCategory}
            weightTonnes={weightTonnes}
            setWeightTonnes={setWeightTonnes}
            loadDescription={loadDescription}
            setLoadDescription={setLoadDescription}
            isOversized={isOversized}
            setIsOversized={setIsOversized}
            needLoadingHelp={needLoadingHelp}
            setNeedLoadingHelp={setNeedLoadingHelp}
            needOffloadingHelp={needOffloadingHelp}
            setNeedOffloadingHelp={setNeedOffloadingHelp}
            isHazardous={isHazardous}
            setIsHazardous={setIsHazardous}
            onBackToVehicles={() => setScreen('vehicles')}
            onContinueToPhotos={() => setScreen('photos')}
          />
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 5: PHOTOS UPLOAD
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'photos' && (
          <div className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingBottom: '84px' }}>
            <header style={{ backgroundColor: colors.roadWhite, padding: '14px 16px', borderBottom: `1px solid ${colors.grey200}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button onClick={() => setScreen('load')} style={{ width: '36px', height: '36px', borderRadius: '4px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.grey100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ArrowLeft size={18} />
              </button>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: 700 }}>Cargo Photos</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: colors.gravelGrey }}>STEP 4/5</span>
            </header>

            <div style={{ padding: '16px' }}>
              <p style={{ fontSize: '14px', color: colors.gravelGrey, marginBottom: '14px' }}>
                Show the whole load and where the truck must reach. Uploads compress automatically and resume if data drops.
              </p>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: 'none' }}
                onChange={(e) => {
                  handlePhotoFilesSelected(e.target.files);
                  e.target.value = '';
                }}
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={(e) => {
                  handlePhotoFilesSelected(e.target.files);
                  e.target.value = '';
                }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                <button
                  type="button"
                  disabled={photos.length >= 8}
                  onClick={() => cameraInputRef.current?.click()}
                  style={{ height: '50px', backgroundColor: colors.asphalt, color: colors.roadWhite, border: 'none', borderRadius: '4px', fontSize: '14px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: photos.length >= 8 ? 0.5 : 1, cursor: 'pointer' }}
                >
                  <Camera size={16} /> Take Photo
                </button>
                <button
                  type="button"
                  disabled={photos.length >= 8}
                  onClick={() => galleryInputRef.current?.click()}
                  style={{ height: '50px', backgroundColor: colors.roadWhite, color: colors.asphalt, border: `1px solid ${colors.grey300}`, borderRadius: '4px', fontSize: '14px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: photos.length >= 8 ? 0.5 : 1, cursor: 'pointer' }}
                >
                  <Upload size={16} /> Gallery
                </button>
              </div>

              <div style={{ backgroundColor: colors.roadWhite, border: `1px solid ${colors.grey200}`, borderRadius: '6px', padding: '12px', marginBottom: '20px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '8px' }}>
                  Attached ({photos.length}/8)
                </div>
                {photos.length === 0 ? (
                  <div style={{ fontSize: '12.5px', color: colors.gravelGrey, padding: '12px 4px', textAlign: 'center' }}>
                    No photos attached yet. Tap Take Photo or Gallery to add real evidence photos.
                  </div>
                ) : (
                  photos.map((p) => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 6px', borderBottom: `1px solid ${colors.grey100}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        {p.previewUrl ? (
                          <img
                            src={p.previewUrl}
                            alt={p.name}
                            style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: `1px solid ${colors.grey200}`, flexShrink: 0 }}
                          />
                        ) : (
                          <Layers size={16} color={colors.gravelGrey} />
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '13.5px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                          <div
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '11px',
                              color:
                                p.status === 'error'
                                  ? colors.rustRed
                                  : p.status === 'uploading'
                                    ? colors.gravelGrey
                                    : colors.weighbridgeGreen,
                            }}
                          >
                            {p.size} ·{' '}
                            {p.status === 'uploading'
                              ? 'Uploading...'
                              : p.status === 'uploaded'
                                ? 'Uploaded'
                                : p.status === 'queued'
                                  ? 'Ready (uploads on submit)'
                                  : p.error || 'Failed'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
                          setPhotos(photos.filter((x) => x.id !== p.id));
                        }}
                        style={{ background: 'none', border: 'none', color: colors.rustRed, cursor: 'pointer' }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <PriceEstimateCard
                equipment={selectedEquipmentObj}
                mode="TRANSPORT"
                pickupAddress={pickupAddress}
                deliveryAddress={deliveryAddress}
              />

              <button
                disabled={requestSubmitting}
                onClick={async () => {
                  if (!authToken) {
                    setAuthError('Please verify your phone number to submit your booking request.');
                    setScreen('auth_phone');
                    return;
                  }
                  setRequestSubmitting(true);
                  try {
                    const photoKeys: string[] = [];
                    for (const p of photos) {
                      if (p.fileKey) {
                        photoKeys.push(p.fileKey);
                      } else if (p.file && p.status !== 'error') {
                        const uploaded = await vagrovaApi.uploadFile(authToken, p.file, 'cargo');
                        photoKeys.push(uploaded.fileKey);
                      }
                    }

                    const res = await vagrovaApi.createJobRequest(authToken, {
                      serviceGroup: 'TRANSPORT',
                      equipmentTypeId: selectedEquipmentId || undefined,
                      vehicleType: vehicleType.toUpperCase(),
                      pickupAddress,
                      pickupContactName: customerName || 'Customer',
                      pickupContactPhone: pickupContactPhone || authPhone || '+233241234567',
                      deliveryAddress,
                      deliveryContactName: customerName || 'Receiver',
                      deliveryContactPhone: deliveryContactPhone || '+233559876543',
                      loadCategory,
                      description: loadDescription,
                      weightTonnes: Number(weightTonnes) || 10,
                      isOversized,
                      needLoadingHelp,
                      needOffloadingHelp,
                      isHazardous,
                      ...(photoKeys.length > 0 ? { photoKeys } : {}),
                    });
                    saveLastBooking({
                      equipmentId: selectedEquipmentId,
                      equipmentName: selectedEquipmentName,
                      serviceGroup: 'TRANSPORT',
                      pickupAddress,
                      deliveryAddress,
                    });
                    setSubmittedJobNumber(res.jobRequest.jobNumber);
                    pushNotification(
                      'Booking Submitted',
                      `Job ${res.jobRequest.jobNumber} sent to Vagrova dispatch.`,
                      'success',
                    );
                    setScreen('request_submitted');
                  } catch (err) {
                    pushNotification(
                      'Submission Failed',
                      err instanceof Error ? err.message : 'Failed to submit request to server.',
                      'error',
                    );
                  } finally {
                    setRequestSubmitting(false);
                  }
                }}
                style={{ width: '100%', height: '52px', backgroundColor: colors.safetyAmber, color: colors.asphalt, border: 'none', borderRadius: '4px', fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700 }}
              >
                {requestSubmitting ? 'Submitting Request...' : 'Submit Request for Quotation'}
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 6: CONSIGNMENT NOTE QUOTE & PAYMENT
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'quote' && (
          <div className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingBottom: '84px' }}>
            <header style={{ backgroundColor: colors.roadWhite, padding: '14px 16px', borderBottom: `1px solid ${colors.grey200}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button onClick={() => setScreen('photos')} style={{ width: '36px', height: '36px', borderRadius: '4px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.grey100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ArrowLeft size={18} />
              </button>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: 700 }}>Quotation Ready</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: colors.gravelGrey }}>STEP 5/5</span>
            </header>

            <div style={{ padding: '16px' }}>
              <ConsignmentNote
                jobNumber="VGJ-004829"
                title="Quotation"
                stamp="QUOTE"
                fields={[
                  { label: 'Vehicle Type', value: VEHICLE_LABELS[vehicleType] },
                  { label: 'Weight', value: `${weightTonnes} Tonnes` },
                  { label: 'Pickup', value: pickupAddress },
                  { label: 'Delivery', value: deliveryAddress },
                  { label: 'Load', value: loadDescription, wide: true },
                  { label: 'Total Quoted', value: 'GHS 6,850.00', mono: true },
                  { label: 'Deposit Due (50%)', value: 'GHS 3,425.00', mono: true },
                ]}
                footer={
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: colors.gravelGrey }}>
                    <span>Balance payable on delivery</span>
                    <strong style={{ fontFamily: 'var(--font-mono)', color: colors.asphalt }}>GHS 3,425.00</strong>
                  </div>
                }
              />

              <div style={{ marginTop: '16px', marginBottom: '14px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '8px' }}>
                  Select Deposit Method
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                  {([
                    { id: 'momo', label: 'Mobile Money' },
                    { id: 'bank', label: 'Bank Transfer' },
                    { id: 'cash', label: 'Cash' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      style={{
                        height: '42px',
                        borderRadius: '4px',
                        border: `1px solid ${paymentMethod === m.id ? colors.asphalt : colors.grey300}`,
                        backgroundColor: paymentMethod === m.id ? colors.asphalt : colors.roadWhite,
                        color: paymentMethod === m.id ? colors.safetyAmber : colors.asphalt,
                        fontSize: '13px',
                        fontWeight: 600,
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                {paymentMethod === 'momo' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                    {(['MTN MoMo', 'Telecel Cash', 'AT Money'] as const).map((net) => (
                      <button
                        key={net}
                        onClick={() => setMomoNetwork(net)}
                        style={{
                          height: '38px',
                          borderRadius: '4px',
                          border: `1px solid ${momoNetwork === net ? colors.safetyAmber : colors.grey300}`,
                          backgroundColor: momoNetwork === net ? '#FFF5D6' : colors.roadWhite,
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      >
                        {net}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => setScreen('tracking')}
                style={{ width: '100%', height: '54px', backgroundColor: colors.safetyAmber, color: colors.asphalt, border: 'none', borderRadius: '4px', fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700 }}
              >
                Accept & Pay Deposit GHS 3,425.00
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 6B: CATEGORY B — MACHINERY RENTAL REQUEST FORM
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'machinery_request' && (
          <MachineryRequestWizard
            selectedEquipmentName={selectedEquipmentName}
            selectedEquipmentObj={selectedEquipmentObj}
            projectLocation={projectLocation}
            setProjectLocation={setProjectLocation}
            workDescription={workDescription}
            setWorkDescription={setWorkDescription}
            startDate={startDate}
            setStartDate={setStartDate}
            expectedDuration={expectedDuration}
            setExpectedDuration={setExpectedDuration}
            durationUnit={durationUnit}
            setDurationUnit={setDurationUnit}
            workingCapacity={workingCapacity}
            setWorkingCapacity={setWorkingCapacity}
            fuelArrangement={fuelArrangement}
            setFuelArrangement={setFuelArrangement}
            siteAccessibility={siteAccessibility}
            setSiteAccessibility={setSiteAccessibility}
            operatorRequired={operatorRequired}
            setOperatorRequired={setOperatorRequired}
            transportNeeded={transportNeeded}
            setTransportNeeded={setTransportNeeded}
            specialInstructions={specialInstructions}
            setSpecialInstructions={setSpecialInstructions}
            submitting={requestSubmitting}
            onBackHome={() => setScreen('home')}
            onSubmit={async () => {
              if (!authToken) {
                setAuthError('Please verify your phone number to submit your machinery request.');
                setScreen('auth_phone');
                return;
              }
              setRequestSubmitting(true);
              try {
                const res = await vagrovaApi.createJobRequest(authToken, {
                  serviceGroup: 'MACHINERY',
                  equipmentTypeId: selectedEquipmentId || undefined,
                  vehicleType: 'LOWBED',
                  pickupAddress: projectLocation,
                  pickupContactName: customerName || 'Site Manager',
                  pickupContactPhone: authPhone || '+233241234567',
                  deliveryAddress: projectLocation,
                  deliveryContactName: customerName || 'Site Manager',
                  deliveryContactPhone: authPhone || '+233241234567',
                  loadCategory: 'MACHINERY_RENTAL',
                  description: `${selectedEquipmentName}: ${workDescription}`,
                  weightTonnes: 20,
                  projectDetail: {
                    projectLocation,
                    workDescription,
                    startDate,
                    expectedDuration: Number(expectedDuration) || 1,
                    durationUnit,
                    workingCapacity,
                    siteAccessibility,
                    operatorRequired,
                    fuelArrangement,
                    transportNeeded,
                    specialInstructions,
                  },
                });
                saveLastBooking({
                  equipmentId: selectedEquipmentId,
                  equipmentName: selectedEquipmentName,
                  serviceGroup: 'TRANSPORT',
                  pickupAddress,
                  deliveryAddress,
                });
                setSubmittedJobNumber(res.jobRequest.jobNumber);
                setScreen('request_submitted');
              } catch (err) {
                pushNotification(
                  'Submission Failed',
                  err instanceof Error ? err.message : 'Failed to submit machinery request.',
                  'error',
                );
              } finally {
                setRequestSubmitting(false);
              }
            }}
          />
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 6B-2: CARGO STATION (HUB-TO-HUB / STAGING FREIGHT)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'cargo_station_request' && (
          <div className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: colors.roadWhite }}>
            <header style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${colors.grey200}` }}>
              <button
                onClick={() => setScreen('home')}
                aria-label="Back"
                style={{ width: '36px', height: '36px', borderRadius: '6px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.waybillPaper, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ArrowLeft size={18} />
              </button>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey }}>
                CARGO STATION · HUB FREIGHT
              </span>
              <div style={{ width: '36px' }} />
            </header>

            <div style={{ padding: '18px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase' }}>Consolidated Freight</div>
                <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: 800, color: colors.asphalt }}>
                  Cargo Station Booking
                </h1>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '4px' }}>Vagrova Station / Hub</label>
                <select value={stationHub} onChange={(e) => setStationHub(e.target.value)} style={{ width: '100%', height: '42px', padding: '0 10px', borderRadius: '6px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.waybillPaper }}>
                  <option value="Tema Port Hub">Tema Port Hub</option>
                  <option value="Accra Spintex Hub">Accra Spintex Hub</option>
                  <option value="Kumasi Asafo Hub">Kumasi Asafo Hub</option>
                  <option value="Takoradi Harbor Hub">Takoradi Harbor Hub</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '4px' }}>Service Mode</label>
                <select value={stationMode} onChange={(e) => setStationMode(e.target.value)} style={{ width: '100%', height: '42px', padding: '0 10px', borderRadius: '6px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.waybillPaper }}>
                  <option value="Hub-to-Hub Consolidated Freight">Hub-to-Hub Consolidated Freight</option>
                  <option value="Drop-off at Station for Haulage">Drop-off at Station for Scheduled Haulage</option>
                  <option value="Yard Staging & Holding">Yard Staging & Holding</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '4px' }}>Final Destination</label>
                <input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: '6px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.waybillPaper }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '4px' }}>Est. Weight (Tonnes)</label>
                  <input type="number" min={0.5} step={0.5} value={weightTonnes} onChange={(e) => setWeightTonnes(e.target.value)} style={{ width: '100%', height: '42px', padding: '0 10px', borderRadius: '6px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.waybillPaper }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '4px' }}>Staging Days</label>
                  <input type="number" min={0} value={stationStagingDays} onChange={(e) => setStationStagingDays(e.target.value)} style={{ width: '100%', height: '42px', padding: '0 10px', borderRadius: '6px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.waybillPaper }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '4px' }}>Cargo Description</label>
                <textarea rows={2} value={loadDescription} onChange={(e) => setLoadDescription(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.waybillPaper }} />
              </div>

              <PriceEstimateCard
                equipment={selectedEquipmentObj}
                mode="CARGO_STATION"
                stagingDays={stationStagingDays}
              />

              <button
                disabled={requestSubmitting}
                onClick={async () => {
                  if (!authToken) {
                    setAuthError('Please verify your phone number to submit your Cargo Station request.');
                    setScreen('auth_phone');
                    return;
                  }
                  setRequestSubmitting(true);
                  try {
                    const res = await vagrovaApi.createJobRequest(authToken, {
                      serviceGroup: 'TRANSPORT',
                      equipmentTypeId: selectedEquipmentId || undefined,
                      vehicleType: 'CONTAINER_CARRIER',
                      pickupAddress: stationHub,
                      pickupContactName: customerName || 'Customer',
                      pickupContactPhone: authPhone || '+233241234567',
                      deliveryAddress,
                      deliveryContactName: customerName || 'Receiver',
                      deliveryContactPhone: deliveryContactPhone || '+233559876543',
                      loadCategory: 'CARGO_STATION',
                      description: `${stationMode}: ${loadDescription}`,
                      weightTonnes: Number(weightTonnes) || 5,
                      extraStopsJson: {
                        stationHub,
                        stationMode,
                        stagingDays: Number(stationStagingDays) || 0,
                      },
                    });
                    saveLastBooking({
                      equipmentId: selectedEquipmentId,
                      equipmentName: selectedEquipmentName,
                      serviceGroup: 'TRANSPORT',
                      pickupAddress,
                      deliveryAddress,
                    });
                    setSubmittedJobNumber(res.jobRequest.jobNumber);
                    setScreen('request_submitted');
                  } catch (err) {
                    pushNotification(
                      'Submission Failed',
                      err instanceof Error ? err.message : 'Failed to submit Cargo Station request.',
                      'error',
                    );
                  } finally {
                    setRequestSubmitting(false);
                  }
                }}
                style={{
                  width: '100%',
                  height: '52px',
                  borderRadius: '10px',
                  backgroundColor: colors.safetyAmber,
                  color: colors.asphalt,
                  border: 'none',
                  fontFamily: 'var(--font-heading)',
                  fontSize: '16px',
                  fontWeight: 800,
                  marginTop: '6px',
                }}
              >
                {requestSubmitting ? 'Submitting...' : 'Submit Cargo Station Request'}
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 6C: COMPANY-CONTROLLED REQUEST SUBMITTED CONFIRMATION
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'request_submitted' && (
          <div className="anim-screen-slide" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px', backgroundColor: colors.roadWhite, textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '999px', backgroundColor: colors.greenLight, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <CheckCircle2 size={34} color={colors.weighbridgeGreen} />
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: colors.gravelGrey, marginBottom: '6px' }}>
              BOOKING REF · {submittedJobNumber}
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: 800, color: colors.asphalt, marginBottom: '10px' }}>
              Request Submitted to Vagrova
            </h1>
            <p style={{ fontSize: '14px', color: colors.gravelGrey, lineHeight: 1.55, marginBottom: '22px' }}>
              Our Booking Officer is reviewing your <strong>{selectedEquipmentName}</strong> requirements. We will contact you shortly to finalize pricing and issue your official Quotation & Pro Forma Invoice.
            </p>
            <button
              onClick={() => setScreen('jobs')}
              style={{
                width: '100%',
                height: '50px',
                borderRadius: '10px',
                backgroundColor: colors.asphalt,
                color: colors.safetyAmber,
                border: 'none',
                fontWeight: 700,
                fontSize: '15px',
                marginBottom: '10px',
              }}
            >
              View My Booking Requests
            </button>
            <button
              onClick={() => setScreen('home')}
              style={{
                width: '100%',
                height: '46px',
                borderRadius: '10px',
                backgroundColor: colors.waybillPaper,
                color: colors.asphalt,
                border: `1px solid ${colors.grey200}`,
                fontWeight: 600,
                fontSize: '14px',
              }}
            >
              Back to Home
            </button>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 7: LIVE TRACKING
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'tracking' && (() => {
          const trackJob = selectedTrackingJob || myJobs[0] || null;
          if (!trackJob && !submittedJobNumber) {
            return (
              <div style={{ flex: 1, padding: '24px 16px', paddingBottom: '88px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
                <Truck size={36} color={colors.asphalt} />
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 700, color: colors.asphalt }}>
                  No Active Trip Yet
                </div>
                <p style={{ fontSize: '13px', color: colors.gravelGrey, maxWidth: '280px' }}>
                  Book a truck or equipment rental to track live dispatch and GPS updates here.
                </p>
                <button
                  onClick={() => setScreen('home')}
                  style={{ backgroundColor: colors.safetyAmber, color: colors.asphalt, border: 'none', borderRadius: '8px', padding: '10px 18px', fontWeight: 800, fontSize: '13px' }}
                >
                  Book a Truck
                </button>
              </div>
            );
          }
          const assignedDriver = trackJob?.assignments?.[0]?.driver?.user?.name || driverDisplayName || 'Pending Dispatch';
          const assignedPhone = trackJob?.assignments?.[0]?.driver?.user?.phone || '+233248812290';
          const assignedPlate = trackJob?.assignments?.[0]?.vehicle?.plateNumber || 'PENDING';
          return (
            <LiveTrackingView
              jobNumber={trackJob?.jobNumber || submittedJobNumber}
              pickupLabel={trackJob?.pickupAddress || pickupAddress}
              dropoffLabel={trackJob?.deliveryAddress || deliveryAddress}
              liveCoords={liveCoords}
              liveTripStatus={liveTripStatus || trackJob?.status || null}
              driverName={assignedDriver}
              driverPhotoUrl={driverPhotoUrl}
              driverPhone={assignedPhone}
              plateNumber={assignedPlate}
              onBack={() => setScreen('home')}
            />
          );
        })()}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 8: MY JOBS
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'jobs' && (
          <div style={{ flex: 1, padding: '16px', paddingBottom: '88px' }}>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', fontWeight: 700, marginBottom: '14px' }}>My Haulage Jobs</h1>
            {myJobs.length === 0 && myQuoteRequests.length === 0 ? (
              <div style={{ backgroundColor: colors.roadWhite, border: `1px solid ${colors.grey200}`, borderRadius: '10px', padding: '24px 16px', textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700, color: colors.asphalt, marginBottom: '6px' }}>
                  No bookings yet
                </div>
                <p style={{ fontSize: '13px', color: colors.gravelGrey, marginBottom: '14px' }}>
                  {authToken ? 'Your submitted haulage and machinery bookings will appear here.' : 'Verify your phone number to view your real booking history.'}
                </p>
                <button
                  onClick={() => setScreen(authToken ? 'home' : 'auth_phone')}
                  style={{ backgroundColor: colors.safetyAmber, color: colors.asphalt, border: 'none', borderRadius: '8px', padding: '10px 16px', fontWeight: 800, fontSize: '13px' }}
                >
                  {authToken ? 'Book a Truck' : 'Sign In with Phone'}
                </button>
              </div>
            ) : (
              <>
                {myQuoteRequests.map((req: any) => {
                  const hasQuote = Array.isArray(req.quotes) && req.quotes.length > 0;
                  const quoteStatus = req.quotes?.[0]?.status;
                  return (
                    <div
                      key={req.id}
                      style={{ backgroundColor: colors.roadWhite, border: `1px solid ${colors.grey200}`, borderRadius: '10px', padding: '14px', marginBottom: '10px' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: colors.asphalt }}>{req.jobNumber}</span>
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: '999px',
                            backgroundColor: hasQuote ? colors.safetyAmber : colors.waybillPaper,
                            color: colors.asphalt,
                          }}
                        >
                          {req.bookingStatus || (hasQuote ? quoteStatus : 'UNDER REVIEW')}
                        </span>
                      </div>
                      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: 700, color: colors.asphalt }}>
                        {req.pickupAddress} → {req.deliveryAddress}
                      </div>
                      <div style={{ fontSize: '12px', color: colors.gravelGrey, marginTop: '2px', marginBottom: '10px' }}>
                        {req.equipmentType?.name || req.vehicleType} · {req.weightTonnes || 0}t
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => setActiveQuoteReview(req)}
                          style={{
                            flex: 1,
                            height: '38px',
                            borderRadius: '8px',
                            backgroundColor: hasQuote ? colors.asphalt : colors.waybillPaper,
                            color: hasQuote ? colors.safetyAmber : colors.asphalt,
                            border: hasQuote ? 'none' : `1px solid ${colors.grey200}`,
                            fontSize: '12px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          {hasQuote ? 'Review Quote & Pay Deposit' : 'View Request Status'}
                        </button>
                        {req.job && (
                          <button
                            onClick={() => {
                              setSelectedTrackingJob(req.job);
                              setActiveJobId(req.job.id);
                              setScreen('tracking');
                            }}
                            style={{
                              height: '38px',
                              padding: '0 12px',
                              borderRadius: '8px',
                              backgroundColor: colors.safetyAmber,
                              color: colors.asphalt,
                              border: 'none',
                              fontSize: '12px',
                              fontWeight: 800,
                              cursor: 'pointer',
                            }}
                          >
                            Track →
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {myJobs.map((j: any) => {
                  const statusLower = String(j.status || 'requested').toLowerCase();
                  const chipStatus =
                    statusLower === 'completed' || statusLower === 'delivered'
                      ? 'completed'
                      : statusLower === 'cancelled'
                      ? 'cancelled'
                      : 'heading_to_pickup';
                  return (
                    <div
                      key={j.id}
                      onClick={() => {
                        setSelectedTrackingJob(j);
                        setActiveJobId(j.id);
                        setScreen('tracking');
                      }}
                      style={{ backgroundColor: colors.roadWhite, border: `1px solid ${colors.grey200}`, borderRadius: '8px', padding: '14px', marginBottom: '10px', cursor: 'pointer' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700 }}>{j.jobNumber}</span>
                        <StatusChip status={chipStatus as any} size="sm" />
                      </div>
                      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700 }}>
                        {j.pickupAddress} → {j.deliveryAddress}
                      </div>
                      <div style={{ fontSize: '12px', color: colors.gravelGrey, marginTop: '2px', marginBottom: '10px' }}>
                        {j.equipmentType?.name || j.vehicleType} · {j.weightTonnes || 0}t
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => {
                            setSelectedTrackingJob(j);
                            setActiveJobId(j.id);
                            setScreen('tracking');
                          }}
                          style={{ flex: 1, height: '36px', borderRadius: '8px', backgroundColor: colors.asphalt, color: colors.safetyAmber, border: 'none', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          Live Track
                        </button>
                        <button
                          onClick={() => setActiveWaybillJobId(j.id)}
                          style={{ height: '36px', padding: '0 12px', borderRadius: '8px', backgroundColor: colors.waybillPaper, color: colors.asphalt, border: `1px solid ${colors.grey200}`, fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                        >
                          Waybill PDF
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            SCREEN 9: CALL ME BACK
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'callback' && (
          <div style={{ flex: 1, padding: '16px', paddingBottom: '88px' }}>
            <button onClick={() => setScreen('home')} style={{ width: '36px', height: '36px', borderRadius: '4px', border: `1px solid ${colors.grey200}`, backgroundColor: colors.roadWhite, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
              <ArrowLeft size={18} />
            </button>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>Request a call-back</h1>
            <p style={{ fontSize: '14px', color: colors.gravelGrey, marginBottom: '16px' }}>
              Leave your number. A Vagrova dispatcher will call within 5 minutes and book for you.
            </p>
            {callbackSent ? (
              <div style={{ backgroundColor: colors.greenLight, borderLeft: `4px solid ${colors.weighbridgeGreen}`, padding: '16px', borderRadius: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: colors.greenDark, marginBottom: '4px' }}>
                  <CheckCircle2 size={18} /> Call-back request queued
                </div>
                <div style={{ fontSize: '14px' }}>
                  Our desk will call <strong>{callbackPhone || '+233 24 450 1234'}</strong> shortly.
                </div>
              </div>
            ) : (
              <div style={{ backgroundColor: colors.roadWhite, border: `1px solid ${colors.grey200}`, borderRadius: '6px', padding: '16px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: colors.gravelGrey, textTransform: 'uppercase', marginBottom: '6px' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 024 450 1234"
                  value={callbackPhone}
                  onChange={(e) => setCallbackPhone(e.target.value)}
                  style={{ width: '100%', height: '48px', border: `1px solid ${colors.grey300}`, borderRadius: '4px', padding: '0 12px', marginBottom: '12px' }}
                />
                <button
                  onClick={async () => {
                    try {
                      await vagrovaApi.requestCallback(callbackPhone || '+233244501234');
                    } catch {
                      // Graceful fallback when API server is offline in local UI preview
                    }
                    setCallbackSent(true);
                  }}
                  style={{ width: '100%', height: '52px', backgroundColor: colors.safetyAmber, color: colors.asphalt, border: 'none', borderRadius: '4px', fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700 }}
                >
                  Call Me Back Now
                </button>
              </div>
            )}
          </div>
        )}
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            FLOATING BOTTOM NAVIGATION DOCK (Bolt / Qargo style) + CALL VAGROVA
           ════════════════════════════════════════════════════════════════════ */}
        {(screen === 'jobs' || screen === 'callback') && (
          <nav
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              margin: '0 auto',
              width: '100%',
              maxWidth: '460px',
              backgroundColor: colors.asphalt,
              borderTop: `1px solid ${colors.asphaltLight}`,
              padding: '8px 10px calc(8px + env(safe-area-inset-bottom, 0px))',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr 1.2fr',
              gap: '4px',
              boxShadow: '0 -6px 20px rgba(13, 109, 120, 0.16)',
              zIndex: 50,
            }}
          >
            <button
              onClick={() => setScreen('home')}
              style={{
                backgroundColor: 'transparent',
                color: 'rgba(255,255,255,0.7)',
                border: 'none',
                borderRadius: '4px',
                padding: '8px 4px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '3px',
                fontSize: '11px',
                fontWeight: 600,
              }}
            >
              <Home size={17} /> Home
            </button>
            <button
              onClick={() => setScreen('jobs')}
              style={{
                backgroundColor: screen === 'jobs' ? 'rgba(255,255,255,0.12)' : 'transparent',
                color: screen === 'jobs' ? colors.safetyAmber : 'rgba(255,255,255,0.7)',
                border: 'none',
                borderRadius: '4px',
                padding: '8px 4px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '3px',
                fontSize: '11px',
                fontWeight: 600,
              }}
            >
              <FileText size={17} /> Jobs
            </button>
            <button
              onClick={() => setScreen('tracking')}
              style={{
                backgroundColor: 'transparent',
                color: 'rgba(255,255,255,0.7)',
                border: 'none',
                borderRadius: '4px',
                padding: '8px 4px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '3px',
                fontSize: '11px',
                fontWeight: 600,
              }}
            >
              <Navigation size={17} /> Track
            </button>
            <a
              href="tel:+233302000000"
              style={{
                backgroundColor: colors.safetyAmber,
                color: colors.asphalt,
                borderRadius: '4px',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2px',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              <Phone size={16} strokeWidth={2.4} /> Call Desk
            </a>
          </nav>
        )}
      </div>
    </div>
  );
}
