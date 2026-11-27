import { NextResponse } from 'next/server';

export interface CollegeInfo {
  id: string;
  name: string;
  shortName: string;
  type: 'Central University' | 'NIT' | 'IIT' | 'State University' | 'Medical' | 'Private' | 'Institute';
  city: string;
  state: string;
  lat: number;
  lng: number;
  established: number;
  popularStreams: string[];
  nearbyStudentHubs: string[];
}

export const INDIAN_COLLEGES_DIRECTORY: CollegeInfo[] = [
  // Bhopal & Madhya Pradesh
  {
    id: 'bhopal-manit',
    name: 'Maulana Azad National Institute of Technology (MANIT)',
    shortName: 'MANIT Bhopal',
    type: 'NIT',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    lat: 23.2167,
    lng: 77.4069,
    established: 1960,
    popularStreams: ['B.Tech Engineering', 'M.Tech', 'MCA', 'B.Arch', 'MBA'],
    nearbyStudentHubs: ['Link Road 3', 'Kolar Road', 'Nehru Nagar', 'Mata Mandir']
  },
  {
    id: 'bhopal-bu',
    name: 'Barkatullah University (BU)',
    shortName: 'BU Bhopal',
    type: 'State University',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    lat: 23.1996,
    lng: 77.4485,
    established: 1970,
    popularStreams: ['Law', 'Arts & Humanities', 'Commerce', 'B.Sc Science', 'Management'],
    nearbyStudentHubs: ['Hoshangabad Road', 'Bawadia Kalan', 'Surendra Place', 'Vidya Nagar']
  },
  {
    id: 'bhopal-aiims',
    name: 'All India Institute of Medical Sciences (AIIMS Bhopal)',
    shortName: 'AIIMS Bhopal',
    type: 'Medical',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    lat: 23.2064,
    lng: 77.4589,
    established: 2012,
    popularStreams: ['MBBS', 'MD / MS', 'B.Sc Nursing', 'Paramedical'],
    nearbyStudentHubs: ['Saket Nagar', 'Alkapuri', 'Barkatullah Campus Area', 'Bagsewaniya']
  },
  {
    id: 'bhopal-iiit',
    name: 'Indian Institute of Information Technology (IIIT Bhopal)',
    shortName: 'IIIT Bhopal',
    type: 'Institute',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    lat: 23.2167,
    lng: 77.4069,
    established: 2017,
    popularStreams: ['Computer Science', 'Information Technology', 'ECE'],
    nearbyStudentHubs: ['MANIT Campus Area', 'Kolar Road', 'Kamla Nagar']
  },
  {
    id: 'bhopal-lnct',
    name: 'Lakshmi Narain College of Technology (LNCT)',
    shortName: 'LNCT Bhopal',
    type: 'Private',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    lat: 23.2678,
    lng: 77.4795,
    established: 1994,
    popularStreams: ['Engineering', 'Pharmacy', 'Management'],
    nearbyStudentHubs: ['Indrapuri', 'Kalpana Nagar', 'Ayodhya Bypass']
  },

  // Bengaluru & Karnataka
  {
    id: 'blr-christ',
    name: 'Christ University (Deemed to be University)',
    shortName: 'Christ University',
    type: 'Private',
    city: 'Bengaluru',
    state: 'Karnataka',
    lat: 12.9343,
    lng: 77.606,
    established: 1969,
    popularStreams: ['BBA / MBA', 'Commerce', 'Psychology', 'Law', 'Computer Science'],
    nearbyStudentHubs: ['Hosur Road', 'Dairy Circle', 'Koramangala 1st & 7th Block', 'Tavarekere', 'SG Palya', 'BTM Layout']
  },
  {
    id: 'blr-pes',
    name: 'PES University (RR Campus)',
    shortName: 'PES University',
    type: 'Private',
    city: 'Bengaluru',
    state: 'Karnataka',
    lat: 12.9352,
    lng: 77.5348,
    established: 1972,
    popularStreams: ['Computer Science', 'AI & Data Science', 'Biotechnology', 'B.Des'],
    nearbyStudentHubs: ['Banashankari 3rd Stage', 'Girinagar', 'Outer Ring Road', 'Nayandahalli']
  },
  {
    id: 'blr-iisc',
    name: 'Indian Institute of Science (IISc)',
    shortName: 'IISc Bangalore',
    type: 'Institute',
    city: 'Bengaluru',
    state: 'Karnataka',
    lat: 13.0219,
    lng: 77.5671,
    established: 1909,
    popularStreams: ['Science & Research', 'M.Tech', 'Ph.D', 'Integrated B.Sc'],
    nearbyStudentHubs: ['Malleswaram', 'Yeshwanthpur', 'Sadashivanagar', 'Mathikere']
  },
  {
    id: 'blr-nift',
    name: 'National Institute of Fashion Technology (NIFT)',
    shortName: 'NIFT Bangalore',
    type: 'Institute',
    city: 'Bengaluru',
    state: 'Karnataka',
    lat: 12.9121,
    lng: 77.6446,
    established: 1997,
    popularStreams: ['Fashion Design', 'Textile Design', 'Fashion Communication'],
    nearbyStudentHubs: ['HSR Layout Sector 1 & 2', 'Agara Lake', 'Sector 4']
  },

  // Delhi NCR
  {
    id: 'del-du-north',
    name: 'University of Delhi (DU North Campus)',
    shortName: 'DU North Campus',
    type: 'Central University',
    city: 'Delhi',
    state: 'Delhi',
    lat: 28.6892,
    lng: 77.2106,
    established: 1922,
    popularStreams: ['SRCC Commerce', 'Hindu College Arts/Science', 'Hansraj', 'Miranda House', 'St. Stephen’s'],
    nearbyStudentHubs: ['Kamla Nagar', 'Hudson Lane', 'Vijay Nagar', 'Roop Nagar', 'Malka Ganj']
  },
  {
    id: 'del-du-south',
    name: 'University of Delhi (DU South Campus)',
    shortName: 'DU South Campus',
    type: 'Central University',
    city: 'Delhi',
    state: 'Delhi',
    lat: 28.5861,
    lng: 77.1654,
    established: 1973,
    popularStreams: ['Venkateswara College', 'Aryabhatta', 'RLAC', 'Motilal Nehru', 'Arts & Social Science'],
    nearbyStudentHubs: ['Satya Niketan', 'Moti Bagh', 'Chanakyapuri', 'RK Puram']
  },
  {
    id: 'del-iit',
    name: 'Indian Institute of Technology Delhi (IIT Delhi)',
    shortName: 'IIT Delhi',
    type: 'IIT',
    city: 'Delhi',
    state: 'Delhi',
    lat: 28.545,
    lng: 77.1926,
    established: 1961,
    popularStreams: ['B.Tech Engineering', 'M.Tech', 'MBA', 'Design', 'Ph.D'],
    nearbyStudentHubs: ['Hauz Khas', 'SDA Market', 'Katwaria Sarai', 'Ber Sarai', 'Jia Sarai']
  },

  // Pune
  {
    id: 'pun-symbiosis',
    name: 'Symbiosis International University (Viman Nagar)',
    shortName: 'Symbiosis Pune',
    type: 'Private',
    city: 'Pune',
    state: 'Maharashtra',
    lat: 18.5642,
    lng: 73.9135,
    established: 1971,
    popularStreams: ['SCMS BBA', 'SLS Law', 'SID Design', 'SSLA Liberal Arts'],
    nearbyStudentHubs: ['Viman Nagar', 'Kalyani Nagar', 'Tingre Nagar', 'Vadgaon Sheri']
  },
  {
    id: 'pun-coep',
    name: 'COEP Technological University',
    shortName: 'COEP Pune',
    type: 'State University',
    city: 'Pune',
    state: 'Maharashtra',
    lat: 18.5293,
    lng: 73.8565,
    established: 1854,
    popularStreams: ['Civil', 'Mechanical', 'Computer Engineering', 'E&TC'],
    nearbyStudentHubs: ['Shivajinagar', 'FC Road', 'JM Road', 'Wakadewadi']
  },
  {
    id: 'pun-fergusson',
    name: 'Fergusson College (Autonomous)',
    shortName: 'Fergusson College',
    type: 'Institute',
    city: 'Pune',
    state: 'Maharashtra',
    lat: 18.5246,
    lng: 73.8415,
    established: 1885,
    popularStreams: ['Arts', 'Science', 'Economics', 'Psychology'],
    nearbyStudentHubs: ['FC Road', 'Deccan Gymkhana', 'Model Colony', 'Senapati Bapat Road']
  },

  // Hyderabad
  {
    id: 'hyd-iiit',
    name: 'International Institute of Information Technology (IIIT Hyderabad)',
    shortName: 'IIIT Hyderabad',
    type: 'Institute',
    city: 'Hyderabad',
    state: 'Telangana',
    lat: 17.4455,
    lng: 78.3489,
    established: 1998,
    popularStreams: ['Computer Science', 'AI/ML', 'Computational Linguistics'],
    nearbyStudentHubs: ['Gachibowli', 'Telecom Nagar', 'Madhapur', 'Kondapur']
  },
  {
    id: 'hyd-uoh',
    name: 'University of Hyderabad (Central University)',
    shortName: 'HCU Hyderabad',
    type: 'Central University',
    city: 'Hyderabad',
    state: 'Telangana',
    lat: 17.46,
    lng: 78.3312,
    established: 1974,
    popularStreams: ['Sciences', 'Humanities', 'Social Sciences', 'Management'],
    nearbyStudentHubs: ['Gachibowli', 'Lingampally', 'Nallagandla', 'BHEL Township']
  },

  // Mumbai
  {
    id: 'mum-iitb',
    name: 'Indian Institute of Technology Bombay (IIT Bombay)',
    shortName: 'IIT Bombay',
    type: 'IIT',
    city: 'Mumbai',
    state: 'Maharashtra',
    lat: 19.1334,
    lng: 72.9133,
    established: 1958,
    popularStreams: ['Computer Science', 'Electrical', 'Mechanical', 'Aerospace', 'Design IDC'],
    nearbyStudentHubs: ['Powai', 'Hiranandani Gardens', 'Kanjurmarg West', 'IIT Main Gate']
  }
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q') || '').trim().toLowerCase();
    const city = (searchParams.get('city') || '').trim().toLowerCase();

    let results = INDIAN_COLLEGES_DIRECTORY;

    if (city && city !== 'all') {
      results = results.filter(
        (c) => c.city.toLowerCase() === city || c.state.toLowerCase() === city
      );
    }

    if (query) {
      results = results.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.shortName.toLowerCase().includes(query) ||
          c.city.toLowerCase().includes(query) ||
          c.type.toLowerCase().includes(query) ||
          c.popularStreams.some((s) => s.toLowerCase().includes(query)) ||
          c.nearbyStudentHubs.some((h) => h.toLowerCase().includes(query))
      );
    }

    return NextResponse.json({
      success: true,
      source: 'indian_colleges_database',
      total: results.length,
      colleges: results
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to search colleges' },
      { status: 500 }
    );
  }
}
