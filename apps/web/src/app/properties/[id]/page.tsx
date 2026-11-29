"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  MapPin,
  ShieldCheck,
  Star,
  Phone,
  MessageSquare,
  Calendar,
  Utensils,
  Check,
  X,
  Share2,
  Heart,
  Clock,
  Building,
  User,
  Info,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Flame,
  CheckCircle2,
  Navigation,
  Sparkles,
  Wifi,
  AirVent,
  Car,
  Shield,
  Layers,
  FileCheck,
  FileText,
  BadgeCheck,
  Bus,
  Train,
  GraduationCap,
  Briefcase,
  Ruler,
  Compass,
  BedDouble,
  Bath,
  Droplets,
  Zap,
} from "lucide-react";
import { DEMO_PROPERTIES, getPropertySpecifications } from "@/data/demo-data";
import { TrueCostCalculator } from "@/components/property/cost-calculator";
import { ResidentReviewForm } from "@/components/property/review-form";
import { OwnerConnectModal } from "@/components/property/owner-connect-modal";
import { ScheduleVisitModal } from "@/components/property/schedule-visit-modal";
import { TokenPaymentModal } from "@/components/booking/token-payment-modal";
import { RentalAgreementModal } from "@/components/legal/rental-agreement-modal";
import { CommuteCalculatorWidget } from "@/components/location/commute-calculator-widget";
import { GoogleMapEmbed } from "@/components/map/google-map-embed";
import { InAppMessenger } from "@/components/chat/in-app-messenger";
import { useShortlist } from "@/context/shortlist-context";
import { Button } from "@/components/ui/button";
import { ClayHouse3D } from "@/components/ui/clay-icons-3d";
import { triggerToast } from "@/components/ui/toast-provider";
import { formatINR, PROPERTY_TYPE_LABELS, GENDER_LABELS } from "@/lib/utils";

// 12 Curated high-resolution Unsplash interior photos categorized for lightbox
interface GalleryPhoto {
  id: string;
  url: string;
  title: string;
  category: "bedroom" | "washroom" | "common" | "exterior";
}

const CURATED_GALLERY: GalleryPhoto[] = [
  {
    id: "g1",
    url: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1200&q=80",
    title: "Colony PG Building Facade & Independent Gate",
    category: "exterior",
  },
  {
    id: "g2",
    url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80",
    title: "Twin Sharing Student Room with Single Beds",
    category: "bedroom",
  },
  {
    id: "g3",
    url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    title: "Study Table, Wooden Chair & Reading Lamp",
    category: "bedroom",
  },
  {
    id: "g4",
    url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
    title: "Individual Steel & Wooden Wardrobes with Lockers",
    category: "bedroom",
  },
  {
    id: "g5",
    url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80",
    title: "Clean Tiled Washroom with Electric Geyser",
    category: "washroom",
  },
  {
    id: "g6",
    url: "https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=80",
    title: "Shared Kitchen with Gas Stove, Water Purifier & Fridge",
    category: "common",
  },
  {
    id: "g7",
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    title: "Daily Student Mess & Dining Area",
    category: "common",
  },
  {
    id: "g8",
    url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80",
    title: "Ground Floor Common Hall & Wi-Fi Router Area",
    category: "common",
  },
  {
    id: "g9",
    url: "https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=1200&q=80",
    title: "Residential Colony Street View & Quiet Surrounding",
    category: "exterior",
  },
  {
    id: "g10",
    url: "https://images.unsplash.com/photo-1598228723793-52759bba239c?auto=format&fit=crop&w=1200&q=80",
    title: "House Entrance, Secure Iron Gate & Bell",
    category: "exterior",
  },
  {
    id: "g11",
    url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
    title: "Single Occupancy Room with Window & Curtain",
    category: "bedroom",
  },
  {
    id: "g12",
    url: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80",
    title: "Gated 2-Wheeler Parking Area inside Compound",
    category: "exterior",
  },
];

interface OccupancyTier {
  id: string;
  name: string;
  sharingType: string;
  rent: number;
  deposit: number;
  availableBeds: number;
  isUrgent: boolean;
  features: string;
}

