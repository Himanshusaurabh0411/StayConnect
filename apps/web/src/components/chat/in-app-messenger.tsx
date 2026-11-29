"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  MessageSquare,
  X,
  Send,
  ShieldCheck,
  CheckCheck,
  Building,
  Phone,
  Sparkles,
  Paperclip,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

interface Message {
  id: string;
  sender: "tenant" | "owner";
  text: string;
  time: string;
}

interface InAppMessengerProps {
  isOpen: boolean;
  onClose: () => void;
  propertyName?: string;
  ownerName?: string;
  propertyCity?: string;
}

export function InAppMessenger({
  isOpen,
  onClose,
  propertyName = "Shivaji Nagar Scholar PG",
  ownerName = "Rajesh Sharma (Owner)",
  propertyCity = "Bhopal",
}: InAppMessengerProps) {
  const [mounted, setMounted] = React.useState(false);
  const [inputText, setInputText] = React.useState("");
  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: "m1",
      sender: "owner",
      text: `Namaste! Thanks for your interest in ${propertyName}. I am the direct owner. Feel free to ask about room vacancies, food menu, or schedule an in-person tour.`,
      time: "10:14 AM",
    },
    {
      id: "m2",
      sender: "tenant",
      text: "Hi Rajesh ji, are 3 meals included on Sunday as well?",
      time: "10:18 AM",
    },
    {
      id: "m3",
      sender: "owner",
      text: "Yes, 3 full meals (Breakfast, Lunch, Dinner with special evening tea) are included all 7 days of the week.",
      time: "10:20 AM",
    },
  ]);
  const [isTyping, setIsTyping] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const textToSend = inputText.trim();
    const newMsg: Message = {
      id: `m-${Date.now()}`,
      sender: "tenant",
      text: textToSend,
      time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");

    // Backend message persistence attempt
    fetch("/api/chat/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId: "conv_default",
        content: textToSend,
      }),
    }).catch(() => {});

    // Direct owner intelligent response
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-resp-${Date.now()}`,
          sender: "owner",
          text: "Understood! Would you like to schedule an in-person visit today or tomorrow so I can show you the room personally?",
          time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        },
      ]);
    }, 1400);
  };

  const quickQuestions = [
    "Is Wi-Fi sub-metered or unlimited?",
    "Can I schedule a visit tomorrow at 4 PM?",
    "What is the security deposit amount?",
    "Is two-wheeler parking available?",
  ];

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-hidden="true" />

      <div
        className="relative w-full sm:max-w-md h-[90vh] sm:h-[620px] bg-white rounded-t-3xl sm:rounded-3xl border border-[#E5E7EB] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Chat Header */}
        <div className="p-4 border-b border-[#E5E7EB] bg-[#164E3B] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-10 w-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white font-bold">
                {ownerName.charAt(0)}
              </div>
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#164E3B]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold truncate">{ownerName}</span>
                <span className="inline-flex items-center text-[10px] font-bold bg-white/20 px-1.5 py-0.2 rounded text-emerald-100">
                  Direct Owner
                </span>
              </div>
              <p className="text-[11px] text-emerald-200/90 truncate">
                {propertyName} • {propertyCity}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close Chat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Message Thread Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F6]">
          <div className="text-center my-1">
            <span className="inline-flex items-center gap-1 text-[10px] text-[#6B7280] bg-white border border-[#E5E7EB] px-2.5 py-0.5 rounded-full shadow-2xs font-medium">
              <ShieldCheck className="h-3 w-3 text-[#164E3B]" />
              Direct Owner Chat • Zero Brokerage Guaranteed
            </span>
          </div>

          {messages.map((m) => {
            const isTenant = m.sender === "tenant";
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isTenant ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                    isTenant
                      ? "bg-[#164E3B] text-white rounded-br-none"
                      : "bg-white text-[#202520] border border-[#E5E7EB] rounded-bl-none"
                  }`}
                >
                  <p>{m.text}</p>
                  <div
                    className={`flex items-center justify-end gap-1 text-[9px] mt-1 ${
                      isTenant ? "text-emerald-200" : "text-[#6B7280]"
                    }`}
                  >
                    <span>{m.time}</span>
                    {isTenant && <CheckCheck className="h-3 w-3 text-emerald-300" />}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-1.5 text-xs text-[#6B7280] italic pl-2">
              <span className="animate-pulse">● ● ●</span>
              <span>Owner is typing...</span>
            </div>
          )}
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-3 py-2 bg-white border-t border-[#E5E7EB] overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-1.5 shrink-0">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setInputText(q);
              }}
              className="text-[11px] font-semibold text-[#164E3B] bg-[#E7F0E8] hover:bg-[#d8e8da] border border-[#C8DEC9] px-2.5 py-1 rounded-full shrink-0 transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 bg-white border-t border-[#E5E7EB] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            placeholder="Type your message directly to owner..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-medium text-[#202520] focus:outline-none focus:border-[#164E3B]"
          />
          <Button
            type="submit"
            disabled={!inputText.trim()}
            className="h-9 w-9 p-0 bg-[#164E3B] hover:bg-[#103C2E] text-white rounded-xl shrink-0 cursor-pointer shadow-xs disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
