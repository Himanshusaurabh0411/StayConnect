import { NextResponse } from 'next/server';

// Local cache of top student locality pincodes for instant response (<5ms)
const POPULAR_PINCODES: Record<string, { city: string; district: string; state: string; locality: string }> = {
  // Bhopal
  '462003': { city: 'Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', locality: 'MANIT, Link Road 3' },
  '462016': { city: 'Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', locality: 'MP Nagar, Zone 1 & 2' },
  '462026': { city: 'Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', locality: 'Barkatullah University, Hoshangabad Rd' },
  '462042': { city: 'Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', locality: 'Kolar Road, Lalita Nagar' },
  '462021': { city: 'Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', locality: 'Indrapuri, BHEL' },
  '462023': { city: 'Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', locality: 'Ayodhya Bypass, Piplani' },
  // Bengaluru
  '560034': { city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', locality: 'Koramangala 4th & 5th Block' },
  '560095': { city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', locality: 'Koramangala 8th Block, Sony World' },
  '560102': { city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', locality: 'HSR Layout Sectors 1-7' },
  '560068': { city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', locality: 'BTM Layout 1st & 2nd Stage' },
  '560029': { city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', locality: 'Dairy Circle, Christ University' },
  '560100': { city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', locality: 'Electronic City Phase 1' },
  // Delhi NCR
  '110007': { city: 'Delhi', district: 'North Delhi', state: 'Delhi', locality: 'Kamla Nagar, DU North Campus' },
  '110009': { city: 'Delhi', district: 'North Delhi', state: 'Delhi', locality: 'Mukherjee Nagar, Hudson Lane' },
  '110021': { city: 'Delhi', district: 'South West Delhi', state: 'Delhi', locality: 'Satya Niketan, DU South Campus' },
  '110016': { city: 'Delhi', district: 'South Delhi', state: 'Delhi', locality: 'Hauz Khas, IIT Delhi' },
  // Pune
  '411014': { city: 'Pune', district: 'Pune', state: 'Maharashtra', locality: 'Viman Nagar, Symbiosis Campus' },
  '411004': { city: 'Pune', district: 'Pune', state: 'Maharashtra', locality: 'FC Road, Deccan Gymkhana' },
  '411005': { city: 'Pune', district: 'Pune', state: 'Maharashtra', locality: 'Shivajinagar, COEP' },
  '411057': { city: 'Pune', district: 'Pune', state: 'Maharashtra', locality: 'Hinjewadi Phase 1 & 2' },
  // Hyderabad
  '500081': { city: 'Hyderabad', district: 'Hyderabad', state: 'Telangana', locality: 'Madhapur, HITEC City' },
  '500032': { city: 'Hyderabad', district: 'Hyderabad', state: 'Telangana', locality: 'Gachibowli, IIITH' }
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pincode = (searchParams.get('pincode') || '').trim();

    if (!pincode || !/^\d{6}$/.test(pincode)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid 6-digit Indian PIN code' },
        { status: 400 }
      );
    }

    // 1. Check instant local cache
    if (POPULAR_PINCODES[pincode]) {
      const match = POPULAR_PINCODES[pincode];
      return NextResponse.json({
        success: true,
        source: 'local_student_hub_cache',
        pincode,
        city: match.city,
        district: match.district,
        state: match.state,
        locality: match.locality,
        offices: [
          {
            name: match.locality,
            district: match.district,
            state: match.state
          }
        ]
      });
    }

    // 2. Query official free India Post Pincode API (api.postalpincode.in) - 100% Free, NO API key
    try {
      const apiRes = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'StayConnect-India/1.0'
        },
        next: { revalidate: 86400 } // Cache 24 hours
      });

      if (apiRes.ok) {
        const data = await apiRes.json();
        if (Array.isArray(data) && data[0]?.Status === 'Success' && data[0].PostOffice?.length > 0) {
          const offices = data[0].PostOffice;
          const primary = offices[0];

          return NextResponse.json({
            success: true,
            source: 'india_post_official_free_api',
            pincode,
            city: primary.District || primary.Division || 'India',
            district: primary.District || '',
            state: primary.State || '',
            locality: primary.Name || '',
            offices: offices.map((o: any) => ({
              name: o.Name,
              block: o.Block,
              district: o.District,
              state: o.State
            }))
          });
        }
      }
    } catch (fetchErr) {
      // Fallback
    }

    return NextResponse.json(
      { success: false, error: `No postal records found for PIN code ${pincode}` },
      { status: 404 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to look up PIN code' },
      { status: 500 }
    );
  }
}
