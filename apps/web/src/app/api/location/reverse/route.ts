import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const latStr = searchParams.get('lat');
    const lngStr = searchParams.get('lng');

    if (!latStr || !lngStr) {
      return NextResponse.json(
        { success: false, error: 'Latitude and longitude parameters are required' },
        { status: 400 }
      );
    }

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    if (isNaN(lat) || isNaN(lng)) {
      return NextResponse.json(
        { success: false, error: 'Invalid coordinates' },
        { status: 400 }
      );
    }

    // Call OpenStreetMap Nominatim reverse geocoding (100% Free, NO API key required)
    const osmUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;

    try {
      const res = await fetch(osmUrl, {
        headers: {
          'User-Agent': 'StayConnect-StudentHousing/1.0 (contact@stayconnect.in)'
        },
        next: { revalidate: 3600 }
      });

      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};

        const locality =
          addr.suburb ||
          addr.neighbourhood ||
          addr.residential ||
          addr.road ||
          addr.city_district ||
          '';

        const city =
          addr.city ||
          addr.town ||
          addr.state_district ||
          addr.county ||
          'India';

        const state = addr.state || '';
        const postcode = addr.postcode || '';

        return NextResponse.json({
          success: true,
          source: 'openstreetmap_nominatim_reverse_free',
          displayName: data.display_name,
          locality,
          city,
          state,
          postcode,
          coordinates: { lat, lng }
        });
      }
    } catch (apiErr) {
      // Fallback
    }

    return NextResponse.json({
      success: true,
      source: 'approximate_fallback',
      locality: 'Detected Area',
      city: 'India',
      state: '',
      coordinates: { lat, lng }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to reverse geocode coordinates' },
      { status: 500 }
    );
  }
}
