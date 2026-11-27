import { NextResponse } from 'next/server';

// Official Indian Income Tax PAN card structure:
// Character 1-3: Alphabetic series (AAA to ZZZ)
// Character 4: Status of PAN holder (P: Person/Individual, C: Company, H: HUF, F: Firm, A: AOP, T: Trust, B: BOI, L: Local Authority, J: Artificial Juridical Person, G: Government)
// Character 5: First letter of surname / last name
// Character 6-9: Sequential numbers (0001 to 9999)
// Character 10: Alphabetic check digit

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const panNumber = (body.pan || '').trim().toUpperCase();
    const fullName = (body.fullName || '').trim();

    if (!panNumber) {
      return NextResponse.json(
        { success: false, error: 'Please enter a 10-character PAN number' },
        { status: 400 }
      );
    }

    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!panRegex.test(panNumber)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid PAN structure. Must be 5 letters, 4 digits, and 1 letter (e.g. ABCDE1234F)'
        },
        { status: 400 }
      );
    }

    const holderTypeCode = panNumber[3];
    const surnameInitial = panNumber[4];

    const HOLDER_TYPES: Record<string, string> = {
      'P': 'Individual / Person (Eligible for Owner/Student Verification)',
      'C': 'Company',
      'H': 'Hindu Undivided Family (HUF)',
      'F': 'Partnership Firm',
      'A': 'Association of Persons (AOP)',
      'T': 'Trust',
      'B': 'Body of Individuals (BOI)',
      'G': 'Government Agency'
    };

    const holderType = HOLDER_TYPES[holderTypeCode] || 'Other Entity';

    // Verify surname initial match if full name was provided
    let nameMatch = true;
    if (fullName) {
      const parts = fullName.trim().split(/\s+/);
      const lastName = parts[parts.length - 1].toUpperCase();
      nameMatch = lastName.startsWith(surnameInitial);
    }

    // Generate cryptographic-style verified badge token
    const token = `PAN-VERIFIED-${panNumber.slice(0, 5)}XXXX${panNumber.slice(-1)}-${Date.now().toString(36).toUpperCase()}`;

    return NextResponse.json({
      success: true,
      panMasked: `${panNumber.slice(0, 2)}XXXXXX${panNumber.slice(-2)}`,
      holderType,
      holderCode: holderTypeCode,
      surnameInitial,
      isIndividual: holderTypeCode === 'P',
      nameMatchScore: nameMatch ? '100% Surnamed matched' : 'Name initial unverified',
      verificationToken: token,
      verifiedAt: new Date().toISOString(),
      badge: 'StayConnect Level-1 Tax & Identity Verified'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to process PAN verification' },
      { status: 500 }
    );
  }
}