function PropertyDetailContent() {
  const params = useParams();
  const slug = params?.id as string;

  // Find demo property or fallback to first
  const property =
    DEMO_PROPERTIES.find((p) => p.slug === slug || p.id === slug) ||
    DEMO_PROPERTIES[0];

  // Room occupancy tiers
  const occupancyTiers: OccupancyTier[] = React.useMemo(() => {
    if (property.type === "flat") {
      return [
        {
          id: "tier-flat",
          name: "Full 2BHK Apartment",
          sharingType: "Entire Unit",
          rent: property.monthlyRentMin,
          deposit: property.securityDeposit,
          availableBeds: 1,
          isUrgent: true,
          features: "Private master bedroom, modular kitchen, dedicated balcony & parking",
        },
      ];
    }
    return [
      {
        id: "tier-single",
        name: "Single Private Room",
        sharingType: "Private Occupancy",
        rent: Math.max(property.monthlyRentMax, 12000),
        deposit: Math.round(property.securityDeposit * 1.3),
        availableBeds: 1,
        isUrgent: true,
        features: "Attached bath, private balcony, large study desk, personal wardrobe & AC",
      },
      {
        id: "tier-double",
        name: "Double Sharing Room",
        sharingType: "2 Persons",
        rent: property.monthlyRentMin,
        deposit: property.securityDeposit,
        availableBeds: Math.max(property.availableBeds, 2),
        isUrgent: property.availableBeds <= 3,
        features: "Spacious layout, individual wardrobes, twin study desks & daily cleaning",
      },
      {
        id: "tier-triple",
        name: "Triple Sharing Room",
        sharingType: "3 Persons",
        rent: Math.max(property.monthlyRentMin - 1500, 6000),
        deposit: Math.round(property.securityDeposit * 0.8),
        availableBeds: 4,
        isUrgent: false,
        features: "Budget friendly, attached washroom, high-speed Wi-Fi & 3 meals included",
      },
    ];
  }, [property]);

  const [selectedTier, setSelectedTier] = React.useState<OccupancyTier>(
    occupancyTiers[1] || occupancyTiers[0]
  );

  // Verified Property & Room Specifications
  const propertySpecs = React.useMemo(() => getPropertySpecifications(property), [property]);

  // Shortlist and Tour Modal States
  const { isSaved: checkIsSaved, toggleSave } = useShortlist();
  const isSaved = checkIsSaved(property.id);
  const [scheduleVisitOpen, setScheduleVisitOpen] = React.useState(false);

  const toggleWishlist = () => {
    toggleSave(property);
  };

  const handleShare = async () => {
    try {
      if (typeof window !== "undefined") {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {}
    triggerToast("Link copied to clipboard!", "success");
  };

  // Hyperlocal Commute & Landmark Simulator
  const [activeCommuteMode, setActiveCommuteMode] = React.useState<"walk" | "bike" | "auto" | "bus">("bike");
  const [selectedLandmarkIndex, setSelectedLandmarkIndex] = React.useState<number>(0);

  const cityLandmarks = React.useMemo(() => {
    const c = (property.city || "").toLowerCase();
    if (c.includes("bhopal")) {
      return [
        { name: "MANIT Bhopal", category: "College", subtitle: "Link Road No. 3 Main Gate", distKm: 2.1 },
        { name: "Barkatullah University (BU)", category: "College", subtitle: "Hoshangabad Rd Campus", distKm: 3.4 },
        { name: "AIIMS Bhopal", category: "Medical", subtitle: "Saket Nagar OPD Gate", distKm: 4.2 },
        { name: "Rani Kamlapati Station", category: "Transit", subtitle: "Direct Concourse Platform 1", distKm: 2.8 },
        { name: "MP Nagar Zone 2 Coaching Hub", category: "Coaching", subtitle: "Libraries & Institutes", distKm: 3.9 },
        { name: "Bhopal Junction (Platform 6)", category: "Transit", subtitle: "Main Railway Station", distKm: 6.2 },
      ];
    }
    if (c.includes("delhi")) {
      return [
        { name: "Delhi University (North Campus)", category: "College", subtitle: "Vishwa Vidyalaya Metro Gate 3", distKm: 1.8 },
        { name: "SRCC & Hindu College", category: "College", subtitle: "University Enclave", distKm: 2.2 },
        { name: "Kamla Nagar Market", category: "Student Hub", subtitle: "Bungalow Road & Cafes", distKm: 0.8 },
        { name: "Mukherjee Nagar Batra", category: "Coaching", subtitle: "UPSC & SSC Institutes", distKm: 2.9 },
        { name: "Kashmere Gate ISBT / Metro", category: "Transit", subtitle: "Red & Yellow Line Interchange", distKm: 4.1 },
        { name: "IIT Delhi (Hauz Khas)", category: "College", subtitle: "Main Institutional Area", distKm: 8.5 },
      ];
    }
    if (c.includes("pune")) {
      return [
        { name: "Symbiosis Viman Nagar", category: "College", subtitle: "SCMS & SLS Campus", distKm: 1.2 },
        { name: "COEP Technological University", category: "College", subtitle: "Wellesley Road, Shivajinagar", distKm: 4.5 },
        { name: "FC Road & Deccan", category: "Student Hub", subtitle: "Fergusson College Main Gate", distKm: 5.1 },
        { name: "Hinjewadi Phase 1", category: "Tech Park", subtitle: "Rajiv Gandhi Infotech Park", distKm: 9.2 },
        { name: "Pune Junction Railway Station", category: "Transit", subtitle: "Platform 1 Concourse", distKm: 3.8 },
      ];
    }
    // Default: Bengaluru
    return [
      { name: "Christ University (Hosur Road)", category: "College", subtitle: "Main Gate & Central Campus", distKm: 1.8 },
      { name: "Embassy GolfLinks (EGL)", category: "Tech Park", subtitle: "Intermediate Ring Road", distKm: 3.2 },
      { name: "Sony World Signal Bus Stop", category: "Transit", subtitle: "Direct BMTC Feeder Routes", distKm: 0.4 },
      { name: "Indiranagar 100ft Road", category: "Student Hub", subtitle: "Cafes, Bookstores & Metro", distKm: 2.9 },
      { name: "Trinity Metro Station", category: "Transit", subtitle: "Purple Line Metro", distKm: 3.5 },
      { name: "PES University (RR Campus)", category: "College", subtitle: "Outer Ring Road", distKm: 6.8 },
    ];
  }, [property.city]);

  const selectedLandmark = cityLandmarks[selectedLandmarkIndex] || cityLandmarks[0];

  const getCommuteEstimate = (distKm: number, mode: "walk" | "bike" | "auto" | "bus") => {
    switch (mode) {
      case "walk":
        return {
          timeMins: Math.round(distKm * 12),
          estCost: "₹0 (Free walk)"
        };
      case "bike":
        return {
          timeMins: Math.max(3, Math.round(distKm * 2.4 + 2)),
          estCost: `~₹${Math.round(distKm * 2.5)} fuel`
        };
      case "auto":
        return {
          timeMins: Math.max(4, Math.round(distKm * 3 + 3)),
          estCost: `~₹${Math.round(30 + distKm * 12)}`
        };
      case "bus":
        return {
          timeMins: Math.max(8, Math.round(distKm * 4 + 6)),
          estCost: `~₹${Math.min(25, Math.round(10 + distKm * 2))}`
        };
    }
  };

  // Live Meteorological & Walking Comfort Index via Free Open-Meteo API
  const [colonyWeather, setColonyWeather] = React.useState<{
    temperature: number;
    condition: string;
    icon: string;
    walkabilityScore: string;
  } | null>(null);

  React.useEffect(() => {
    const lat = property.latitude || 23.2599;
    const lng = property.longitude || 77.4126;
    fetch(`/api/weather?lat=${lat}&lng=${lng}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.weather) {
          setColonyWeather(data.weather);
        }
      })
      .catch(() => {});
  }, [property.latitude, property.longitude]);

  // Lightbox Modal state
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [lightboxIndex, setLightboxIndex] = React.useState(0);
  const [lightboxTab, setLightboxTab] = React.useState<string>("all");

  const filteredLightboxPhotos = React.useMemo(() => {
    if (lightboxTab === "all") return CURATED_GALLERY;
    return CURATED_GALLERY.filter((p) => p.category === lightboxTab);
  }, [lightboxTab]);

  // Handle ESC key for lightbox
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev + 1) % CURATED_GALLERY.length);
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) => (prev - 1 + CURATED_GALLERY.length) % CURATED_GALLERY.length);
      }
    };
    if (lightboxOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen]);

  // Mess Menu Tab state
  const [activeMenuMeal, setActiveMenuMeal] = React.useState<string>("breakfast");

  // Contact / Visit states
  const [contactModalOpen, setContactModalOpen] = React.useState(false);
  const [contactModalMode, setContactModalMode] = React.useState<"unlock" | "visit">("unlock");
  const [enquirySent, setEnquirySent] = React.useState(false);
  const [tokenModalOpen, setTokenModalOpen] = React.useState(false);
  const [agreementModalOpen, setAgreementModalOpen] = React.useState(false);
  const [inAppChatOpen, setInAppChatOpen] = React.useState(false);

  return (
    <div className="bg-[#F7F6F1] min-h-screen pb-24 lg:pb-16 pt-6">
      <div className="container-app space-y-6">
        {/* Top Navigation Row: Back Link & Breadcrumbs */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <nav className="flex items-center gap-2 text-xs text-[#6B7280] flex-wrap">
            <Link
              href="/properties"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E5E7EB] text-[#202520] font-bold hover:bg-[#F7F6F1] transition-all shadow-2xs mr-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to stays</span>
            </Link>
          <Link href="/" className="hover:text-[#202520] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/properties?city=${property.city.toLowerCase()}`}
            className="hover:text-[#202520] transition-colors"
          >
            {property.city}
          </Link>
          <span>/</span>
          <Link
            href={`/properties?locality=${property.locality.toLowerCase()}`}
            className="hover:text-[#202520] transition-colors"
          >
            {property.locality}
          </Link>
          <span>/</span>
          <span className="text-[#202520] font-semibold truncate max-w-xs">
            {property.name}
          </span>
          </nav>
        </div>

        {/* Title Row with Badges, Locality & Action CTAs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-[#E5E7EB]">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white border border-[#C8DEC9] px-2.5 py-1 text-xs font-extrabold text-[#164E3B] shadow-2xs">
                <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
                Level 4 Verified Owner
              </span>
              <span className="inline-flex items-center rounded-md bg-[#103C2E] px-2.5 py-1 text-xs font-bold text-white shadow-2xs">
                {GENDER_LABELS[property.genderPreference]}
              </span>
              <span className="inline-flex items-center rounded-md bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-1 text-xs font-bold text-[#164E3B]">
                {PROPERTY_TYPE_LABELS[property.type]}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-1 text-xs font-extrabold text-[#164E3B]">
                ✓ 100% Zero Brokerage
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#202520] tracking-tight leading-tight">
              {property.name}
            </h1>

            <div className="flex items-center gap-2 text-xs text-[#6B7280] flex-wrap">
              <div className="flex items-center gap-1 font-medium">
                <MapPin className="h-3.5 w-3.5 text-[#164E3B] shrink-0" />
                <span>{property.locality}, {property.city}</span>
              </div>
              <span className="text-slate-300">•</span>
              <div className="flex items-center gap-1 font-bold text-[#202520] tabular-nums font-mono">
                <Star className="h-3.5 w-3.5 fill-[#F4A261] text-[#F4A261]" />
                <span>{property.averageRating?.toFixed(1) || "4.5"}</span>
                <span className="text-[#6B7280] font-normal font-sans">
                  ({property.reviewCount || 24} resident reviews)
                </span>
              </div>
            </div>
          </div>

          {/* Right Action Buttons: Share & Save */}
          <div className="flex items-center gap-2.5 relative">
            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              className="text-xs font-bold border-[#E5E7EB] bg-white hover:bg-[#F7F6F1] text-[#202520] shadow-2xs active:scale-[0.98] transition-all duration-200"
            >
              <Share2 className="mr-1.5 h-3.5 w-3.5 text-[#6B7280]" />
              Share
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={toggleWishlist}
              className={`text-xs font-bold border-[#E5E7EB] bg-white hover:bg-[#F7F6F1] shadow-2xs active:scale-[0.98] transition-all duration-200 ${
                isSaved ? "text-[#164E3B] border-[#C8DEC9] bg-[#E7F0E8]" : "text-[#202520]"
              }`}
            >
              <Heart
                className={`mr-1.5 h-3.5 w-3.5 transition-colors ${
                  isSaved ? "fill-[#F4A261] text-[#F4A261]" : "text-[#6B7280]"
                }`}
              />
              {isSaved ? "Saved" : "Save"}
            </Button>
          </div>
        </div>

        {/* 5-Photo Bento Gallery (Airbnb Standard) */}
        <div className="relative rounded-2xl overflow-hidden border border-[#E5E7EB] bg-slate-900 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 aspect-[16/10] sm:aspect-[2/1] max-h-[500px]">
            {/* Primary Big Photo on Left (2 columns) */}
            <div
              onClick={() => {
                setLightboxIndex(0);
                setLightboxOpen(true);
              }}
              className="md:col-span-2 relative h-full w-full overflow-hidden cursor-pointer group"
            >
              <Image
                src={CURATED_GALLERY[0].url}
                alt={CURATED_GALLERY[0].title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
              <div className="absolute bottom-3 left-3 flex items-center gap-2 z-10">
                <span className="bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-xs font-bold tabular-nums font-mono shadow-sm">
                  1 / 8
                </span>
                <span className="bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md text-white text-[11px] font-semibold hidden sm:inline-block">
                  Colony PG House &amp; Entrance
                </span>
              </div>
            </div>

            {/* 2x2 Grid of 4 Secondary Photos on Right (2 columns) */}
            <div className="hidden md:grid md:col-span-2 grid-cols-2 gap-2 h-full">
              {CURATED_GALLERY.slice(1, 5).map((photo, index) => (
                <div
                  key={photo.id}
                  onClick={() => {
                    setLightboxIndex(index + 1);
                    setLightboxOpen(true);
                  }}
                  className="relative h-full w-full overflow-hidden cursor-pointer group"
                >
                  <Image
                    src={photo.url}
                    alt={photo.title}
                    fill
                    sizes="25vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
                </div>
              ))}
            </div>
          </div>

          {/* "View All 12 Photos" Button anchored bottom-right */}
          <button
            type="button"
            onClick={() => {
              setLightboxIndex(0);
              setLightboxOpen(true);
            }}
            className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-2 rounded-xl bg-white/95 backdrop-blur-md border border-[#E5E7EB] px-3.5 py-2 text-xs font-extrabold text-[#202520] shadow-md hover:bg-white hover:scale-105 active:scale-95 transition-all"
          >
            <Layers className="h-4 w-4 text-[#164E3B]" />
            <span>View All 12 Photos</span>
          </button>
        </div>

        {/* 2-Column Airbnb Layout: 65% Main Content Left, 35% Sticky Calculator Sidebar Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
          {/* Main Content Column (65% width) */}
          <div className="lg:col-span-8 space-y-8">
            {/* Quick Property Overview Card (Reference Screenshot Inspired) */}
            <div id="about" className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-5 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-2xl font-extrabold text-[#202520] tracking-tight">
                      {property.name}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 text-xs font-extrabold text-[#164E3B]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#164E3B]" />
                      Verified Stay
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#6B7280] flex-wrap">
                    <div className="flex items-center gap-1 font-medium">
                      <MapPin className="h-3.5 w-3.5 text-[#164E3B] shrink-0" />
                      <span>{property.locality}, {property.city} • {property.landmarkDistance || "2.1 km from center"}</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-1 font-bold text-[#202520] tabular-nums font-mono">
                      <Star className="h-3.5 w-3.5 fill-[#F4A261] text-[#F4A261]" />
                      <span>{property.averageRating?.toFixed(1) || "4.5"}</span>
                      <span className="text-[#6B7280] font-normal font-sans">
                        ({property.reviewCount || 124} reviews)
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-black text-[#202520] tabular-nums font-mono">
                        {formatINR(selectedTier.rent)}
                      </span>
                      <span className="text-xs text-[#6B7280] font-medium">/ month</span>
                    </div>
                    <p className="text-xs text-[#6B7280] tabular-nums font-medium">
                      {formatINR(selectedTier.deposit)} deposit • {selectedTier.sharingType}
                    </p>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                  <Button
                    onClick={() => {
                      setContactModalMode("unlock");
                      setContactModalOpen(true);
                    }}
                    className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs active:scale-[0.98] transition-all duration-200"
                  >
                    Contact Owner
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setScheduleVisitOpen(true)}
                    className="border-[#E5E7EB] bg-white hover:bg-[#F7F6F1] text-[#202520] font-bold text-xs px-4 py-2.5 rounded-xl shadow-2xs active:scale-[0.98] transition-all duration-200"
                  >
                    <Calendar className="mr-1.5 h-4 w-4 text-[#164E3B]" />
                    Schedule Visit
                  </Button>
                </div>
              </div>

              {/* 5 Circular/Rounded Amenity Highlights */}
              <div className="pt-2 border-t border-[#E5E7EB]/80 grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                {[
                  { label: "Wi-Fi", icon: Wifi, value: "High Speed" },
                  { label: "AC", icon: AirVent, value: "Available" },
                  { label: "Meals", icon: Utensils, value: property.hasFood ? "Included" : "Optional" },
                  { label: "Laundry", icon: Sparkles, value: "Daily Wash" },
                  { label: "Parking", icon: Car, value: "2-Wheeler" },
                ].map((amenity) => {
                  const Icon = amenity.icon;
                  return (
                    <div
                      key={amenity.label}
                      className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] flex flex-col items-center justify-center gap-1.5 hover:bg-[#E7F0E8] transition-colors"
                    >
                      <div className="h-8 w-8 rounded-full bg-white border border-[#E5E7EB] flex items-center justify-center text-[#164E3B] shadow-2xs">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-bold text-[#202520]">{amenity.label}</span>
                      <span className="text-[10px] text-[#6B7280]">{amenity.value}</span>
                    </div>
                  );
                })}
              </div>

              {/* In-Page Navigation Tabs */}
              <div className="pt-2 border-t border-[#E5E7EB]/80">
                <div className="flex items-center gap-5 sm:gap-6 border-b border-[#E5E7EB] text-xs font-bold overflow-x-auto scrollbar-hide">
                  {[
                    { id: "about", label: "About" },
                    { id: "specs", label: "Specifications" },
                    { id: "rules", label: "House Rules" },
                    { id: "amenities", label: "Amenities" },
                    { id: "location", label: "Location" },
                    { id: "reviews", label: "Reviews" },
                  ].map((tab, idx) => (
                    <a
                      key={tab.id}
                      href={`#${tab.id}`}
                      className={`pb-2.5 relative transition-colors ${
                        idx === 0
                          ? "text-[#164E3B] font-extrabold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#164E3B]"
                          : "text-[#6B7280] hover:text-[#202520]"
                      }`}
                    >
                      {tab.label}
                    </a>
                  ))}
                </div>

                <div className="pt-4 space-y-2">
                  <h3 className="text-sm font-bold text-[#202520]">About this property</h3>
                  <p className="text-xs text-[#475569] leading-relaxed max-w-3xl">
                    {property.description || "A comfortable and secure PG with modern amenities, perfect for students and working professionals. Located within easy walking distance of major transit hubs, colleges, and IT corridors."}
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Interactive Room Occupancy Selector */}
            <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-[#202520] tracking-[-0.02em]">
                    Select Room Sharing &amp; Occupancy
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Choose your preferred room format to update live pricing, deposits, and availability.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-1 rounded-md self-start sm:self-auto">
                  Instant Move-in Available
                </span>
              </div>

              {/* Segmented Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {occupancyTiers.map((tier) => {
                  const isSelected = selectedTier.id === tier.id;
                  return (
                    <div
                      key={tier.id}
                      onClick={() => setSelectedTier(tier)}
                      className={`relative rounded-xl p-4 cursor-pointer transition-all duration-200 flex flex-col justify-between space-y-3 ${
                        isSelected
                          ? "border-2 border-[#164E3B] bg-[#E7F0E8]/50 shadow-xs"
                          : "border border-[#E5E7EB] bg-white hover:border-slate-300"
                      }`}
                    >
                      {/* Top tier title & radio dot */}
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">
                            {tier.sharingType}
                          </span>
                          <div
                            className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                              isSelected
                                ? "border-[#164E3B] bg-[#164E3B]"
                                : "border-slate-300"
                            }`}
                          >
                            {isSelected && (
                              <div className="h-1.5 w-1.5 rounded-full bg-white" />
                            )}
                          </div>
                        </div>

                        <h3 className="font-extrabold text-sm text-[#202520] mt-1">
                          {tier.name}
                        </h3>

                        {/* Availability Pill */}
                        <div className="mt-2">
                          {tier.isUrgent ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
                              Only {tier.availableBeds} {tier.availableBeds === 1 ? "bed" : "beds"} left!
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-md">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#164E3B]" />
                              {tier.availableBeds} beds vacant
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Pricing per tier */}
                      <div className="pt-2 border-t border-[#E5E7EB]/70">
                        <div className="flex items-baseline gap-1">
                          <span className="text-base font-black text-[#202520] tabular-nums font-mono">
                            {formatINR(tier.rent)}
                          </span>
                          <span className="text-xs text-[#6B7280]">/mo</span>
                        </div>
                        <p className="text-[10px] text-[#6B7280] mt-0.5 tabular-nums">
                          Deposit: <span className="font-mono font-semibold text-[#202520]">{formatINR(tier.deposit)}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ── Enhanced Room & Property Specifications Section ── */}
            <section id="specs" className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-6 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-[#E7F0E8] text-[#164E3B] flex items-center justify-center shadow-2xs">
                      <Ruler className="h-4 w-4" />
                    </div>
                    <h2 className="text-lg font-extrabold text-[#202520] tracking-[-0.02em]">
                      Verified Property &amp; Room Specifications
                    </h2>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-1">
                    Accurate carpet area, electrical sub-metering, bathroom setup, and inventory verified by StayConnect inspection.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-1 rounded-md self-start sm:self-auto flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#164E3B]" />
                  <span>100% On-Ground Audited</span>
                </span>
              </div>

              {/* Quick Specification Highlights Ribbon */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] block">Carpet Area</span>
                  <span className="text-sm font-extrabold text-[#164E3B] font-mono">{propertySpecs.carpetAreaSqFt} sq.ft</span>
                  <span className="text-[10px] text-[#6B7280] block">{propertySpecs.floorNumber}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] block">Bathroom</span>
                  <span className="text-xs font-extrabold text-[#202520] block">{propertySpecs.bathroomType}</span>
                  <span className="text-[10px] text-emerald-700 font-bold block">✓ Geyser Fitted</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] block">Cooling</span>
                  <span className="text-xs font-extrabold text-[#202520] block">{propertySpecs.coolingType}</span>
                  <span className="text-[10px] text-[#6B7280] block">{property.hasAC ? "AC Room" : "Airy & Cross-vent"}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] block">Power Backup</span>
                  <span className="text-xs font-extrabold text-[#164E3B] block">100% Inverter</span>
                  <span className="text-[10px] text-[#6B7280] block">Fans, Lights &amp; Wi-Fi</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] block">Wi-Fi Speed</span>
                  <span className="text-sm font-extrabold text-[#164E3B] font-mono">150 Mbps</span>
                  <span className="text-[10px] text-[#6B7280] block">Dual Band Fiber</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] block">Drinking Water</span>
                  <span className="text-xs font-extrabold text-[#202520] block">Commercial RO</span>
                  <span className="text-[10px] text-emerald-700 font-bold block">TDS &lt; 90 ppm</span>
                </div>
              </div>

              {/* 4 Categorized Detailed Specification Grids */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Room Architecture & Dimensions */}
                <div className="p-4 rounded-2xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#E5E7EB]">
                    <Building className="h-4 w-4 text-[#164E3B]" />
                    <h3 className="text-xs font-extrabold text-[#202520] uppercase tracking-wider">
                      Room Architecture &amp; Spatial Specs
                    </h3>
                  </div>
                  <dl className="divide-y divide-[#E5E7EB]/60 text-xs">
                    <div className="py-2 flex items-center justify-between">
                      <dt className="text-[#6B7280]">Room Carpet Area</dt>
                      <dd className="font-mono font-bold text-[#202520]">{propertySpecs.carpetAreaSqFt} sq.ft (usable area)</dd>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <dt className="text-[#6B7280]">Floor Placement</dt>
                      <dd className="font-semibold text-[#202520]">{propertySpecs.floorNumber} (Building has {propertySpecs.totalFloors} floors)</dd>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <dt className="text-[#6B7280]">Natural Light &amp; Facing</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.facingDirection}</dd>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <dt className="text-[#6B7280]">Balcony &amp; Ventilation</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.balconyType}</dd>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <dt className="text-[#6B7280]">Flooring &amp; Ceiling</dt>
                      <dd className="font-semibold text-[#202520]">Vitrified Anti-Skid Tiles • 10 ft Ceiling</dd>
                    </div>
                  </dl>
                </div>

                {/* 2. Room Furnishing & Storage Inventory */}
                <div className="p-4 rounded-2xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#E5E7EB]">
                    <BedDouble className="h-4 w-4 text-[#164E3B]" />
                    <h3 className="text-xs font-extrabold text-[#202520] uppercase tracking-wider">
                      Furnishing &amp; Furniture Inventory
                    </h3>
                  </div>
                  <ul className="space-y-2 text-xs">
                    {propertySpecs.furnishingList.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-[#202520]">
                        <Check className="h-3.5 w-3.5 text-[#164E3B] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 3. Power, Cooling & Utilities */}
                <div className="p-4 rounded-2xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#E5E7EB]">
                    <Zap className="h-4 w-4 text-[#164E3B]" />
                    <h3 className="text-xs font-extrabold text-[#202520] uppercase tracking-wider">
                      Power, Cooling &amp; Water Utilities
                    </h3>
                  </div>
                  <dl className="divide-y divide-[#E5E7EB]/60 text-xs">
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Inverter Power Backup</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.powerBackup}</dd>
                    </div>
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Sub-Meter &amp; Tariff</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.electricityBilling}</dd>
                    </div>
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Water Supply &amp; Storage</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.waterSupply}</dd>
                    </div>
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Drinking Water Purifier</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.drinkingWater}</dd>
                    </div>
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Hot Water / Geyser</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.geyserCapacity}</dd>
                    </div>
                  </dl>
                </div>

                {/* 4. Hygiene, Laundry & Safety Infrastructure */}
                <div className="p-4 rounded-2xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#E5E7EB]">
                    <ShieldCheck className="h-4 w-4 text-[#164E3B]" />
                    <h3 className="text-xs font-extrabold text-[#202520] uppercase tracking-wider">
                      Housekeeping, Laundry &amp; Security
                    </h3>
                  </div>
                  <dl className="divide-y divide-[#E5E7EB]/60 text-xs">
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Housekeeping Schedule</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.housekeepingFrequency}</dd>
                    </div>
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Washing Machine / Laundry</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.laundryFacility}</dd>
                    </div>
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Building Access Control</dt>
                      <dd className="font-semibold text-[#202520] text-right">{propertySpecs.securityType}</dd>
                    </div>
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Cooking &amp; Kitchen Policy</dt>
                      <dd className="font-semibold text-[#202520] text-right">
                        {propertySpecs.cookingAllowed ? "Shared kitchen with gas/induction available" : "Self-cooking prohibited inside rooms (Fresh mess dining included)"}
                      </dd>
                    </div>
                    <div className="py-2 flex items-start justify-between gap-2">
                      <dt className="text-[#6B7280]">Refrigerator Access</dt>
                      <dd className="font-semibold text-[#202520]">Common double-door fridge in dining lounge</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </section>

            {/* 2. Structured 4-Tier StayConnect Verification Audit Card */}
            <section className="bg-white rounded-2xl border-2 border-[#164E3B]/70 p-6 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5E7EB]">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#164E3B] text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <BadgeCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#202520] tracking-[-0.02em] flex items-center gap-2">
                      <span>StayConnect 4-Level Verification Audit</span>
                    </h2>
                    <p className="text-xs text-[#164E3B] font-bold">
                      ✓ 100% Inspected &amp; Approved • Audit ID #BLR-2026-8941
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-1 rounded-md self-start sm:self-auto">
                  Inspected Nov 02, 2026
                </span>
              </div>

              {/* 4 Inspection Layers Grid */}
              <div className="space-y-3.5">
                {/* Level 1: KYC */}
                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] flex items-start gap-3">
                  <div className="h-7 w-7 rounded-lg bg-emerald-100 text-[#164E3B] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-[#202520] uppercase tracking-wider">
                        Level 1: Owner KYC &amp; Identity Verification
                      </h3>
                      <span className="text-[10px] font-bold text-[#164E3B] bg-emerald-100/80 px-2 py-0.5 rounded">
                        PASSED
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      Aadhaar biometric and PAN identification checked for property owner Rajesh Sharma.
                      Verified title registry matches government municipal land records.
                    </p>
                    <span className="text-[10px] text-[#6B7280] font-mono block pt-0.5">
                      Verified on Oct 24, 2026 via Digital Gov KYC API
                    </span>
                  </div>
                </div>

                {/* Level 2: Title & Utility Proof */}
                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] flex items-start gap-3">
                  <div className="h-7 w-7 rounded-lg bg-emerald-100 text-[#164E3B] flex items-center justify-center shrink-0 mt-0.5">
                    <FileCheck className="h-4 w-4" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-[#202520] uppercase tracking-wider">
                        Level 2: Title &amp; Utility Bill Audit
                      </h3>
                      <span className="text-[10px] font-bold text-[#164E3B] bg-emerald-100/80 px-2 py-0.5 rounded">
                        AUDITED
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      Recent BESCOM electricity bill (Account #44920188) matched to physical address.
                      No unpaid commercial tax dues, building liens, or illegal sublease notices.
                    </p>
                    <span className="text-[10px] text-[#6B7280] font-mono block pt-0.5">
                      Audited on Oct 25, 2026 by StayConnect Legal Desk
                    </span>
                  </div>
                </div>

                {/* Level 3: Cost Transparency Pledge */}
                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] flex items-start gap-3">
                  <div className="h-7 w-7 rounded-lg bg-emerald-100 text-[#164E3B] flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-[#202520] uppercase tracking-wider">
                        Level 3: Cost Transparency Pledge
                      </h3>
                      <span className="text-[10px] font-bold text-[#164E3B] bg-emerald-100/80 px-2 py-0.5 rounded">
                        BOND SIGNED
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      Landlord legally bound to zero surprise maintenance or painting deductions.
                      Domestic meter electricity rates only, and 100% refundable security deposit via escrow.
                    </p>
                    <span className="text-[10px] text-[#6B7280] font-mono block pt-0.5">
                      Binding Contract #SC-7702 executed Oct 26, 2026
                    </span>
                  </div>
                </div>

                {/* Level 4: Physical Ground Audit */}
                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] flex items-start gap-3">
                  <div className="h-7 w-7 rounded-lg bg-emerald-100 text-[#164E3B] flex items-center justify-center shrink-0 mt-0.5">
                    <Building className="h-4 w-4" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-[#202520] uppercase tracking-wider">
                        Level 4: Physical Ground Audit &amp; Speed Test
                      </h3>
                      <span className="text-[10px] font-bold text-[#164E3B] bg-emerald-100/80 px-2 py-0.5 rounded">
                        PASSED IN PERSON
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      StayConnect field auditor verified Wi-Fi speed (85 Mbps download), RO water TDS (110 ppm),
                      fire safety equipment, biometric entry gates, and clean kitchen hygiene.
                    </p>
                    <span className="text-[10px] text-[#6B7280] font-mono block pt-0.5">
                      Inspected on Nov 02, 2026 by Field Officer S. Verma (#BLR-409)
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. Structured House Rules & Gate Timings Grid */}
            <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#202520] tracking-[-0.02em]">
                  House Rules &amp; Tenancy Terms
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Clear guidelines so your stay is secure, quiet, and transparent from day one.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#202520]">
                    <Clock className="h-4 w-4 text-[#164E3B]" />
                    <span>Gate Curfew Timings</span>
                  </div>
                  <p className="text-[#475569]">
                    Gate closes at <strong>11:00 PM</strong>. Late entry permitted with 1-tap app registration.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#202520]">
                    <User className="h-4 w-4 text-[#164E3B]" />
                    <span>Visitor Policy</span>
                  </div>
                  <p className="text-[#475569]">
                    Friends and family welcome in common lounge from <strong>9:00 AM – 8:30 PM</strong>.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#202520]">
                    <Calendar className="h-4 w-4 text-[#164E3B]" />
                    <span>Notice Period</span>
                  </div>
                  <p className="text-[#475569]">
                    <strong>30 Days</strong> written notice before vacating for 100% full deposit refund.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#202520]">
                    <ShieldCheck className="h-4 w-4 text-[#164E3B]" />
                    <span>Lock-in Period</span>
                  </div>
                  <p className="text-[#475569]">
                    <strong>1 Month minimal stay</strong>. Zero predatory 6-month or 1-year lock-in clauses.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#202520]">
                    <X className="h-4 w-4 text-rose-500" />
                    <span>Smoking &amp; Alcohol</span>
                  </div>
                  <p className="text-[#475569]">
                    Prohibited inside bedrooms. Open rooftop terrace smoking zone provided.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#202520]">
                    <Sparkles className="h-4 w-4 text-[#164E3B]" />
                    <span>Quiet Hours</span>
                  </div>
                  <p className="text-[#475569]">
                    <strong>10:30 PM – 7:00 AM</strong> for peaceful study &amp; sleep. Silent study lounge open 24/7.
                  </p>
                </div>
              </div>
            </section>

            {/* 4. Tabbed Weekly Mess Menu Preview (if property has food) */}
            {property.hasFood && (
              <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-[#E7F0E8] text-[#164E3B] flex items-center justify-center">
                        <Utensils className="h-4 w-4" />
                      </div>
                      <h2 className="text-lg font-extrabold text-[#202520] tracking-[-0.02em]">
                        Weekly Mess Menu Preview
                      </h2>
                    </div>
                    <p className="text-xs text-[#6B7280] mt-1">
                      Fresh home-style cooking prepared in an FSSAI-compliant inspected kitchen.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-1 rounded-md self-start sm:self-auto">
                    Meals Included in Rent
                  </span>
                </div>

                {/* Meal Selector Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {[
                    { id: "breakfast", label: "Breakfast (7:30-10 AM)" },
                    { id: "lunch", label: "Lunch / Tiffin (12:30-2:30 PM)" },
                    { id: "snacks", label: "Evening Snacks (5-6:30 PM)" },
                    { id: "dinner", label: "Dinner (7:45-10:15 PM)" },
                    { id: "sunday", label: "Sunday Feast Special" },
                  ].map((meal) => (
                    <button
                      key={meal.id}
                      type="button"
                      onClick={() => setActiveMenuMeal(meal.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        activeMenuMeal === meal.id
                          ? "bg-white text-[#202520] shadow-xs"
                          : "text-[#6B7280] hover:text-[#202520]"
                      }`}
                    >
                      {meal.label}
                    </button>
                  ))}
                </div>

                {/* Menu Card Content */}
                <div className="p-4 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-2.5">
                  {activeMenuMeal === "breakfast" && (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-600" />
                        <span className="font-bold text-[#202520]">Rotating Menu:</span>
                        <span className="text-[#475569]">
                          Crispy Masala Dosa with Sambar &amp; Coconut Chutney, Poha with Sev &amp; Peanuts, Stuffed Aloo Paratha with Curd, Idli-Vada
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[#6B7280]">
                        <span>Beverages:</span>
                        <span className="font-medium text-[#202520]">Filter Coffee, Masala Tea, Warm Milk, Boiled Eggs (optional)</span>
                      </div>
                    </div>
                  )}

                  {activeMenuMeal === "lunch" && (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-600" />
                        <span className="font-bold text-[#202520]">Packed Box / Dining Hall:</span>
                        <span className="text-[#475569]">
                          Dal Tadka, Hot Phulkas (Unlimited), Jeera Rice, Seasonal Aloo Gobi / Bhindi Masala, Roasted Papad, Fresh Curd &amp; Salad
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B7280] italic">
                        *Packed lunch boxes available by 8:30 AM for college students and office commuters.
                      </p>
                    </div>
                  )}

                  {activeMenuMeal === "snacks" && (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-600" />
                        <span className="font-bold text-[#202520]">Evening Refreshments:</span>
                        <span className="text-[#475569]">
                          Hot Veg Cutlets / Samosa / Onion Pakodas with Mint Chutney, Biscuits, and Adrak Masala Chai
                        </span>
                      </div>
                    </div>
                  )}

                  {activeMenuMeal === "dinner" && (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-600" />
                        <span className="font-bold text-[#202520]">Wholesome Night Meal:</span>
                        <span className="text-[#475569]">
                          Paneer Butter Masala (Veg), Rajma Masala, Warm Tawa Rotis, Steamed Basmati Rice, Rasam, and Warm Gulab Jamun
                        </span>
                      </div>
                    </div>
                  )}

                  {activeMenuMeal === "sunday" && (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-rose-600" />
                        <span className="font-bold text-[#202520]">Non-Veg &amp; Veg Weekend Feast:</span>
                        <span className="text-[#475569]">
                          Hyderabadi Chicken Biryani (or Dum Paneer Biryani for vegetarians), Mirchi Ka Salan, Boondi Raita, and Vanilla Ice Cream
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 5. Hyperlocal Commute & Student Campus Explorer */}
            <section id="location" className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-6 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-[#E7F0E8] text-[#164E3B] flex items-center justify-center">
                      <Navigation className="h-4 w-4" />
                    </div>
                    <h2 className="text-lg font-extrabold text-[#202520] tracking-[-0.02em]">
                      Hyperlocal Commute &amp; Campus Proximity
                    </h2>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-1">
                    Calculate walking, auto, and bus commute times from {property.locality}, {property.city} to your college.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                  {colonyWeather && (
                    <div
                      title={colonyWeather.walkabilityScore}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E5E7EB] text-[#202520] text-xs font-bold shadow-2xs"
                    >
                      <span>{colonyWeather.icon}</span>
                      <span>{colonyWeather.temperature}°C</span>
                      <span className="text-[#6B7280] font-normal">• {colonyWeather.condition}</span>
                    </div>
                  )}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] text-[#164E3B] text-xs font-bold">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{property.locality}, {property.city}</span>
                  </div>
                </div>
              </div>

              {/* Student Commute Simulator */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">
                      Select Destination Campus / Hub
                    </span>
                    <h3 className="text-sm font-extrabold text-[#202520]">
                      Where is your daily study or workplace?
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#E5E7EB] shadow-2xs">
                    {[
                      { id: "walk", label: "Walk", icon: "🚶" },
                      { id: "bike", label: "Scooty", icon: "🛵" },
                      { id: "auto", label: "Auto", icon: "🛺" },
                      { id: "bus", label: "Bus", icon: "🚌" },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setActiveCommuteMode(mode.id as any)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                          activeCommuteMode === mode.id
                            ? "bg-[#164E3B] text-white shadow-2xs"
                            : "text-[#6B7280] hover:text-[#202520] hover:bg-slate-50"
                        }`}
                      >
                        <span>{mode.icon}</span>
                        <span>{mode.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Popular Campuses & Transit Landmarks for this city */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {cityLandmarks.map((landmark, idx) => {
                    const isSelected = selectedLandmarkIndex === idx;
                    const travelData = getCommuteEstimate(landmark.distKm, activeCommuteMode);
                    return (
                      <div
                        key={landmark.name}
                        onClick={() => setSelectedLandmarkIndex(idx)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all duration-150 ${
                          isSelected
                            ? "bg-white border-[#164E3B] shadow-sm ring-1 ring-[#164E3B]"
                            : "bg-white/80 border-[#E5E7EB] hover:bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#164E3B] block truncate">
                              {landmark.category}
                            </span>
                            <h4 className="font-bold text-xs text-[#202520] truncate">
                              {landmark.name}
                            </h4>
                            <p className="text-[11px] text-[#6B7280] truncate mt-0.5">
                              {landmark.subtitle}
                            </p>
                          </div>
                          <span className="text-[11px] font-bold text-[#202520] bg-[#F7F6F1] px-2 py-0.5 rounded font-mono shrink-0">
                            {landmark.distKm} km
                          </span>
                        </div>

                        {/* Commute summary pill */}
                        <div className="mt-2.5 pt-2 border-t border-[#E5E7EB]/60 flex items-center justify-between text-[11px]">
                          <span className="font-extrabold text-[#164E3B] flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{travelData.timeMins} mins</span>
                          </span>
                          <span className="text-[#6B7280] font-medium">
                            Est. {travelData.estCost}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Route Live Directions CTA */}
                {selectedLandmark && (
                  <div className="p-3.5 bg-white rounded-xl border border-[#C8DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-emerald-50 text-[#164E3B] flex items-center justify-center shrink-0">
                        <GraduationCap className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#202520] flex items-center gap-1.5">
                          <span>Route to {selectedLandmark.name}:</span>
                          <span className="text-[#164E3B] font-mono">{selectedLandmark.distKm} km away</span>
                        </div>
                        <p className="text-[11px] text-[#6B7280]">
                          Via main colony road • {getCommuteEstimate(selectedLandmark.distKm, activeCommuteMode).timeMins} mins by {activeCommuteMode} ({getCommuteEstimate(selectedLandmark.distKm, activeCommuteMode).estCost})
                        </p>
                      </div>
                    </div>

                    <a
                      href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
                        `${property.name}, ${property.locality}, ${property.city}`
                      )}&destination=${encodeURIComponent(
                        `${selectedLandmark.name}, ${property.city}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold shadow-xs active:scale-[0.98] transition-all shrink-0"
                    >
                      <span>Open Live GPS Directions</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                {/* Live Interactive Google Map with Roadmap & Satellite View */}
                <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-white shadow-xs">
                  <div className="bg-[#FAF9F6] px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-md bg-[#164E3B] text-white flex items-center justify-center shadow-2xs">
                        <MapPin className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#202520]">Interactive Google Map &amp; Satellite View</h4>
                        <p className="text-[10px] text-[#6B7280]">Real Google Maps coordinates &amp; surroundings</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded-md border border-[#C8DEC9]">
                      {property.locality}, {property.city}
                    </span>
                  </div>
                  <GoogleMapEmbed
                    locationName={property.name}
                    locality={property.locality}
                    city={property.city}
                    latitude={property.latitude}
                    longitude={property.longitude}
                    height={360}
                    showControls={true}
                    pinTitle={property.name}
                  />
                </div>
              </div>

              {/* Student Livability & Neighborhood Safety Audit */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#202520]">
                    Colony Livability &amp; Student Essentials
                  </h3>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                    Verified Safe Zone (Score: 4.8 / 5.0)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                    <div className="flex items-center gap-2 font-bold text-[#202520]">
                      <span className="text-emerald-700">💡</span>
                      <span>Street Lighting &amp; Safety</span>
                    </div>
                    <p className="text-[#6B7280]">
                      High night illumination with functional LED street lamps &amp; active residential CCTV.
                    </p>
                    <span className="text-[10px] font-bold text-[#164E3B] block">4.9 / 5.0 Night Safety</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                    <div className="flex items-center gap-2 font-bold text-[#202520]">
                      <span className="text-emerald-700">💊</span>
                      <span>24/7 Medical &amp; Chemist</span>
                    </div>
                    <p className="text-[#6B7280]">
                      Apollo Pharmacy &amp; local medical store located within easy walking distance.
                    </p>
                    <span className="text-[10px] font-bold text-[#164E3B] block">180m • 2 mins walk</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                    <div className="flex items-center gap-2 font-bold text-[#202520]">
                      <span className="text-emerald-700">🍛</span>
                      <span>Budget Student Mess</span>
                    </div>
                    <p className="text-[#6B7280]">
                      Multiple hygienic vegetarian &amp; non-veg tiffin centers starting ₹60 per thali.
                    </p>
                    <span className="text-[10px] font-bold text-[#164E3B] block">120m • 1 min walk</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                    <div className="flex items-center gap-2 font-bold text-[#202520]">
                      <span className="text-emerald-700">🛺</span>
                      <span>Shared Auto / E-Rickshaw</span>
                    </div>
                    <p className="text-[#6B7280]">
                      Frequent shared e-rickshaws available every 2-3 mins to nearest metro / bus stop.
                    </p>
                    <span className="text-[10px] font-bold text-[#164E3B] block">250m • ₹10-15 fixed fare</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                    <div className="flex items-center gap-2 font-bold text-[#202520]">
                      <span className="text-emerald-700">🏧</span>
                      <span>ATM &amp; Banking</span>
                    </div>
                    <p className="text-[#6B7280]">
                      24/7 SBI &amp; HDFC ATMs with Cash Deposit Machines (CDM) on colony main road.
                    </p>
                    <span className="text-[10px] font-bold text-[#164E3B] block">300m • 4 mins walk</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                    <div className="flex items-center gap-2 font-bold text-[#202520]">
                      <span className="text-emerald-700">📶</span>
                      <span>Fiber High-Speed ISP</span>
                    </div>
                    <p className="text-[#6B7280]">
                      Dual fiber optic broadband (JioFiber &amp; Airtel Xstream) wired up to building.
                    </p>
                    <span className="text-[10px] font-bold text-[#164E3B] block">Up to 300 Mbps speed</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Commute Time Calculator & Campus/Office Geo-Intelligence */}
            <section id="commute-calculator" className="scroll-mt-24">
              <CommuteCalculatorWidget
                propertyCity={property.city}
                propertyLocality={property.locality}
              />
            </section>

            {/* 6. Facilities & Verified Amenities */}
            <section id="amenities" className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-4 scroll-mt-24">
              <h2 className="text-lg font-extrabold text-[#202520] tracking-[-0.02em]">
                All Verified Amenities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                {property.amenities.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-[#202520] font-semibold p-2.5 bg-[#F7F6F1] border border-[#E5E7EB] rounded-xl"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
                <div className="flex items-center gap-2 text-[#202520] font-semibold p-2.5 bg-[#F7F6F1] border border-[#E5E7EB] rounded-xl">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Geyser / Hot Water</span>
                </div>
                <div className="flex items-center gap-2 text-[#202520] font-semibold p-2.5 bg-[#F7F6F1] border border-[#E5E7EB] rounded-xl">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>24/7 RO Purified Water</span>
                </div>
                <div className="flex items-center gap-2 text-[#202520] font-semibold p-2.5 bg-[#F7F6F1] border border-[#E5E7EB] rounded-xl">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Biometric Entry Access</span>
                </div>
              </div>
            </section>

            {/* 7. Resident Reviews */}
            <section id="reviews" className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-4 scroll-mt-24">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-[#202520] tracking-[-0.02em]">
                    Verified Resident Reviews
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Authentic feedback from students and professionals who lived here.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-lg">
                  <Star className="h-4 w-4 fill-[#F4A261] text-[#F4A261]" />
                  <span className="font-extrabold text-sm text-[#202520] font-mono">
                    {property.averageRating?.toFixed(1) || "4.5"}
                  </span>
                  <span className="text-xs text-[#6B7280]">/ 5.0</span>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <ResidentReviewForm propertyId={property.id} propertyName={property.name} />

                <div className="p-4 rounded-xl bg-[#F7F6F1] text-xs space-y-2 border border-[#E5E7EB]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#202520]">Vikram K.</span>
                      <span className="text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded">
                        Verified Resident (6 months)
                      </span>
                    </div>
                    <span className="text-[#6B7280] text-[11px]">2 weeks ago</span>
                  </div>
                  <p className="text-[#475569] leading-relaxed">
                    &ldquo;Owner Rajesh Sharma is very responsive. The Wi-Fi speed is genuinely great for remote work (around 85 Mbps verified). Food is clean and significantly better than typical commercial PGs in Koramangala. Cleaning is done daily before 11 AM.&rdquo;
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: 35% Sticky Booking & True Cost Calculator Sidebar */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 self-start">
            {/* Dynamic True Cost Calculator synced with room selection */}
            <TrueCostCalculator
              baseRent={selectedTier.rent}
              electricityEstimate={600}
              foodOptionMonthly={property.hasFood ? 2200 : 0}
              maintenanceFee={0}
              securityDeposit={selectedTier.deposit}
              hasFood={property.hasFood}
              occupancyTiers={occupancyTiers}
              selectedTierId={selectedTier.id}
              onSelectTier={(tier) => setSelectedTier(tier as any)}
            />

            {/* Direct Owner Contact Card */}
            <div
              id="contact"
              className="p-5 rounded-2xl border border-[#E5E7EB] bg-white shadow-sm space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 rounded-full overflow-hidden border-2 border-[#164E3B] shadow-2xs shrink-0">
                  <Image
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                    alt="Rajesh Sharma"
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#202520]">Rajesh Sharma</h3>
                  <div className="flex items-center gap-1 text-[11px] text-[#164E3B] font-bold">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
                    <span>Verified Owner (Level 4 Audited)</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#E7F0E8]/80 border border-[#C8DEC9]/80 p-3 rounded-xl text-xs text-[#164E3B] flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#164E3B]" />
                <span>
                  <strong>100% Zero Brokerage:</strong> Connect directly with the owner. No middlemen, no commission fees.
                </span>
              </div>

              {/* 1. Primary Action: Reserve Bed with Token Advance */}
              <Button
                onClick={() => setTokenModalOpen(true)}
                className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white font-extrabold text-xs h-11 rounded-xl shadow-md cursor-pointer"
              >
                <Sparkles className="mr-2 h-4 w-4 text-amber-300" />
                <span>Reserve Bed • ₹999 Advance (Refundable)</span>
              </Button>

              {/* 2. Schedule Physical Visit */}
              <Button
                variant="outline"
                onClick={() => setScheduleVisitOpen(true)}
                className="w-full text-xs font-bold border-[#E5E7EB] bg-white hover:bg-slate-50 text-[#202520] active:scale-[0.98] transition-all duration-200 cursor-pointer h-10"
              >
                <Calendar className="mr-2 h-4 w-4 text-[#164E3B]" />
                Schedule Free Property Visit
              </Button>

              {/* 3. In-App Direct Chat with Owner */}
              <Button
                variant="outline"
                onClick={() => setInAppChatOpen(true)}
                className="w-full text-xs font-bold border-[#C8DEC9] bg-[#E7F0E8] hover:bg-[#d5ebd7] text-[#164E3B] cursor-pointer h-10"
              >
                <MessageSquare className="mr-2 h-4 w-4 text-[#164E3B]" />
                Chat Directly with Owner (Live)
              </Button>

              {/* 4. Contact Phone Modal */}
              <Button
                variant="ghost"
                onClick={() => {
                  setContactModalMode("unlock");
                  setContactModalOpen(true);
                }}
                className="w-full text-xs font-bold text-[#6B7280] hover:text-[#202520] h-9"
              >
                <Phone className="mr-1.5 h-3.5 w-3.5" />
                View Contact Number
              </Button>

              {/* 5. Tenancy Agreement Draft Link */}
              <button
                type="button"
                onClick={() => setAgreementModalOpen(true)}
                className="w-full text-center text-[11px] font-bold text-[#164E3B] hover:underline flex items-center justify-center gap-1 cursor-pointer pt-1"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Preview Standard Rental Agreement Draft</span>
              </button>

              {/* Quick Message Form */}
              {enquirySent ? (
                <div className="p-2.5 text-center text-xs text-[#164E3B] font-bold bg-[#E7F0E8] rounded-lg">
                  Message delivered directly to owner!
                </div>
              ) : (
                <div className="space-y-2 pt-2 border-t border-[#E5E7EB]">
                  <textarea
                    rows={2}
                    placeholder="Ask about move-in dates, food, or deposit..."
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5E7EB] focus:ring-1 focus:ring-[#164E3B] focus:outline-none"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEnquirySent(true);
                      triggerToast("Quick enquiry sent to owner!", "success");
                    }}
                    className="w-full text-xs font-bold border border-[#E5E7EB] text-[#202520] hover:bg-slate-50 active:scale-[0.98] transition-all duration-200"
                  >
                    <MessageSquare className="mr-1.5 h-3.5 w-3.5" />
                    Send Quick Enquiry
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar on Mobile */}
      <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] p-3 sm:hidden z-40 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-black text-[#202520] tabular-nums font-mono">
              {formatINR(selectedTier.rent)}
            </span>
            <span className="text-xs text-[#6B7280]">/mo</span>
          </div>
          <span className="text-[10px] text-[#164E3B] font-bold block">
            Zero Brokerage • {selectedTier.name}
          </span>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setContactModalMode("unlock");
            setContactModalOpen(true);
          }}
          className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs px-4 active:scale-[0.98] transition-all duration-200"
        >
          <Phone className="mr-1.5 h-3.5 w-3.5" />
          Contact Owner
        </Button>
      </div>

      {/* Direct Owner Connect & Visit Booking Modal */}
      <OwnerConnectModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        defaultMode={contactModalMode}
        propertyName={property.name}
        propertyLocality={property.locality}
        propertyCity={property.city}
      />

      {/* Full-Screen Photo Lightbox Modal with Room-by-Room Tabs */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between animate-in fade-in duration-200">
          {/* Top Header Bar */}
          <div className="p-4 sm:p-6 flex items-center justify-between gap-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="text-white text-xs font-bold">
                {property.name} &bull; Photo {lightboxIndex + 1} of {filteredLightboxPhotos.length}
              </span>
            </div>

            {/* Room-by-room filter tabs */}
            <div className="hidden sm:flex items-center gap-1.5 bg-white/10 p-1 rounded-xl">
              {[
                { id: "all", label: "All (12)" },
                { id: "bedroom", label: "Bedrooms (4)" },
                { id: "washroom", label: "Washrooms (2)" },
                { id: "common", label: "Common & Mess (3)" },
                { id: "exterior", label: "Building (3)" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setLightboxTab(tab.id);
                    setLightboxIndex(0);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    lightboxTab === tab.id
                      ? "bg-white text-[#202520]"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              aria-label="Close photo gallery"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Center Main Image with Next/Prev Controls */}
          <div className="relative flex-1 flex items-center justify-center p-4">
            <button
              type="button"
              onClick={() =>
                setLightboxIndex(
                  (prev) => (prev - 1 + filteredLightboxPhotos.length) % filteredLightboxPhotos.length
                )
              }
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-white/20 hover:bg-white text-white hover:text-slate-900 flex items-center justify-center shadow-lg transition-all"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <div className="relative h-[70vh] w-full max-w-4xl">
              <Image
                src={filteredLightboxPhotos[lightboxIndex]?.url || CURATED_GALLERY[0].url}
                alt={filteredLightboxPhotos[lightboxIndex]?.title || "Property photo"}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((prev) => (prev + 1) % filteredLightboxPhotos.length)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-white/20 hover:bg-white text-white hover:text-slate-900 flex items-center justify-center shadow-lg transition-all"
              aria-label="Next photo"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          {/* Bottom Caption & Thumbnail Strip */}
          <div className="p-4 sm:p-5 border-t border-white/10 bg-black/60 flex flex-col items-center gap-3">
            <p className="text-white text-xs font-medium text-center">
              {filteredLightboxPhotos[lightboxIndex]?.title}
            </p>

            <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
              {filteredLightboxPhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className={`relative h-12 w-16 rounded-md overflow-hidden shrink-0 border-2 transition-all ${
                    idx === lightboxIndex ? "border-[#164E3B] scale-105" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={photo.url} alt={photo.title} fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* High-Conversion 2-Step Schedule Visit & Tour Modal */}
      <ScheduleVisitModal
        property={property}
        isOpen={scheduleVisitOpen}
        onClose={() => setScheduleVisitOpen(false)}
      />

      {/* Bed Hold & Token Advance Payment Modal */}
      <TokenPaymentModal
        property={property}
        isOpen={tokenModalOpen}
        onClose={() => setTokenModalOpen(false)}
        roomType={selectedTier.name}
      />

      {/* Standard Tenancy Agreement & e-Sign Generator Modal */}
      <RentalAgreementModal
        property={property}
        isOpen={agreementModalOpen}
        onClose={() => setAgreementModalOpen(false)}
        monthlyRent={selectedTier.rent}
      />

      {/* In-App Direct Chat with Owner */}
      <InAppMessenger
        isOpen={inAppChatOpen}
        onClose={() => setInAppChatOpen(false)}
        propertyName={property.name}
        propertyCity={property.city}
        ownerName="Rajesh Sharma (Verified Owner)"
      />
    </div>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="container-app py-16 text-center text-xs text-[#6B7280]">
          Loading property details...
        </div>
      }
    >
      <PropertyDetailContent />
    </Suspense>
  );
}
