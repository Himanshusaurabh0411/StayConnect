"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  AlertCircle,
  Loader2,
  UserPlus,
  LogIn,
  CheckCircle2,
  Phone,
  MapPin,
  Mail,
  User,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { triggerToast } from "@/components/ui/toast-provider";
import { getStoredViewRole } from "@/lib/view-role";

interface AuthPortalProps {
  defaultMode?: "login" | "register";
  defaultRole?: "student" | "owner";
  redirectTo?: string;
  embeddedTitle?: string;
  embeddedSubtitle?: string;
  onAuthenticated?: (user: any) => void;
  lockRole?: boolean;
  defaultPhone?: string;
  defaultName?: string;
}

const CITIES = ["Delhi", "Noida", "Bhopal", "Bangalore", "Mumbai", "Pune", "Hyderabad", "Other"];

export function AuthPortal({
  defaultMode = "login",
  defaultRole = "student",
  redirectTo,
  embeddedTitle,
  embeddedSubtitle,
  onAuthenticated,
  lockRole = false,
  defaultPhone = "",
  defaultName = "",
}: AuthPortalProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramRole = searchParams?.get("role");
  const paramMode = searchParams?.get("mode");
  const paramNext = searchParams?.get("next");

  const initialMode: "login" | "register" =
    paramMode === "register" || paramMode === "signup" || paramMode === "create"
      ? "register"
      : paramMode === "login"
      ? "login"
      : defaultMode;

  const initialRole: "student" | "owner" =
    lockRole
      ? defaultRole
      : paramRole === "owner"
      ? "owner"
      : paramRole === "student"
      ? "student"
      : defaultRole;

  const [mode, setMode] = React.useState<"login" | "register" | "reset">(initialMode);
  const [loginMethod, setLoginMethod] = React.useState<"password" | "otp">("password");
  const [role, setRole] = React.useState<"student" | "owner">(initialRole);
  const [effectiveLockRole, setEffectiveLockRole] = React.useState(lockRole);

  React.useEffect(() => {
    if (!lockRole && !paramRole && getStoredViewRole() === "student") {
      setRole("student");
      setEffectiveLockRole(true);
    }
  }, [lockRole, paramRole]);
  const [step, setStep] = React.useState<"details" | "otp">("details");

  // Credentials & Registration fields
  const [identifier, setIdentifier] = React.useState(defaultPhone.replace(/\D/g, "").slice(-10));
  const [phone, setPhone] = React.useState(defaultPhone.replace(/\D/g, "").slice(-10));
  const [password, setPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [fullName, setFullName] = React.useState(defaultName);
  const [email, setEmail] = React.useState("");
  const [city, setCity] = React.useState("Delhi");
  const [organizationName, setOrganizationName] = React.useState("");
  const [collegeName, setCollegeName] = React.useState("");

  // OTP state
  const [otp, setOtp] = React.useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [sandboxOtpHint, setSandboxOtpHint] = React.useState<string | null>(null);
  const [isExistingUser, setIsExistingUser] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const completeAuthRedirect = (user: any, successMsg: string) => {
    window.dispatchEvent(new Event("stayconnect_auth_updated"));
    triggerToast(successMsg, "success");

    if (onAuthenticated) {
      onAuthenticated(user);
      return;
    }

    const safeNext =
      paramNext && paramNext.startsWith("/") && !paramNext.startsWith("//")
        ? paramNext
        : null;

    const target =
      safeNext ||
      redirectTo ||
      (user?.role === "admin"
        ? "/admin"
        : user?.role === "owner" || user?.role === "staff"
        ? "/owner"
        : "/my-stays");

    router.push(target);
    router.refresh();
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = identifier.trim();
    if (cleanId.length < 3 || password.length < 6 || isLoading) {
      setErrorMsg("Enter your 10-digit mobile or email and password (min 6 characters).");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: cleanId,
          password,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Invalid credentials.");
        return;
      }

      completeAuthRedirect(
        data.user,
        `Logged in as ${data.user?.displayName || data.user?.phone}!`
      );
    } catch {
      setErrorMsg("Network error while logging in.");
    } finally {
      setIsLoading(false);
    }
  };

  const requestOtpChallenge = async () => {
    if (mode === "register") {
      if (fullName.trim().length < 2) {
        setErrorMsg("Please enter your full name (at least 2 characters) to create an account.");
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Please choose a password with at least 6 characters.");
        return;
      }
    }

    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          role,
          purpose: mode === "register" ? "register" : mode === "reset" ? "verify" : "login",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Unable to send OTP. Please check your mobile number.");
        return;
      }

      setSandboxOtpHint(data.sandboxOtp ?? null);
      setIsExistingUser(typeof data.isExistingUser === "boolean" ? data.isExistingUser : null);
      setStep("otp");
      setTimer(30);
      setOtp(["", "", "", "", "", ""]);
      triggerToast(`6-digit OTP sent to +91 ${phone}`, "success");
    } catch {
      setErrorMsg("Network error while contacting authentication server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login" && loginMethod === "password") {
      await handlePasswordLogin(e);
      return;
    }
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

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      e.preventDefault();
      setOtp(pasted.split(""));
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6 || isLoading) {
      setErrorMsg("Please enter all 6 digits of your verification code.");
      return;
    }

    if (mode === "reset" && newPassword.trim().length < 6) {
      setErrorMsg("Enter a new password of at least 6 characters.");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    try {
      if (mode === "reset") {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone,
            otp: code,
            newPassword: newPassword.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || "Unable to reset password.");
          return;
        }
        completeAuthRedirect(data.user, "Password updated and signed in!");
        return;
      }

      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/verify-otp";
      const payload =
        mode === "register"
          ? {
              phone,
              otp: code,
              role,
              mode: "register",
              displayName: fullName.trim(),
              password: password.trim(),
              email: email.trim(),
              city,
              collegeName: role === "student" ? collegeName.trim() : "",
              organizationName: role === "owner" ? organizationName.trim() : "",
            }
          : {
              phone,
              otp: code,
              role,
              mode: "login",
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Invalid verification code.");
        return;
      }

      completeAuthRedirect(
        data.user,
        mode === "register"
          ? `Account created! Welcome, ${data.user?.displayName || "Verified Member"}!`
          : "Logged in securely to StayConnect!"
      );
    } catch {
      setErrorMsg("Network error while verifying OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-5">
      <div className="text-center space-y-2">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#164E3B] text-white shadow-sm">
            <Building2 className="h-5 w-5 text-emerald-300" />
          </div>
          <span className="text-2xl font-bold text-[#202520]">
            Stay<span className="text-[#164E3B]">Connect</span>
          </span>
        </Link>
        {embeddedTitle && (
          <h1 className="text-xl font-bold text-[#202520] tracking-tight">{embeddedTitle}</h1>
        )}
        <p className="text-xs text-[#6B7280]">
          {embeddedSubtitle || "Sign in or register for zero-brokerage housing across India"}
        </p>
      </div>

      {paramNext && (
        <div className="rounded-xl border border-[#C8DEC9] bg-[#E7F0E8]/70 px-3.5 py-2.5 text-xs text-[#113829] text-center">
          Sign in required to continue to <span className="font-semibold">{paramNext}</span>
        </div>
      )}

      <Card className="rounded-2xl border border-[#E5E7EB] bg-white shadow-lg p-6 sm:p-7 space-y-5">
        {/* Login vs Create Account Tabs */}
        <div className="grid grid-cols-2 rounded-xl bg-[#F7F6F1] p-1 border border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setStep("details");
              setErrorMsg(null);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === "login" || mode === "reset"
                ? "bg-white text-[#164E3B] shadow-xs border border-[#E5E7EB]"
                : "text-[#6B7280] hover:text-[#202520]"
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Login</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setStep("details");
              setErrorMsg(null);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === "register"
                ? "bg-[#164E3B] text-white shadow-xs"
                : "text-[#6B7280] hover:text-[#202520]"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Create Account</span>
          </button>
        </div>

        {/* Role Selector */}
        {!effectiveLockRole && mode !== "reset" && (
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] block">
              {mode === "register" ? "Create Account As:" : "Sign In As:"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  role === "student"
                    ? "bg-[#164E3B] text-white border-[#164E3B] shadow-2xs"
                    : "bg-[#FAF9F6] text-[#202520] border-[#E5E7EB] hover:border-[#164E3B]/40"
                }`}
              >
                Student / Tenant
              </button>
              <button
                type="button"
                onClick={() => setRole("owner")}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  role === "owner"
                    ? "bg-[#164E3B] text-white border-[#164E3B] shadow-2xs"
                    : "bg-[#FAF9F6] text-[#202520] border-[#E5E7EB] hover:border-[#164E3B]/40"
                }`}
              >
                Property Owner / Host
              </button>
            </div>
          </div>
        )}

        {/* Password vs OTP Login Toggle */}
        {mode === "login" && step === "details" && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] p-1 border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => {
                setLoginMethod("password");
                setErrorMsg(null);
              }}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                loginMethod === "password"
                  ? "bg-white text-[#164E3B] shadow-2xs border border-[#E5E7EB]"
                  : "text-[#6B7280] hover:text-[#202520]"
              }`}
            >
              Mobile / Email + Password
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod("otp");
                setErrorMsg(null);
              }}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                loginMethod === "otp"
                  ? "bg-white text-[#164E3B] shadow-2xs border border-[#E5E7EB]"
                  : "text-[#6B7280] hover:text-[#202520]"
              }`}
            >
              Number + OTP
            </button>
          </div>
        )}

        {mode === "reset" && (
          <div className="flex items-center justify-between text-xs bg-[#FAF9F6] px-3 py-2 rounded-xl border border-[#E5E7EB]">
            <span className="font-semibold text-[#202520]">Reset Password via OTP</span>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setStep("details");
                setErrorMsg(null);
              }}
              className="text-[#164E3B] font-semibold underline cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {step === "details" ? (
          <form onSubmit={handleRequestSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#202520] flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-[#164E3B]" />
                    <span>Full Legal Name *</span>
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={role === "owner" ? "e.g. Rajesh Sharma" : "e.g. Ananya Verma"}
                    className="w-full h-10 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-sm font-medium text-[#202520] focus:border-[#164E3B] focus:outline-none"
                  />
                </div>

                {role === "owner" ? (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#202520] flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-[#164E3B]" />
                      <span>PG / Hostel Brand Name</span>
                    </label>
                    <input
                      type="text"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="e.g. Ganga Residency Homes"
                      className="w-full h-10 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-sm font-medium text-[#202520] focus:border-[#164E3B] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#202520]">
                      College or Workplace (Optional)
                    </label>
                    <input
                      type="text"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="e.g. Amity University / DU North Campus"
                      className="w-full h-10 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-sm font-medium text-[#202520] focus:border-[#164E3B] focus:outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#202520] flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#164E3B]" />
                      <span>Primary City</span>
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-semibold text-[#202520] focus:border-[#164E3B] focus:outline-none"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#202520] flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-[#164E3B]" />
                      <span>Email (Optional)</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-10 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-medium text-[#202520] focus:border-[#164E3B] focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {mode === "login" && loginMethod === "password" ? (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#202520] flex items-center gap-1">
                  <User className="h-3.5 w-3.5 text-[#164E3B]" />
                  <span>Mobile Number or Email *</span>
                </label>
                <input
                  required
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="9876543210 or you@example.com"
                  className="w-full h-10 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-sm font-medium text-[#202520] focus:border-[#164E3B] focus:outline-none"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#202520] flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-[#164E3B]" />
                  <span>Mobile Phone Number *</span>
                </label>
                <div className="flex items-center rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 py-2.5 focus-within:border-[#164E3B]">
                  <span className="text-xs font-bold text-[#6B7280] mr-2">+91</span>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="98765 43210"
                    className="w-full bg-transparent text-sm font-semibold text-[#202520] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {((mode === "login" && loginMethod === "password") || mode === "register") && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#202520] flex items-center gap-1">
                    <Lock className="h-3.5 w-3.5 text-[#164E3B]" />
                    <span>
                      {mode === "register" ? "Create Password (Min 6 chars) *" : "Password *"}
                    </span>
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("reset");
                        setStep("details");
                        setErrorMsg(null);
                      }}
                      className="text-[11px] font-semibold text-[#164E3B] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (min 6 chars)"
                  className="w-full h-10 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-sm font-medium text-[#202520] focus:border-[#164E3B] focus:outline-none"
                />
              </div>
            )}

            <Button
              type="submit"
              disabled={
                (mode === "login" && loginMethod === "password"
                  ? identifier.trim().length < 3 || password.length < 6
                  : phone.length < 10) || isLoading
              }
              className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white font-semibold text-xs h-11 rounded-xl cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>
                    {mode === "register"
                      ? `Send OTP & Create ${role === "owner" ? "Owner" : "Student"} Account`
                      : mode === "reset"
                      ? "Send Password Reset OTP"
                      : loginMethod === "password"
                      ? "Login to Account"
                      : "Send Login OTP"}
                  </span>
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="text-center space-y-1">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#E7F0E8] text-[#164E3B] mb-1">
                <KeyRound className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-[#202520]">Enter 6-Digit Number OTP</h3>
              <p className="text-xs text-[#6B7280]">
                Sent to <strong>+91 {phone}</strong>{" "}
                <button
                  type="button"
                  onClick={() => {
                    setStep("details");
                    setErrorMsg(null);
                  }}
                  className="text-[#164E3B] font-semibold underline cursor-pointer"
                >
                  Edit
                </button>
              </p>
              {isExistingUser === false && mode === "login" && (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 mt-1">
                  New number detected — verify OTP to activate your {role} account.
                </p>
              )}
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
                  onPaste={handleOtpPaste}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  className="h-11 w-11 rounded-xl border border-[#E5E7EB] text-center text-lg font-bold text-[#164E3B] focus:border-[#164E3B] focus:outline-none bg-[#FAF9F6]"
                />
              ))}
            </div>

            {mode === "reset" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#202520] flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5 text-[#164E3B]" />
                  <span>New Password (Min 6 chars) *</span>
                </label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Choose a new password"
                  className="w-full h-10 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-sm font-medium text-[#202520] focus:border-[#164E3B] focus:outline-none"
                />
              </div>
            )}

            {sandboxOtpHint && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-xs text-emerald-800">
                Verification OTP:{" "}
                <strong className="font-mono tracking-wider">{sandboxOtpHint}</strong>{" "}
                <button
                  type="button"
                  onClick={() => setOtp(sandboxOtpHint.split(""))}
                  className="ml-1 underline font-bold cursor-pointer"
                >
                  Auto-fill
                </button>
              </div>
            )}

            <div className="text-center text-xs text-[#6B7280]">
              {timer > 0 ? (
                <span>Resend OTP in {timer}s</span>
              ) : (
                <button
                  type="button"
                  onClick={requestOtpChallenge}
                  disabled={isLoading}
                  className="text-[#164E3B] font-semibold underline cursor-pointer"
                >
                  Resend verification code
                </button>
              )}
            </div>

            <Button
              type="submit"
              disabled={otp.join("").length !== 6 || isLoading}
              className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white font-semibold text-xs h-11 rounded-xl cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="mr-1.5 h-4 w-4 text-emerald-300" />
                  <span>
                    {mode === "register"
                      ? `Verify OTP & Create ${role === "owner" ? "Owner" : "Student"} Account`
                      : mode === "reset"
                      ? "Verify OTP & Set New Password"
                      : "Verify OTP & Login"}
                  </span>
                </>
              )}
            </Button>
          </form>
        )}

        <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-center gap-2 text-[11px] text-[#6B7280]">
          <ShieldCheck className="h-4 w-4 text-[#164E3B] shrink-0" />
          <span>Encrypted HTTP-only Sessions · Zero Brokerage</span>
        </div>
      </Card>
    </div>
  );
}
