import { NextResponse } from 'next/server';
import {
  INDIA_STATES_AND_DISTRICTS,
  resolveStateCityCoords,
} from '@/data/india-states-districts';

export interface LocationItem {
  id: string;
  name: string;
  type: 'city' | 'locality' | 'college' | 'transit' | 'tech_park';
  city: string;
  state: string;
  lat: number;
  lng: number;
  subtitle: string;
  popularFor?: string;
  metroConnected?: boolean;
}

// Indian student & young renter hubs with colleges, transit and major student localities
export const POPULAR_INDIAN_LOCATIONS: LocationItem[] = [
  // Bhopal
  { id: 'bhopal-city', name: 'Bhopal', type: 'city', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2599, lng: 77.4126, subtitle: 'City of Lakes • MP Student Capital' },
  { id: 'bhopal-manit', name: 'MANIT Bhopal (Maulana Azad NIT)', type: 'college', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2167, lng: 77.4069, subtitle: 'Link Road No. 3 • Top Engineering Campus', popularFor: 'Engineering, B.Tech' },
  { id: 'bhopal-bu', name: 'Barkatullah University (BU)', type: 'college', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.1996, lng: 77.4485, subtitle: 'Hoshangabad Road • Main University Campus', popularFor: 'Arts, Science, Law' },
  { id: 'bhopal-aiims', name: 'AIIMS Bhopal', type: 'college', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2064, lng: 77.4589, subtitle: 'Saket Nagar • Medical & Nursing Institute', popularFor: 'MBBS, Medical' },
  { id: 'bhopal-iiit', name: 'IIIT Bhopal', type: 'college', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2167, lng: 77.4069, subtitle: 'MANIT Campus Transit', popularFor: 'IT & CS' },
  { id: 'bhopal-kolar', name: 'Kolar Road', type: 'locality', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.1785, lng: 77.4184, subtitle: 'Lalita Nagar, Sarvadhar • Student Hub with low rents', popularFor: 'Budget PGs & Food Mess' },
  { id: 'bhopal-bawadia', name: 'Bawadia Kalan', type: 'locality', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.1895, lng: 77.4412, subtitle: 'Near BU & AIIMS • Green Residential Colony', popularFor: 'Peaceful Student Flats' },
  { id: 'bhopal-mpnagar', name: 'MP Nagar (Zone 1 & 2)', type: 'locality', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2332, lng: 77.4343, subtitle: 'Coaching Hub • UPSC, GATE & Banking Institutes', popularFor: 'Coaching & Library Stays' },
  { id: 'bhopal-indrapuri', name: 'Indrapuri (BHEL)', type: 'locality', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2504, lng: 77.4722, subtitle: 'Near BHEL & LNCT • High Student Density', popularFor: 'Engineering Student PGs' },
  { id: 'bhopal-kamlapati', name: 'Rani Kamlapati Station', type: 'transit', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2128, lng: 77.4382, subtitle: 'Main Railway Station • Direct Auto & Metro Concourse' },

  // Bengaluru
  { id: 'blr-city', name: 'Bengaluru', type: 'city', city: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946, subtitle: 'Silicon Valley of India • Tech & University Hub' },
  { id: 'blr-christ', name: 'Christ University (Hosur Road Campus)', type: 'college', city: 'Bengaluru', state: 'Karnataka', lat: 12.9343, lng: 77.606, subtitle: 'Hosur Road • Near Dairy Circle', popularFor: 'Commerce, Arts, Law' },
  { id: 'blr-pes', name: 'PES University (RR Campus)', type: 'college', city: 'Bengaluru', state: 'Karnataka', lat: 12.9352, lng: 77.5348, subtitle: 'Outer Ring Road, Banashankari 3rd Stage', popularFor: 'Computer Science, Engineering' },
  { id: 'blr-iisc', name: 'Indian Institute of Science (IISc)', type: 'college', city: 'Bengaluru', state: 'Karnataka', lat: 13.0219, lng: 77.5671, subtitle: 'Malleswaram • Premier Research Institute' },
  { id: 'blr-koramangala', name: 'Koramangala (4th, 5th, 7th Block)', type: 'locality', city: 'Bengaluru', state: 'Karnataka', lat: 12.9352, lng: 77.6245, subtitle: 'Startups, Cafes, walking distance to Christ Univ', popularFor: 'Student PG & Flatshare' },
  { id: 'blr-hsr', name: 'HSR Layout (Sectors 1-7)', type: 'locality', city: 'Bengaluru', state: 'Karnataka', lat: 12.9121, lng: 77.6446, subtitle: 'Safe Tree-lined avenues • Near NIFT & Agara Lake', popularFor: 'Tech Interns & Design Students' },
  { id: 'blr-btm', name: 'BTM Layout (1st & 2nd Stage)', type: 'locality', city: 'Bengaluru', state: 'Karnataka', lat: 12.9166, lng: 77.6101, subtitle: 'Affordable Food Street, Central to Koramangala & JP Nagar', popularFor: 'Affordable Double & Triple Sharing' },
  { id: 'blr-electronic-city', name: 'Electronic City (Phase 1 & 2)', type: 'tech_park', city: 'Bengaluru', state: 'Karnataka', lat: 12.8399, lng: 77.677, subtitle: 'Near Symbiosis, IIITB, Infosys & Wipro Campuses' },

  // Delhi
  { id: 'del-city', name: 'Delhi', type: 'city', city: 'Delhi', state: 'Delhi', lat: 28.6139, lng: 77.209, subtitle: 'North Campus, Mukherjee Nagar, Laxmi Nagar, Green Park' },
  { id: 'del-kamla-nagar', name: 'Kamla Nagar (North Campus)', type: 'locality', city: 'Delhi', state: 'Delhi', lat: 28.6813, lng: 77.2045, subtitle: '600m from Vishwavidyalaya Metro • SRCC, Hindu, Miranda', popularFor: 'DU North Campus PGs' },
  { id: 'del-nirankari', name: 'Nirankari Colony (Mukherjee Nagar)', type: 'locality', city: 'Delhi', state: 'Delhi', lat: 28.7095, lng: 77.2112, subtitle: '900m from GTB Nagar Metro • UPSC & SSC Prep Hub', popularFor: 'Coaching & Student PGs' },
  { id: 'del-laxmi-nagar', name: 'Laxmi Nagar (Vikas Marg)', type: 'locality', city: 'Delhi', state: 'Delhi', lat: 28.6305, lng: 77.2772, subtitle: '400m from Laxmi Nagar Metro Gate 1 • CA Coaching Hub', popularFor: 'CA & Budget Hostels' },
  { id: 'del-green-park', name: 'Green Park & Hauz Khas', type: 'locality', city: 'Delhi', state: 'Delhi', lat: 28.5597, lng: 77.2068, subtitle: '500m from Green Park Metro Gate 2 • Near IIT Delhi', popularFor: 'Shared 2BHK Flats' },
  { id: 'del-du-north', name: 'Delhi University (North Campus)', type: 'college', city: 'Delhi', state: 'Delhi', lat: 28.6892, lng: 77.2106, subtitle: 'Vishwavidyalaya Metro • Hindu, Hansraj, Miranda House', popularFor: 'UG & PG Humanities/Commerce' },
  { id: 'del-vijay-nagar', name: 'Vijay Nagar & Hudson Lane', type: 'locality', city: 'Delhi', state: 'Delhi', lat: 28.6938, lng: 77.2041, subtitle: 'GTB Nagar Metro • Cafes & Flatshares', popularFor: 'DU Flatshares' },

  // Noida
  { id: 'noi-city', name: 'Noida', type: 'city', city: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lng: 77.3910, subtitle: 'Sector 125 & 126 (Amity), Sector 62, Sector 15 Metro' },
  { id: 'noi-sec126', name: 'Sector 126 (Amity University Gate 2)', type: 'college', city: 'Noida', state: 'Uttar Pradesh', lat: 28.5440, lng: 77.3331, subtitle: 'Opposite Amity Gate 2 • Walking distance PGs', popularFor: 'Amity University Stays' },
  { id: 'noi-sec125', name: 'Sector 125 (Near Logix Techno Park)', type: 'locality', city: 'Noida', state: 'Uttar Pradesh', lat: 28.5472, lng: 77.3304, subtitle: 'Near Amity & Logix Park • Girls & Co-ed Hostels', popularFor: 'Student Hostels & Interns' },
  { id: 'noi-sec62', name: 'Sector 62 (JSS Academy & IT Park)', type: 'tech_park', city: 'Noida', state: 'Uttar Pradesh', lat: 28.6279, lng: 77.3649, subtitle: '500m from Noida Electronic City Metro • Symbiosis & JSS', popularFor: 'Co-Living & Tech Interns' },
  { id: 'noi-sec15', name: 'Sector 15 (Blue Line Metro)', type: 'transit', city: 'Noida', state: 'Uttar Pradesh', lat: 28.5846, lng: 77.3116, subtitle: '350m from Sector 15 Metro • Direct Delhi connectivity', popularFor: '2BHK Shared Flats' },
  { id: 'noi-sec59', name: 'Sector 59 Metro Station', type: 'transit', city: 'Noida', state: 'Uttar Pradesh', lat: 28.6075, lng: 77.3724, subtitle: 'Blue Line • Easy commute to Sector 62 IT hub', popularFor: 'Flatshares' },

  // Pune
  { id: 'pun-city', name: 'Pune', type: 'city', city: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567, subtitle: 'Oxford of the East • Student & IT City' },
  { id: 'pun-symbiosis', name: 'Symbiosis International (Viman Nagar)', type: 'college', city: 'Pune', state: 'Maharashtra', lat: 18.5642, lng: 73.9135, subtitle: 'Viman Nagar • SCMS, SLS & SID' },
  { id: 'pun-coep', name: 'COEP Technological University', type: 'college', city: 'Pune', state: 'Maharashtra', lat: 18.5293, lng: 73.8565, subtitle: 'Shivajinagar • Historic Engineering College' },
  { id: 'pun-fc-road', name: 'FC Road & Fergusson College Area', type: 'locality', city: 'Pune', state: 'Maharashtra', lat: 18.5246, lng: 73.8415, subtitle: 'Deccan Gymkhana • Cultural & Student Heartland' },
  { id: 'pun-viman-nagar', name: 'Viman Nagar & Dutta Mandir', type: 'locality', city: 'Pune', state: 'Maharashtra', lat: 18.5679, lng: 73.9143, subtitle: 'Walking distance to Symbiosis • Safe night environment' },
  { id: 'pun-hinjewadi', name: 'Hinjewadi (Phase 1, 2, 3)', type: 'tech_park', city: 'Pune', state: 'Maharashtra', lat: 18.5913, lng: 73.7389, subtitle: 'Rajiv Gandhi Infotech Park • IIMS, Symbiosis Infotech' },

  // Hyderabad
  { id: 'hyd-city', name: 'Hyderabad', type: 'city', city: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867, subtitle: 'Cyberabad • IT & Central Universities' },
  { id: 'hyd-uoh', name: 'University of Hyderabad (HCU)', type: 'college', city: 'Hyderabad', state: 'Telangana', lat: 17.46, lng: 78.3312, subtitle: 'Gachibowli • Central University' },
  { id: 'hyd-madhapur', name: 'Madhapur & Ayyappa Society', type: 'locality', city: 'Hyderabad', state: 'Telangana', lat: 17.4483, lng: 78.3915, subtitle: 'HITEC City • Huge density of food courts & PGs' },
  { id: 'hyd-gachibowli', name: 'Gachibowli & Telecom Nagar', type: 'locality', city: 'Hyderabad', state: 'Telangana', lat: 17.4401, lng: 78.3489, subtitle: 'Near IIITH, ISB, HCU & Financial District' },

  // Mumbai
  { id: 'mum-city', name: 'Mumbai', type: 'city', city: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777, subtitle: 'Financial Capital • Top Colleges & Institutes' },
  { id: 'mum-iitb', name: 'IIT Bombay', type: 'college', city: 'Mumbai', state: 'Maharashtra', lat: 19.1334, lng: 72.9133, subtitle: 'Powai • Engineering & Research Hub' },
  { id: 'mum-powai', name: 'Powai (Hiranandani & IIT Market)', type: 'locality', city: 'Mumbai', state: 'Maharashtra', lat: 19.1176, lng: 72.906, subtitle: 'Student friendly around IIT Main Gate & Lake' }
];

