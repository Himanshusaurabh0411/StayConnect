"use client";

import * as React from "react";
import {
  Sparkles,
  Moon,
  Sun,
  Utensils,
  BookOpen,
  Users,
  Check,
  RotateCcw,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
  Sliders,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

export interface UserPreferences {
  sleep: "early" | "flexible" | "night_owl";
  diet: "pure_veg" | "eggetarian" | "non_veg" | "any";
  studyVibe: "silent" | "ambient" | "social";
  acUsage: "moderate" | "heavy" | "minimal";
  guestPolicy: "weekends_ok" | "no_guests" | "flexible";
}

interface RoommateCompatibilityQuizProps {
  onPreferencesChange: (prefs: UserPreferences | null) => void;
  activePrefs: UserPreferences | null;
}

export function RoommateCompatibilityQuiz({
  onPreferencesChange,
  activePrefs,
}: RoommateCompatibilityQuizProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [prefs, setPrefs] = React.useState<UserPreferences>(
    activePrefs || {
      sleep: "night_owl",
      diet: "non_veg",
      studyVibe: "silent",
      acUsage: "moderate",
      guestPolicy: "weekends_ok",
    }
  );

  const handleApply = () => {
    onPreferencesChange(prefs);
    setIsOpen(false);
    triggerToast("Compatibility index calculated! Roommates ranked by match.", "success");
  };

  const handleReset = () => {
    onPreferencesChange(null);
    setIsOpen(false);
    triggerToast("Compatibility filter reset.", "info");
  };

  return (
    <div className="rounded-3xl border border-[#C8DEC9] bg-[#E7F0E8]/70 p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-[#164E3B] text-white flex items-center justify-center shadow-xs shrink-0">
            <Sparkles className="h-5 w-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-[#202520]">
                Smart Roommate Compatibility Matchmaker
              </h3>
              {activePrefs && (
                <span className="text-[10px] font-bold bg-[#164E3B] text-white px-2 py-0.5 rounded-full">
                  Active
                </span>
              )}
            </div>
            <p className="text-xs text-[#6B7280]">
              Filter roommates by study hours, sleep schedule, dietary habits, and AC split expectations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {activePrefs && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="border-[#E5E7EB] bg-white text-xs font-bold text-[#6B7280] hover:text-[#202520] h-9"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" />
              <span>Reset</span>
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => setIsOpen((prev) => !prev)}
            className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-9 px-4 shadow-xs"
          >
            <Sliders className="h-3.5 w-3.5 mr-1.5" />
            <span>{isOpen ? "Close Matchmaker" : "Tune My Habits"}</span>
          </Button>
        </div>
      </div>

      {/* Accordion Filter Grid */}
      {isOpen && (
        <div className="pt-3 border-t border-[#C8DEC9] space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Sleep Schedule */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB] space-y-2">
              <label className="text-xs font-bold text-[#202520] flex items-center gap-1.5">
                <Moon className="h-3.5 w-3.5 text-[#164E3B]" />
                <span>Sleep Schedule</span>
              </label>
              <div className="space-y-1.5">
                {[
                  { id: "night_owl", label: "Night Owl (1 AM – 8 AM)" },
                  { id: "early", label: "Early Riser (10 PM – 6 AM)" },
                  { id: "flexible", label: "Flexible Schedule" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, sleep: opt.id as any })}
                    className={`w-full text-left p-2 rounded-xl text-xs transition-all flex items-center justify-between ${
                      prefs.sleep === opt.id
                        ? "bg-[#E7F0E8] font-bold text-[#164E3B] border border-[#C8DEC9]"
                        : "hover:bg-[#FAF9F6] text-[#6B7280]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {prefs.sleep === opt.id && <Check className="h-3.5 w-3.5 text-[#164E3B]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Food Habits */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB] space-y-2">
              <label className="text-xs font-bold text-[#202520] flex items-center gap-1.5">
                <Utensils className="h-3.5 w-3.5 text-[#164E3B]" />
                <span>Dietary Preference</span>
              </label>
              <div className="space-y-1.5">
                {[
                  { id: "pure_veg", label: "Pure Vegetarian (Strict)" },
                  { id: "eggetarian", label: "Eggetarian Friendly" },
                  { id: "non_veg", label: "Non-Veg Friendly" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, diet: opt.id as any })}
                    className={`w-full text-left p-2 rounded-xl text-xs transition-all flex items-center justify-between ${
                      prefs.diet === opt.id
                        ? "bg-[#E7F0E8] font-bold text-[#164E3B] border border-[#C8DEC9]"
                        : "hover:bg-[#FAF9F6] text-[#6B7280]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {prefs.diet === opt.id && <Check className="h-3.5 w-3.5 text-[#164E3B]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Study & Work Habits */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB] space-y-2">
              <label className="text-xs font-bold text-[#202520] flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[#164E3B]" />
                <span>Study &amp; Focus Vibe</span>
              </label>
              <div className="space-y-1.5">
                {[
                  { id: "silent", label: "Silent Study (Pin-drop quiet)" },
                  { id: "ambient", label: "Ambient Focus (Low music OK)" },
                  { id: "social", label: "Social & Discussion Friendly" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, studyVibe: opt.id as any })}
                    className={`w-full text-left p-2 rounded-xl text-xs transition-all flex items-center justify-between ${
                      prefs.studyVibe === opt.id
                        ? "bg-[#E7F0E8] font-bold text-[#164E3B] border border-[#C8DEC9]"
                        : "hover:bg-[#FAF9F6] text-[#6B7280]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {prefs.studyVibe === opt.id && <Check className="h-3.5 w-3.5 text-[#164E3B]" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-xs font-bold border-[#E5E7EB] bg-white h-9"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleApply}
              className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-9 px-5 shadow-xs"
            >
              <span>Calculate My Compatibility Index</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
