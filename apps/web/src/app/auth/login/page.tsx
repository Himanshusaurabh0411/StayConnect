"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { triggerToast } from "@/components/ui/toast-provider";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = React.useState<"student" | "owner">("student");
  const [step, setStep] = React.useState<"phone" | "otp">("phone");
  const [phone, setPhone] = React.useState("");
  const [otp, setOtp] = React.useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [sandboxOtpHint, setSandboxOtpHint] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const requestOtpChallenge = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, role, purpose: "login" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Unable to send OTP. Please check your mobile number.");
        return;
      }

      setSandboxOtpHint(data.sandboxOtp ?? null);
      setStep("otp");
      setTimer(30);
      setOtp(["", "", "", "", "", ""]);
      triggerToast("6-digit verification OTP sent.", "success");
    } catch {
      setErrorMsg("Network error while contacting authentication server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10 || isLoading) return;
    await requestOtpChallenge();
  };

  const handleOtpChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, "");
    if (clean.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = clean;
      setOtp(newOtp);
      if (clean && index < 5) {
        document.getElementById(`otp-input-${index + 1}`)?.focus();
      }
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6 || isLoading) {
      setErrorMsg("Please enter all 6 digits of your verification code.");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp: code, role }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Invalid verification code.");
        return;
      }

      triggerToast("Signed in securely to StayConnect!", "success");
      const userRole = data.user?.role;
      if (userRole === "admin") {
        router.push("/admin");
      } else if (userRole === "owner" || userRole === "staff") {
        router.push("/owner");
      } else {
        router.push("/properties");
      }
      router.refresh();
    } catch {
      setErrorMsg("Network error while verifying OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background-alt py-12 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
              <Building2 className="h-5 w-5 text-secondary" />
            </div>
            <span className="text-2xl font-extrabold text-primary">
              Stay<span className="text-secondary">Connect</span>
            </span>
          </Link>
          <p className="text-xs text-foreground-secondary">
            Find your stay. Find your people. No mandatory brokerage.
          </p>
        </div>

        <Card className="rounded-2xl border border-border bg-white shadow-lg p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-foreground-secondary block">
              I am logging in as:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                  role === "student"
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-surface text-foreground border-transparent hover:border-slate-300"
                }`}
              >
                Student / Tenant
              </button>
              <button
                type="button"
                onClick={() => setRole("owner")}
                className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                  role === "owner"
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-surface text-foreground border-transparent hover:border-slate-300"
                }`}
              >
                Property Owner
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Mobile Phone Number
                </label>
                <div className="flex items-center rounded-lg border border-border bg-surface px-3 py-2">
                  <span className="text-xs font-bold text-foreground-secondary mr-2">
                    +91
                  </span>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="98765 43210"
                    className="w-full bg-transparent text-sm font-medium text-foreground focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-foreground-muted">
                  We will issue a cryptographically verified 6-digit OTP.
                </p>
              </div>

              <Button
                type="submit"
                disabled={phone.length < 10 || isLoading}
                className="w-full bg-primary hover:bg-primary-light text-white font-bold text-xs h-11"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>Send Verification OTP</span>
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center space-y-1">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-secondary-100 text-secondary-dark mb-1">
                  <KeyRound className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Enter 6-Digit Code</h3>
                <p className="text-xs text-foreground-secondary">
                  Sent to +91 {phone}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setStep("phone");
                      setErrorMsg(null);
                    }}
                    className="text-primary font-bold underline"
                  >
                    Change
                  </button>
                </p>
              </div>

              <div className="flex justify-center gap-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-input-${idx}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    className="h-11 w-11 rounded-lg border border-border text-center text-lg font-bold text-primary focus:border-primary focus:outline-none bg-surface"
                  />
                ))}
              </div>

              {sandboxOtpHint && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-xs text-emerald-800">
                  Sandbox OTP: <strong className="font-mono tracking-wider">{sandboxOtpHint}</strong>{" "}
                  <button
                    type="button"
                    onClick={() => setOtp(sandboxOtpHint.split(""))}
                    className="ml-1 underline font-semibold cursor-pointer"
                  >
                    Auto-fill
                  </button>
                </div>
              )}

              <div className="text-center text-xs text-foreground-muted">
                {timer > 0 ? (
                  <span>Resend OTP in {timer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={requestOtpChallenge}
                    disabled={isLoading}
                    className="text-primary font-semibold underline cursor-pointer"
                  >
                    Resend verification code
                  </button>
                )}
              </div>

              <Button
                type="submit"
                disabled={otp.join("").length !== 6 || isLoading}
                className="w-full bg-secondary hover:bg-secondary-dark text-white font-bold text-xs h-11"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Verify & Continue"
                )}
              </Button>
            </form>
          )}

          <div className="pt-4 border-t border-border flex items-center justify-center gap-2 text-xs text-foreground-secondary">
            <ShieldCheck className="h-4 w-4 text-secondary shrink-0" />
            <span>Zero Brokerage • Free for Students &amp; Owners</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
