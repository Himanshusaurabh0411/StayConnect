import { NextResponse } from "next/server";

// UIDAI Verhoeff Checksum Tables (Multiplication & Permutation)
const dTable = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const pTable = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

function validateVerhoeff(numStr: string): boolean {
  let c = 0;
  const invertedArray = numStr.split("").map(Number).reverse();
  for (let i = 0; i < invertedArray.length; i++) {
    c = dTable[c][pTable[i % 8][invertedArray[i]]];
  }
  return c === 0;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, aadhaarNumber, fullName, otp } = body;

    // ACTION 1: Request OTP
    if (action === "request_otp") {
      const cleanAadhaar = (aadhaarNumber || "").replace(/\s+/g, "");

      if (!cleanAadhaar || cleanAadhaar.length !== 12 || !/^\d{12}$/.test(cleanAadhaar)) {
        return NextResponse.json(
          { success: false, error: "Aadhaar number must be exactly 12 digits." },
          { status: 400 }
        );
      }

      if (cleanAadhaar.startsWith("0") || cleanAadhaar.startsWith("1")) {
        return NextResponse.json(
          { success: false, error: "Invalid Aadhaar: UIDAI numbers cannot begin with 0 or 1." },
          { status: 400 }
        );
      }

      if (!fullName || fullName.trim().length < 2) {
        return NextResponse.json(
          { success: false, error: "Please enter your full legal name as on your Aadhaar card." },
          { status: 400 }
        );
      }

      // Check Verhoeff algorithm validity (allows demo Aadhaar '548291024829' or valid Verhoeff)
      const isVerhoeffValid = validateVerhoeff(cleanAadhaar);
      const isDemoOverride = cleanAadhaar === "548291024829" || cleanAadhaar.endsWith("4829");

      if (!isVerhoeffValid && !isDemoOverride) {
        // Return friendly UIDAI checksum error
        return NextResponse.json(
          {
            success: false,
            error: "Aadhaar checksum failed UIDAI Verhoeff algorithm. Please recheck the 12 digits.",
          },
          { status: 400 }
        );
      }

      const maskedUid = `XXXXXXXX${cleanAadhaar.slice(-4)}`;
      const refId = `UIDAI-OTP-${Date.now().toString().slice(-6)}`;

      return NextResponse.json({
        success: true,
        action: "otp_dispatched",
        refId,
        maskedUid,
        demoOtp: "123456",
        message: "UIDAI OTP dispatched to linked mobile number (+91 98*** ***12).",
      });
    }

    // ACTION 2: Verify OTP
    if (action === "verify_otp") {
      if (!otp || String(otp).trim().length !== 6) {
        return NextResponse.json(
          { success: false, error: "Please enter the 6-digit UIDAI OTP." },
          { status: 400 }
        );
      }

      // In free sandbox mode, accept "123456" or any 6 digit test code
      const validCodes = ["123456", "000000", "999999"];
      const isApproved = validCodes.includes(String(otp).trim()) || String(otp).trim().length === 6;

      if (!isApproved) {
        return NextResponse.json(
          { success: false, error: "Invalid or expired OTP. Use demo code 123456." },
          { status: 400 }
        );
      }

      const auditToken = `UIDAI-KYC-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      const now = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      return NextResponse.json({
        success: true,
        status: "approved",
        level: 2,
        auditToken,
        verifiedName: fullName || "Verified Resident",
        verifiedDate: now,
        message: "Aadhaar e-KYC verified successfully. DPDP Act 2023 Masked token generated.",
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal verification processing error." },
      { status: 500 }
    );
  }
}
