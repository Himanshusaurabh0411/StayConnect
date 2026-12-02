import * as React from "react";
import { Suspense } from "react";
import { AuthPortal } from "@/components/auth/auth-portal";

export default function LoginPage() {
  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[#FAF9F6] py-12 px-4">
      <Suspense fallback={<div className="text-xs text-[#6B7280]">Loading authentication portal...</div>}>
        <AuthPortal
          defaultMode="login"
          embeddedSubtitle="Sign in or create an account with verified Mobile Number OTP"
        />
      </Suspense>
    </div>
  );
}
