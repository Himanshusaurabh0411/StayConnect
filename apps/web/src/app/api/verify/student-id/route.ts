import { NextResponse } from 'next/server';

// List of supported Indian higher education academic domains
const VALID_EDU_DOMAINS = [
  'ac.in',
  'edu.in',
  'res.in',
  'edu',
  'manit.ac.in',
  'christuniversity.in',
  'du.ac.in',
  'iitd.ac.in',
  'iitb.ac.in',
  'pes.edu',
  'symbiosis.ac.in',
  'bu.ac.in',
  'aiimsbhopal.edu.in'
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = body.action || 'submit_email'; // 'submit_email' | 'verify_otp' | 'upload_card'
    const email = (body.email || '').trim().toLowerCase();
    const collegeName = (body.collegeName || '').trim();
    const studentName = (body.studentName || '').trim();
    const otp = (body.otp || '').trim();

    if (action === 'submit_email') {
      if (!email || !email.includes('@')) {
        return NextResponse.json(
          { success: false, error: 'Please enter a valid student email address' },
          { status: 400 }
        );
      }

      const domain = email.split('@')[1];
      const isAcademic = VALID_EDU_DOMAINS.some(
        (valid) => domain === valid || domain.endsWith('.' + valid)
      );

      // In production/demo, dispatch instant test OTP
      return NextResponse.json({
        success: true,
        action: 'otp_dispatched',
        emailMasked: email.replace(/^(.)(.*)(@.*)$/, '$1***$3'),
        isAcademicDomain: isAcademic,
        domainMessage: isAcademic
          ? 'Recognized Indian Higher Education Academic Domain'
          : 'Standard Student Email (Card upload may be requested)',
        testOtp: '123456',
        expiresInSeconds: 300
      });
    }

    if (action === 'verify_otp') {
      if (otp !== '123456') {
        return NextResponse.json(
          { success: false, error: 'Invalid verification code. Please enter 123456' },
          { status: 400 }
        );
      }

      const residentId = `STU-${Math.floor(100000 + Math.random() * 900000)}`;

      return NextResponse.json({
        success: true,
        action: 'verified',
        residentId,
        studentName: studentName || 'Verified Student Member',
        college: collegeName || 'Affiliated Indian College / University',
        badge: 'Verified Student Resident',
        badgeLevel: 'Tier 1 Student ID Verified',
        verifiedAt: new Date().toISOString()
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action requested' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to process Student ID verification' },
      { status: 500 }
    );
  }
}
