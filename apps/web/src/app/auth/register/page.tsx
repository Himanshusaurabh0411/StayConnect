import * as React from "react";
import { Suspense } from "react";
import { AuthPortal } from "@/components/auth/auth-portal";

export default function RegisterPage() {
  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[#FAF9F6] py-12 px-4">
      <Suspense fallback={<div className="text-xs text-[#6B7280]">Loading registration portal...</div>}>
        <AuthPortal
          defaultMode="register"
          embeddedTitle="Create Your StayConnect Account"
          embeddedSubtitle="Register as a Student or Property Owner using Mobile Number + OTP verification"
        />
      </Suspense>
    </div>
  );
}
