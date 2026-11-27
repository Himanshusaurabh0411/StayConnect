import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const latStr = searchParams.get('lat') || '23.2599'; // Default: Bhopal
    const lngStr = searchParams.get('lng') || '77.4126';

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    if (isNaN(lat) || isNaN(lng)) {
      return NextResponse.json(
        { success: false, error: 'Invalid latitude or longitude' },
        { status: 400 }
      );
    }

    // Open-Meteo API: 100% Free, NO API KEY required, open source meteorological data
    const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto`;

    try {
      const res = await fetch(openMeteoUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'StayConnect-India/1.0'
        },
        next: { revalidate: 1800 } // Cache 30 mins
      });

      if (res.ok) {
        const data = await res.json();
        const current = data.current || {};
        const temp = current.temperature_2m ?? 24;
        const feelsLike = current.apparent_temperature ?? temp;
        const humidity = current.relative_humidity_2m ?? 55;
        const precipitation = current.precipitation ?? 0;
        const weatherCode = current.weather_code ?? 0;

        // Interpret weather code
        let condition = 'Pleasant & Clear';
        let icon = '☀️';
        let walkabilityScore = 'Optimal (Great for walking/cycling)';

        if (precipitation > 2) {
          condition = 'Monsoon Rain';
          icon = '🌧️';
          walkabilityScore = 'Carry umbrella / use shared auto';
        } else if (temp > 35) {
          condition = 'Hot & Sunny';
          icon = '🌡️';
          walkabilityScore = 'Morning/Evening commute advised';
        } else if (temp < 14) {
          condition = 'Cool Winter Breeze';
          icon = '⛅';
          walkabilityScore = 'Pleasant walk to campus';
        } else if (weatherCode >= 1 && weatherCode <= 3) {
          condition = 'Partly Cloudy';
          icon = '🌤️';
          walkabilityScore = 'Optimal for walking';
        }

        return NextResponse.json({
          success: true,
          source: 'open_meteo_free_api',
          coordinates: { lat, lng },
          weather: {
            temperature: Math.round(temp),
            feelsLike: Math.round(feelsLike),
            humidity,
            precipitation,
            condition,
            icon,
            walkabilityScore
          }
        });
      }
    } catch (apiErr) {
      // Fallback
    }

    return NextResponse.json({
      success: true,
      source: 'seasonal_estimate_fallback',
      coordinates: { lat, lng },
      weather: {
        temperature: 25,
        feelsLike: 26,
        humidity: 50,
        precipitation: 0,
        condition: 'Clear & Pleasant',
        icon: '☀️',
        walkabilityScore: 'Optimal for walking to campus'
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch weather information' },
      { status: 500 }
    );
  }
}
