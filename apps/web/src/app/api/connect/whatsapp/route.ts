import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = (searchParams.get('phone') || '').replace(/[^0-9]/g, '');
    const propertyName = searchParams.get('property') || 'StayConnect Property';
    const locality = searchParams.get('locality') || '';
    const city = searchParams.get('city') || '';
    const studentName = searchParams.get('name') || 'a student';
    const college = searchParams.get('college') || '';
    const moveInDate = searchParams.get('date') || 'this month';

    if (!phone || phone.length < 10) {
      return NextResponse.json(
        { success: false, error: 'A valid 10-digit Indian mobile number is required' },
        { status: 400 }
      );
    }

    // Format clean 10-digit or 12-digit Indian number
    const targetNumber = phone.length === 10 ? `91${phone}` : phone;

    // Construct respectful, clear student inquiry message
    let message = `Namaste! I saw your property "${propertyName}" in ${locality}, ${city} on StayConnect.`;
    if (college) {
      message += ` I am studying at ${college}.`;
    }
    message += ` I am planning to move in around ${moveInDate}. Is a bed/room currently available for a visit?`;

    // Construct direct WhatsApp deep-link (100% Free, NO API KEY, opens natively in WhatsApp Web or Mobile)
    const waUrl = `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;

    return NextResponse.json({
      success: true,
      whatsappUrl: waUrl,
      formattedPhone: `+91 ${phone.slice(-10, -5)} ${phone.slice(-5)}`,
      prefilledMessage: message
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to generate WhatsApp connect link' },
      { status: 500 }
    );
  }
}
