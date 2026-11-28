"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Users,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Clock,
  ArrowRight,
  TrendingDown,
  GraduationCap,
  Heart,
  MessageSquare,
  Zap,
  Sliders,
  Check,
  IndianRupee,
  Shield,
  Coffee,
  Moon,
  Sun,
  Utensils,
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";

type ActiveTab = "roommate" | "cost" | "commute";

const CAMPUSES = [
  { id: "manit", name: "MANIT Bhopal", city: "Bhopal", dist: "450m", walk: "6 mins", safety: "9.6/10", avgRent: 5800, foodMess: 12 },
  { id: "christ", name: "Christ Univ", city: "Bangalore", dist: "600m", walk: "8 mins", safety: "9.4/10", avgRent: 9500, foodMess: 18 },
  { id: "du", name: "DU North Campus", city: "Delhi", dist: "350m", walk: "5 mins", safety: "9.2/10", avgRent: 8200, foodMess: 24 },
  { id: "symbi", name: "Symbiosis", city: "Pune", dist: "800m", walk: "11 mins", safety: "9.5/10", avgRent: 8900, foodMess: 15 },
];

export function HeroMotionVisual() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<ActiveTab>("roommate");

  // Tab 1: Roommate Interactive Quiz States
  const [sleepHabit, setSleepHabit] = React.useState<"early" | "night">("early");
  const [dietHabit, setDietHabit] = React.useState<"veg" | "any">("veg");
  const [vibeHabit, setVibeHabit] = React.useState<"quiet" | "social">("quiet");
  const [isCopied, setIsCopied] = React.useState(false);

  // Compute dynamic match score based on habits
  const matchScore = React.useMemo(() => {
    let score = 84;
    if (sleepHabit === "early") score += 6;
    if (dietHabit === "veg") score += 5;
    if (vibeHabit === "quiet") score += 4;
    return Math.min(score, 99);
  }, [sleepHabit, dietHabit, vibeHabit]);

  // Tab 2: Rent & Cost Saver States
  const [budgetSlider, setBudgetSlider] = React.useState<number>(6500);
  const [mealsIncluded, setMealsIncluded] = React.useState<boolean>(true);
  const [acIncluded, setAcIncluded] = React.useState<boolean>(false);

  const stayConnectMonthly = budgetSlider + (mealsIncluded ? 2000 : 0) + (acIncluded ? 1200 : 0);
  const stayConnectDeposit = budgetSlider; // 1 month deposit
  const brokerMonthly = Math.round(stayConnectMonthly * 1.25);
  const brokerDeposit = stayConnectMonthly * 3; // 3 months deposit
  const brokerageFee = stayConnectMonthly; // 1 month fee
  const day1Savings = (brokerDeposit + brokerageFee) - stayConnectDeposit;

  // Tab 3: Campus Commute States
  const [selectedCampus, setSelectedCampus] = React.useState(CAMPUSES[0]);

  return (
    <div className="relative w-full rounded-3xl bg-white border border-[#E5E7EB] shadow-2xl overflow-hidden transition-all duration-300">
      {/* ── Top Bar: Interactive Feature Switcher Tabs ── */}
      <div className="p-2 sm:p-2.5 bg-[#FAF9F6] border-b border-[#E5E7EB] flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
        <button
          type="button"
          onClick={() => setActiveTab("roommate")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "roommate"
              ? "bg-[#164E3B] text-white shadow-xs"
              : "text-[#6B7280] hover:text-[#202520] hover:bg-white"
          }`}
        >
          <Sparkles className={`h-3.5 w-3.5 ${activeTab === "roommate" ? "text-amber-300" : "text-[#164E3B]"}`} />
          <span>Roommate Match</span>
          <span className="hidden sm:inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("cost")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "cost"
              ? "bg-[#164E3B] text-white shadow-xs"
              : "text-[#6B7280] hover:text-[#202520] hover:bg-white"
          }`}
        >
          <IndianRupee className={`h-3.5 w-3.5 ${activeTab === "cost" ? "text-amber-300" : "text-emerald-600]"}`} />
          <span>True Cost Saver</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("commute")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "commute"
              ? "bg-[#164E3B] text-white shadow-xs"
              : "text-[#6B7280] hover:text-[#202520] hover:bg-white"
          }`}
        >
          <GraduationCap className={`h-3.5 w-3.5 ${activeTab === "commute" ? "text-amber-300" : "text-[#164E3B]"}`} />
          <span>Campus Radar</span>
        </button>
      </div>

      {/* ── Content Area: Tab 1 (Roommate Compatibility & Live Match) ── */}
      {activeTab === "roommate" && (
        <div className="p-4 sm:p-5 space-y-4 animate-in fade-in duration-200">
          {/* Header pill */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[11px] font-extrabold text-[#164E3B] uppercase tracking-wider">
                Live Compatibility Matcher
              </span>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              {matchScore}% Match Found
            </span>
          </div>

          {/* Interactive Habit Clickers */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-[#202520]">Tap your living habits:</span>
            <div className="grid grid-cols-3 gap-2">
              {/* Habit 1: Sleep */}
              <button
                type="button"
                onClick={() => setSleepHabit(sleepHabit === "early" ? "night" : "early")}
                className={`p-2 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer ${
                  sleepHabit === "early"
                    ? "bg-[#E7F0E8] border-[#164E3B] text-[#164E3B] shadow-2xs"
                    : "bg-[#F7F6F1] border-[#E5E7EB] text-[#6B7280]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  {sleepHabit === "early" ? <Sun className="h-3.5 w-3.5 text-amber-500" /> : <Moon className="h-3.5 w-3.5 text-indigo-500" />}
                  <span className="text-[10px] text-emerald-700 font-mono">✓</span>
                </div>
                <span>{sleepHabit === "early" ? "Early Riser" : "Night Owl"}</span>
              </button>

              {/* Habit 2: Food */}
              <button
                type="button"
                onClick={() => setDietHabit(dietHabit === "veg" ? "any" : "veg")}
                className={`p-2 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer ${
                  dietHabit === "veg"
                    ? "bg-[#E7F0E8] border-[#164E3B] text-[#164E3B] shadow-2xs"
                    : "bg-[#F7F6F1] border-[#E5E7EB] text-[#6B7280]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Utensils className="h-3.5 w-3.5 text-[#164E3B]" />
                  <span className="text-[10px] text-emerald-700 font-mono">✓</span>
                </div>
                <span>{dietHabit === "veg" ? "Pure Veg" : "Non-Veg OK"}</span>
              </button>

              {/* Habit 3: Study */}
              <button
                type="button"
                onClick={() => setVibeHabit(vibeHabit === "quiet" ? "social" : "quiet")}
                className={`p-2 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer ${
                  vibeHabit === "quiet"
                    ? "bg-[#E7F0E8] border-[#164E3B] text-[#164E3B] shadow-2xs"
                    : "bg-[#F7F6F1] border-[#E5E7EB] text-[#6B7280]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                  <span className="text-[10px] text-emerald-700 font-mono">✓</span>
                </div>
                <span>{vibeHabit === "quiet" ? "Silent Study" : "Social Chill"}</span>
              </button>
            </div>
          </div>

          {/* Dynamic Match Result Preview Card */}
          <div className="relative rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3 sm:p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="relative h-11 w-11 rounded-full overflow-hidden ring-2 ring-[#164E3B]/20 shrink-0">
                  <Image
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                    alt="Ananya Iyer"
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs sm:text-sm font-extrabold text-[#202520]">Ananya Iyer</h4>
                    <span className="inline-flex items-center text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-full">
                      Aadhaar ✓
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B7280]">
                    MANIT CS • Looking for 2-sharing flatmate
                  </p>
                </div>
              </div>

              {/* Match Badge */}
              <div className="text-right shrink-0">
                <span className="text-sm sm:text-base font-black text-[#164E3B]">{matchScore}%</span>
                <span className="block text-[9px] font-bold text-[#6B7280] uppercase">Vibe Match</span>
              </div>
            </div>

            {/* Room & Stay Detail */}
            <div className="flex items-center gap-3 pt-1 border-t border-[#E5E7EB]/80 text-[11px]">
              <div className="relative h-12 w-14 rounded-lg overflow-hidden shrink-0">
                <Image
                  src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=200&q=80"
                  alt="Student Room"
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[#202520] truncate">Sunrise Haven PG • Near Campus Gate</p>
                <p className="text-[#6B7280] text-[10px]">₹6,500/mo • Meals + Wi-Fi Included</p>
              </div>
              <span className="text-[10px] font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 shrink-0">
                2 Beds Left
              </span>
            </div>
          </div>

          {/* Quick Action Button */}
          <div className="flex items-center gap-2 pt-1">
            <Button
              asChild
              className="flex-1 bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-10 shadow-xs cursor-pointer"
            >
              <Link href="/roommates">
                <span>Browse Verified Roommates</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-[#E5E7EB] text-[#202520] text-xs font-bold rounded-xl h-10 hover:bg-[#F7F6F1] cursor-pointer"
            >
              <Link href="/properties?q=MANIT">
                <span>See Stays</span>
              </Link>
            </Button>
          </div>
        </div>
      )}

      {/* ── Content Area: Tab 2 (TrueCost & Zero Brokerage Calculator) ── */}
      {activeTab === "cost" && (
        <div className="p-4 sm:p-5 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-[#164E3B] uppercase tracking-wider">
              Transparent Cost Estimator
            </span>
            <span className="text-[11px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
              Zero Brokerage Guarantee
            </span>
          </div>

          {/* Interactive Rent Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6B7280]">Target Monthly Budget:</span>
              <span className="text-sm font-black text-[#164E3B]">{formatINR(budgetSlider)}/mo</span>
            </div>
            <input
              type="range"
              min={4000}
              max={18000}
              step={500}
              value={budgetSlider}
              onChange={(e) => setBudgetSlider(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#164E3B]"
            />
            <div className="flex justify-between text-[10px] text-[#6B7280]">
              <span>₹4,000</span>
              <span>₹10,000</span>
              <span>₹18,000</span>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMealsIncluded(!mealsIncluded)}
              className={`flex-1 p-2 rounded-xl border text-[11px] font-bold text-center transition-all cursor-pointer ${
                mealsIncluded
                  ? "bg-[#E7F0E8] border-[#164E3B] text-[#164E3B]"
                  : "bg-white border-[#E5E7EB] text-[#6B7280]"
              }`}
            >
              🍲 3 Daily Meals {mealsIncluded ? "(+₹2k)" : ""}
            </button>
            <button
              type="button"
              onClick={() => setAcIncluded(!acIncluded)}
              className={`flex-1 p-2 rounded-xl border text-[11px] font-bold text-center transition-all cursor-pointer ${
                acIncluded
                  ? "bg-[#E7F0E8] border-[#164E3B] text-[#164E3B]"
                  : "bg-white border-[#E5E7EB] text-[#6B7280]"
              }`}
            >
              ❄️ AC Room {acIncluded ? "(+₹1.2k)" : ""}
            </button>
          </div>

          {/* Side-by-side Day 1 Comparison */}
          <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB]">
            <div className="space-y-1 border-r border-[#E5E7EB] pr-2">
              <span className="text-[10px] font-extrabold text-[#164E3B] uppercase">StayConnect</span>
              <div className="text-base font-black text-[#202520]">{formatINR(stayConnectMonthly)}<span className="text-[10px] font-normal text-[#6B7280]">/mo</span></div>
              <p className="text-[10px] text-[#6B7280]">Deposit: 1 Month ({formatINR(stayConnectDeposit)})</p>
              <p className="text-[10px] font-bold text-emerald-700">Brokerage: ₹0 Free</p>
            </div>

            <div className="space-y-1 pl-1">
              <span className="text-[10px] font-extrabold text-rose-600 uppercase">Offline Brokers</span>
              <div className="text-base font-black text-slate-400 line-through">{formatINR(brokerMonthly)}</div>
              <p className="text-[10px] text-[#6B7280]">Deposit: 3 Months</p>
              <p className="text-[10px] font-bold text-rose-600">Brokerage: {formatINR(brokerageFee)}</p>
            </div>
          </div>

          {/* Day 1 Savings Highlight */}
          <div className="bg-emerald-900 text-white rounded-xl p-2.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-emerald-300" />
              <span>You save on Move-In:</span>
            </div>
            <span className="font-black text-amber-300 text-sm">{formatINR(day1Savings)}</span>
          </div>

          {/* CTA */}
          <Button
            asChild
            className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-10 shadow-xs cursor-pointer"
          >
            <Link href={`/properties?maxPrice=${stayConnectMonthly}`}>
              <span>Explore Stays Under {formatINR(stayConnectMonthly)}</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Link>
          </Button>
        </div>
      )}

      {/* ── Content Area: Tab 3 (Campus Commute & Safety Radar) ── */}
      {activeTab === "commute" && (
        <div className="p-4 sm:p-5 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-[#164E3B] uppercase tracking-wider">
              Campus Proximity &amp; Safety
            </span>
            <span className="text-xs font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-full">
              Verified Landmarks
            </span>
          </div>

          {/* Campus Selector Pills */}
          <div className="grid grid-cols-2 gap-1.5">
            {CAMPUSES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCampus(c)}
                className={`p-2 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                  selectedCampus.id === c.id
                    ? "bg-[#164E3B] text-white border-[#164E3B] shadow-xs"
                    : "bg-[#FAF9F6] border-[#E5E7EB] text-[#202520] hover:bg-[#F7F6F1]"
                }`}
              >
                <div className="truncate">{c.name}</div>
                <div className={`text-[10px] ${selectedCampus.id === c.id ? "text-emerald-200" : "text-[#6B7280]"}`}>
                  {c.city} • {c.dist}
                </div>
              </button>
            ))}
          </div>

          {/* Radar Metrics Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-0.5">
              <span className="text-[10px] font-bold text-[#6B7280] uppercase">Walk to Campus Gate</span>
              <div className="text-base font-black text-[#202520] flex items-center gap-1.5">
                <span>🚶 {selectedCampus.walk}</span>
              </div>
              <span className="text-[10px] text-emerald-700 font-bold">Zero auto fare needed</span>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-0.5">
              <span className="text-[10px] font-bold text-[#6B7280] uppercase">Night Safety Score</span>
              <div className="text-base font-black text-[#164E3B] flex items-center gap-1.5">
                <span>🛡️ {selectedCampus.safety}</span>
              </div>
              <span className="text-[10px] text-[#6B7280]">CCTV + Well-lit streets</span>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-0.5">
              <span className="text-[10px] font-bold text-[#6B7280] uppercase">Student Food Hubs</span>
              <div className="text-base font-black text-[#202520]">
                🍱 {selectedCampus.foodMess} Messes
              </div>
              <span className="text-[10px] text-[#6B7280]">Within 300m radius</span>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-0.5">
              <span className="text-[10px] font-bold text-[#6B7280] uppercase">Average Student Rent</span>
              <div className="text-base font-black text-[#202520]">
                {formatINR(selectedCampus.avgRent)}<span className="text-[10px] font-normal text-[#6B7280]">/mo</span>
              </div>
              <span className="text-[10px] text-emerald-700 font-bold">Furnished single/sharing</span>
            </div>
          </div>

          {/* Action CTA */}
          <Button
            asChild
            className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-10 shadow-xs cursor-pointer"
          >
            <Link href={`/properties?q=${encodeURIComponent(selectedCampus.name)}`}>
              <span>Discover Stays near {selectedCampus.name}</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
