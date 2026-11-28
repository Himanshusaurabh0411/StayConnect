"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  Search,
  Mic,
  MicOff,
  Send,
  X,
  Bot,
  User,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  IndianRupee,
  Utensils,
  Zap,
  CornerDownRight,
  RotateCcw,
} from "lucide-react";
import { searchPropertiesWithAI, type AIResponse } from "@/lib/ai-search-agent";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text?: string;
  aiResponse?: AIResponse;
  timestamp: string;
}

const DEFAULT_PROMPTS = [
  "Single room near MANIT Bhopal with food under ₹8k",
  "Koramangala Bangalore studio with AC under ₹15k",
  "Zero-deposit student flat in Delhi North Campus",
  "Girls PG near Manyata Tech Park with 3 meals",
];

export function AISearchAgentModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [inputText, setInputText] = React.useState("");
  const [isListening, setIsListening] = React.useState(false);
  const [isThinking, setIsThinking] = React.useState(false);

  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "init-1",
      sender: "ai",
      text: "Namaste! I'm your AI Housing Concierge. Ask me anything in English or Hinglish—tell me your college, budget, food preference, or colony, and I'll find your perfect verified stay.",
      timestamp: "Just now",
    },
  ]);

  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Keyboard shortcut Cmd+J to toggle AI search agent
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Scroll to bottom on new message
  React.useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isThinking]);

  // Lock body scroll when open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Speech Recognition (Web Speech API)
  const handleToggleVoice = () => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      triggerToast("Voice recognition is not supported in this browser. Please type.", "info");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        triggerToast("Listening... speak your stay preferences", "info");
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
        handleExecuteSearch(transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
      triggerToast("Could not access microphone", "error");
    }
  };

  const handleExecuteSearch = (query: string) => {
    const q = query.trim();
    if (!q) return;

    const userMsgId = `u-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: q,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsThinking(true);

    setTimeout(() => {
      const response = searchPropertiesWithAI(q);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        aiResponse: response,
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsThinking(false);
    }, 700);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleExecuteSearch(inputText);
  };

  if (!mounted) return null;

  return (
    <>
      {/* ── Persistent Floating AI Assistant Trigger Pill ── */}
      <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#164E3B] to-[#103C2E] text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer border border-emerald-400/30"
          title="Ask StayConnect AI Search Agent (Cmd+J)"
        >
          <div className="relative flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
          </div>
          <span className="text-xs font-black tracking-tight">Ask AI Search Agent</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-white/20 border border-white/20 text-emerald-100">
            ⌘J
          </kbd>
        </button>
      </div>

      {/* ── Portaled Full Interactive Dialogue Modal ── */}
      {isOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200"
          >
            <div className="fixed inset-0 -z-10" onClick={() => setIsOpen(false)} aria-hidden="true" />

            <div
              className="relative w-full sm:max-w-2xl h-[92vh] sm:h-[680px] bg-white rounded-t-3xl sm:rounded-3xl border border-[#E5E7EB] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 sm:zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-4 sm:p-5 border-b border-[#E5E7EB] bg-gradient-to-r from-[#164E3B] via-[#103C2E] to-[#164E3B] text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0 shadow-xs">
                    <Bot className="h-5 w-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black tracking-tight">
                        StayConnect AI Search Concierge
                      </h3>
                      <span className="text-[10px] font-extrabold uppercase bg-white/20 text-emerald-200 px-2 py-0.2 rounded-full border border-white/20">
                        Live Agent
                      </span>
                    </div>
                    <p className="text-xs text-emerald-100/90">
                      Zero Brokerage • Natural Language &amp; Voice Housing Discovery
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([
                        {
                          id: `init-${Date.now()}`,
                          sender: "ai",
                          text: "Conversation cleared. Tell me what kind of stay you're looking for!",
                          timestamp: "Just now",
                        },
                      ]);
                      triggerToast("Chat cleared", "info");
                    }}
                    className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="Clear conversation"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Close Agent"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Chat Thread Area */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#FAF9F6]">
                {messages.map((msg) => {
                  const isUser = msg.sender === "user";

                  if (isUser) {
                    return (
                      <div key={msg.id} className="flex flex-col items-end">
                        <div className="max-w-[85%] px-4 py-2.5 rounded-2xl bg-[#164E3B] text-white text-xs sm:text-sm font-medium rounded-br-none shadow-2xs">
                          {msg.text}
                        </div>
                        <span className="text-[10px] text-[#6B7280] mt-1 mr-1">{msg.timestamp}</span>
                      </div>
                    );
                  }

                  // AI Message
                  return (
                    <div key={msg.id} className="flex items-start gap-2.5 max-w-[95%]">
                      <div className="h-8 w-8 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] text-[#164E3B] flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles className="h-4 w-4 text-[#164E3B]" />
                      </div>

                      <div className="space-y-3 flex-1 min-w-0">
                        {/* Summary Bubble */}
                        <div className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB] text-xs sm:text-sm text-[#202520] shadow-2xs leading-relaxed space-y-1">
                          <p>{msg.text || msg.aiResponse?.summary}</p>

                          {msg.aiResponse?.criteria && Object.keys(msg.aiResponse.criteria).length > 0 && (
                            <div className="pt-2 flex flex-wrap gap-1.5 border-t border-[#E5E7EB]/60">
                              {msg.aiResponse.criteria.city && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded-md">
                                  <MapPin className="h-3 w-3" />
                                  <span>City: {msg.aiResponse.criteria.city}</span>
                                </span>
                              )}
                              {msg.aiResponse.criteria.maxBudget && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded-md">
                                  <IndianRupee className="h-3 w-3" />
                                  <span>Max ₹{msg.aiResponse.criteria.maxBudget.toLocaleString("en-IN")}</span>
                                </span>
                              )}
                              {msg.aiResponse.criteria.foodIncluded && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded-md">
                                  <Utensils className="h-3 w-3" />
                                  <span>Food Included</span>
                                </span>
                              )}
                              {msg.aiResponse.criteria.roomType && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded-md capitalize">
                                  <span>{msg.aiResponse.criteria.roomType} Room</span>
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Interactive Property Cards Grid */}
                        {msg.aiResponse?.results && msg.aiResponse.results.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            {msg.aiResponse.results.map((res) => {
                              const prop = res.property;
                              return (
                                <div
                                  key={prop.id}
                                  className="p-3 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#164E3B]/60 hover:shadow-md transition-all space-y-2.5 flex flex-col justify-between"
                                >
                                  <div className="space-y-2">
                                    {/* Thumbnail Image + Match Badge */}
                                    <div className="relative h-28 w-full rounded-xl overflow-hidden bg-slate-200">
                                      <Image
                                        src={
                                          prop.primaryImageUrl ||
                                          "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80"
                                        }
                                        alt={prop.name}
                                        fill
                                        sizes="250px"
                                        className="object-cover"
                                      />
                                      <span className="absolute top-2 right-2 bg-[#164E3B] text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                                        {res.matchScore}% Match
                                      </span>
                                    </div>

                                    <div>
                                      <h4 className="text-xs font-black text-[#202520] truncate">
                                        {prop.name}
                                      </h4>
                                      <p className="text-[11px] text-[#6B7280] truncate">
                                        {prop.locality}, {prop.city}
                                      </p>
                                    </div>

                                    {/* Highlights Pills */}
                                    <div className="flex flex-wrap gap-1">
                                      {res.highlights.map((h, i) => (
                                        <span
                                          key={i}
                                          className="text-[9px] font-bold text-[#164E3B] bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded"
                                        >
                                          {h}
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Rent & Action Link */}
                                  <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between">
                                    <div>
                                      <span className="text-xs font-black text-[#164E3B] font-mono">
                                        {formatINR(prop.monthlyRentMin)}
                                      </span>
                                      <span className="text-[10px] text-[#6B7280]">/mo</span>
                                    </div>

                                    <Button
                                      asChild
                                      size="sm"
                                      className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-[11px] font-bold h-7 px-3 rounded-lg"
                                      onClick={() => setIsOpen(false)}
                                    >
                                      <Link href={`/properties/${prop.slug || prop.id}`}>
                                        <span>View Stay</span>
                                        <ArrowRight className="h-3 w-3 ml-1" />
                                      </Link>
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {isThinking && (
                  <div className="flex items-center gap-2 text-xs text-[#164E3B] font-semibold bg-white p-3 rounded-2xl border border-[#E5E7EB] w-max shadow-2xs">
                    <Sparkles className="h-4 w-4 animate-spin text-amber-500" />
                    <span>Analyzing localities, verified rent, and meal specs...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Pills Bar */}
              <div className="p-2 sm:px-4 bg-white border-t border-[#E5E7EB] overflow-x-auto whitespace-nowrap scrollbar-hide flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider shrink-0 mr-1">
                  Try asking:
                </span>
                {DEFAULT_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleExecuteSearch(prompt)}
                    className="text-[11px] font-medium text-[#164E3B] bg-[#E7F0E8] hover:bg-[#d5ebd7] border border-[#C8DEC9] px-2.5 py-1 rounded-full shrink-0 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Chat Input Strip */}
              <form
                onSubmit={handleFormSubmit}
                className="p-3 sm:p-4 bg-white border-t border-[#E5E7EB] flex items-center gap-2 shrink-0"
              >
                <div className="relative flex-1">
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Ask in Hindi or English (e.g. 'Single room in Kolar Bhopal with food under 8k')..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-semibold text-[#202520] placeholder:text-[#6B7280] placeholder:font-normal focus:outline-none focus:border-[#164E3B] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors cursor-pointer ${
                      isListening ? "text-red-600 animate-pulse bg-red-100" : "text-[#6B7280] hover:text-[#164E3B]"
                    }`}
                    title={isListening ? "Stop Listening" : "Voice Search (Speak in Hindi/English)"}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>
                </div>

                <Button
                  type="submit"
                  disabled={!inputText.trim() || isThinking}
                  className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-10 px-4 rounded-xl shrink-0 shadow-xs cursor-pointer disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline ml-1.5">Ask</span>
                </Button>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