// Calculate Haversine direct distance in kilometers
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q') || '').trim().toLowerCase();
    const city = (searchParams.get('city') || '').trim().toLowerCase();
    const latStr = searchParams.get('lat');
    const lngStr = searchParams.get('lng');
    const userLat = latStr ? parseFloat(latStr) : null;
    const userLng = lngStr ? parseFloat(lngStr) : null;

    // 1. City Locality Query: return all localities & colleges for a specific city
    if (city && !query) {
      const cityItems = POPULAR_INDIAN_LOCATIONS.filter(item => 
        item.city.toLowerCase() === city || item.name.toLowerCase().includes(city)
      );
      return NextResponse.json({
        success: true,
        source: 'city_index',
        city,
        results: cityItems
      });
    }

    // 2. Query search across curated Indian colleges, localities, transit points + all 28 States, 8 UTs & districts
    let localMatches = POPULAR_INDIAN_LOCATIONS.filter(item => {
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.city.toLowerCase().includes(query) ||
        item.state.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        (item.popularFor && item.popularFor.toLowerCase().includes(query))
      );
    });

    if (query) {
      for (const s of INDIA_STATES_AND_DISTRICTS) {
        const stateMatches = s.state.toLowerCase().includes(query) || s.capital.toLowerCase().includes(query);
        if (stateMatches && !localMatches.some((m) => m.name.toLowerCase() === s.capital.toLowerCase())) {
          const resolved = resolveStateCityCoords(s.capital) || resolveStateCityCoords(s.state);
          localMatches.push({
            id: `state-${s.code.toLowerCase()}`,
            name: s.capital,
            type: 'city',
            city: s.capital,
            state: s.state,
            lat: resolved?.coords[0] ?? 22.5,
            lng: resolved?.coords[1] ?? 78.96,
            subtitle: `${s.state} (${s.type === 'ut' ? 'Union Territory' : 'State'})`,
          });
        }
        for (const d of s.districts) {
          const cleanDistrict = d.split(' (')[0];
          if (d.toLowerCase().includes(query) && !localMatches.some((m) => m.name.toLowerCase() === cleanDistrict.toLowerCase())) {
            const resolved = resolveStateCityCoords(cleanDistrict) || resolveStateCityCoords(s.state);
            localMatches.push({
              id: `dist-${s.code.toLowerCase()}-${cleanDistrict.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
              name: cleanDistrict,
              type: 'city',
              city: cleanDistrict,
              state: s.state,
              lat: resolved?.coords[0] ?? 22.5,
              lng: resolved?.coords[1] ?? 78.96,
              subtitle: `District in ${s.state}`,
            });
          }
          if (localMatches.length >= 12) break;
        }
        if (localMatches.length >= 12) break;
      }
    }

    // If user passed coordinates, calculate distance for all matches
    if (userLat !== null && userLng !== null && !isNaN(userLat) && !isNaN(userLng)) {
      localMatches = localMatches.map(item => ({
        ...item,
        distanceKm: getDistanceKm(userLat, userLng, item.lat, item.lng)
      })).sort((a: any, b: any) => a.distanceKm - b.distanceKm);
    }

    // If we have strong local matches, return them immediately (super fast, 0ms latency)
    if (localMatches.length > 0) {
      return NextResponse.json({
        success: true,
        source: 'curated_indian_directory',
        total: localMatches.length,
        results: localMatches.slice(0, 10)
      });
    }

    // 3. Fallback to OpenStreetMap Nominatim for any specific colony, gali, or unlisted landmark in India
    if (query && query.length >= 3) {
      const osmUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        query + ', India'
      )}&format=json&addressdetails=1&limit=6&countrycodes=in`;

      try {
        const osmRes = await fetch(osmUrl, {
          headers: {
            'User-Agent': 'StayConnect-StudentHousing/1.0 (contact@stayconnect.in)'
          },
          next: { revalidate: 3600 } // cache for 1 hr
        });

        if (osmRes.ok) {
          const data = await osmRes.json();
          const osmResults: LocationItem[] = data.map((item: any) => {
            const addr = item.address || {};
            const cityName = addr.city || addr.town || addr.state_district || 'India';
            const stateName = addr.state || '';
            const lat = parseFloat(item.lat);
            const lon = parseFloat(item.lon);
            const dist = (userLat && userLng) ? getDistanceKm(userLat, userLng, lat, lon) : undefined;

            return {
              id: `osm-${item.place_id}`,
              name: item.name || item.display_name.split(',')[0],
              type: (item.type === 'university' || item.type === 'college') ? 'college' : 'locality',
              city: cityName,
              state: stateName,
              lat,
              lng: lon,
              subtitle: item.display_name.split(',').slice(1, 4).join(', ').trim(),
              distanceKm: dist
            };
          });

          return NextResponse.json({
            success: true,
            source: 'openstreetmap_nominatim_free',
            total: osmResults.length,
            results: osmResults
          });
        }
      } catch (osmErr) {
        // Fallback to top Indian hubs if external network fails
      }
    }

    // Default fallback
    return NextResponse.json({
      success: true,
      source: 'fallback',
      results: POPULAR_INDIAN_LOCATIONS.slice(0, 6)
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to process location search' },
      { status: 500 }
    );
  }
}
