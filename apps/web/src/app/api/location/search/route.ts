import { NextResponse } from "next/server";

// Fallback Indian student cities & top localities for instant sub-millisecond response
const POPULAR_INDIAN_LOCALITIES = [
  { name: "Kolar Road, Bhopal", city: "Bhopal", state: "Madhya Pradesh", lat: 23.1815, lng: 77.4241 },
  { name: "Bawadia Kalan, Bhopal", city: "Bhopal", state: "Madhya Pradesh", lat: 23.1952, lng: 77.4475 },
  { name: "MP Nagar Zone 1, Bhopal", city: "Bhopal", state: "Madhya Pradesh", lat: 23.2332, lng: 77.4343 },
  { name: "Koramangala, Bangalore", city: "Bangalore", state: "Karnataka", lat: 12.9352, lng: 77.6245 },
  { name: "HSR Layout, Bangalore", city: "Bangalore", state: "Karnataka", lat: 12.9121, lng: 77.6446 },
  { name: "Indiranagar, Bangalore", city: "Bangalore", state: "Karnataka", lat: 12.9784, lng: 77.6408 },
  { name: "Electronic City, Bangalore", city: "Bangalore", state: "Karnataka", lat: 12.8452, lng: 77.6602 },
  { name: "Powai, Mumbai", city: "Mumbai", state: "Maharashtra", lat: 19.1176, lng: 72.9060 },
  { name: "Andheri West, Mumbai", city: "Mumbai", state: "Maharashtra", lat: 19.1363, lng: 72.8277 },
  { name: "Hauz Khas, Delhi", city: "Delhi", state: "Delhi", lat: 28.5494, lng: 77.2001 },
  { name: "North Campus / GTB Nagar, Delhi", city: "Delhi", state: "Delhi", lat: 28.6974, lng: 77.2064 },
  { name: "Hinjewadi, Pune", city: "Pune", state: "Maharashtra", lat: 18.5913, lng: 73.7389 },
  { name: "Viman Nagar, Pune", city: "Pune", state: "Maharashtra", lat: 18.5679, lng: 73.9143 },
  { name: "Madhapur / HITEC City, Hyderabad", city: "Hyderabad", state: "Telangana", lat: 17.4483, lng: 78.3915 },
  { name: "Gachibowli, Hyderabad", city: "Hyderabad", state: "Telangana", lat: 17.4401, lng: 78.3489 },
  { name: "OMR Thoraipakkam, Chennai", city: "Chennai", state: "Tamil Nadu", lat: 12.9348, lng: 80.2312 },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().toLowerCase();

  if (!query || query.length < 2) {
    return NextResponse.json({
      success: true,
      source: "popular_defaults",
      results: POPULAR_INDIAN_LOCALITIES.slice(0, 6),
    });
  }

  // 1. First check popular local cache
  const localMatches = POPULAR_INDIAN_LOCALITIES.filter(
    (loc) =>
      loc.name.toLowerCase().includes(query) ||
      loc.city.toLowerCase().includes(query) ||
      loc.state.toLowerCase().includes(query)
  );

  // 2. Query free OpenStreetMap Nominatim API (100% Free, zero keys, country bounded to India)
  try {
    const osmUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query
    )}&format=json&addressdetails=1&countrycodes=in&limit=6`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2s timeout

    const res = await fetch(osmUrl, {
      headers: {
        "User-Agent": "StayConnect-OpenSource/1.0 (contact@stayconnect.in)",
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const osmResults = data.map((item: any) => ({
          name: item.display_name.split(",").slice(0, 3).join(","),
          city: item.address?.city || item.address?.town || item.address?.county || query,
          state: item.address?.state || "India",
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
        }));

        // Deduplicate and combine with local matches
        const combined = [...localMatches, ...osmResults].filter(
          (v, i, a) => a.findIndex((t) => t.name === v.name) === i
        );

        return NextResponse.json({
          success: true,
          source: "openstreetmap_nominatim_free",
          results: combined.slice(0, 8),
        });
      }
    }
  } catch {
    // If external OSM times out or is offline, seamlessly fall back to local database
  }

  return NextResponse.json({
    success: true,
    source: "local_cache_fallback",
    results: localMatches.length > 0 ? localMatches : POPULAR_INDIAN_LOCALITIES.slice(0, 5),
  });
}
