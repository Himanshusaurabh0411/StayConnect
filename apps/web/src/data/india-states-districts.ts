// Complete Authoritative Database of All 28 States and 8 Union Territories of India with District Lists

export interface StateDistrictData {
  state: string;
  code: string;
  type: 'state' | 'ut';
  capital: string;
  districts: string[];
  popularStudentHubs: string[];
}

export const INDIA_STATES_AND_DISTRICTS: StateDistrictData[] = [
  // ── 28 STATES ──
  {
    state: "Andhra Pradesh",
    code: "AP",
    type: "state",
    capital: "Amaravati",
    districts: [
      "Alluri Sitharama Raju", "Anakapalli", "Ananthapuramu", "Annamayya", "Bapatla", "Chittoor",
      "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur", "Kakinada", "Krishna",
      "Kurnool", "Nandyal", "NTR (Vijayawada)", "Palnadu", "Parvathipuram Manyam", "Prakasam",
      "Sri Potti Sriramulu Nellore", "Sri Sathya Sai", "Srikakulam", "Tirupati", "Visakhapatnam",
      "Vizianagaram", "West Godavari", "YSR Kadapa"
    ],
    popularStudentHubs: ["Visakhapatnam (AU, GITAM)", "Vijayawada (KLU, Siddhartha)", "Tirupati (SVU, IIT)"]
  },
  {
    state: "Arunachal Pradesh",
    code: "AR",
    type: "state",
    capital: "Itanagar",
    districts: [
      "Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Kamle", "Kra Daadi",
      "Kurung Kumey", "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley", "Lower Siang",
      "Lower Subansiri", "Namsai", "Pakke Kessang", "Papum Pare (Itanagar)", "Shi Yomi", "Siang",
      "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang"
    ],
    popularStudentHubs: ["Itanagar / Nirjuli (NERIST, Rajiv Gandhi University)"]
  },
  {
    state: "Assam",
    code: "AS",
    type: "state",
    capital: "Dispur",
    districts: [
      "Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo", "Chirang", "Darrang",
      "Dhemaji", "Dhubri", "Dibrugarh", "Dima Hasao", "Goalpara", "Golaghat", "Hailakandi", "Hojai",
      "Jorhat", "Kamrup Metropolitan (Guwahati)", "Kamrup", "Karbi Anglong", "Karimganj", "Kokrajhar",
      "Lakhimpur", "Majuli", "Morigaon", "Nagaon", "Nalbari", "Sivasagar", "Sonitpur",
      "South Salmara-Mankachar", "Tinsukia", "Udalguri", "West Karbi Anglong"
    ],
    popularStudentHubs: ["Guwahati (IIT Guwahati, Cotton University, Gauhati Univ)", "Silchar (NIT)", "Jorhat (JEC)"]
  },
  {
    state: "Bihar",
    code: "BR",
    type: "state",
    capital: "Patna",
    districts: [
      "Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar",
      "Darbhanga", "East Champaran (Motihari)", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur",
      "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger",
      "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur",
      "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali", "West Champaran"
    ],
    popularStudentHubs: ["Patna (Boring Road, Kankarbagh, NIT, IIT Patna, AIIMS)", "Muzaffarpur (MIT)", "Gaya (CUB)"]
  },
  {
    state: "Chhattisgarh",
    code: "CG",
    type: "state",
    capital: "Raipur",
    districts: [
      "Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur", "Dantewada",
      "Dhamtari", "Durg (Bhilai)", "Gariaband", "Gaurela-Pendra-Marwahi", "Janjgir-Champa", "Jashpur",
      "Kabirdham", "Kanker", "Khairagarh", "Kondagaon", "Korba", "Koriya", "Mahasamund", "Manendragarh",
      "Mohla-Manpur", "Raigarh", "Raipur", "Rajnandgaon", "Sarangarh", "Shakti", "Sukma", "Surajpur", "Surguja"
    ],
    popularStudentHubs: ["Raipur (NIT, AIIMS, HNLU)", "Bhilai / Durg (IIT Bhilai, Coaching Hub)", "Bilaspur (GGU)"]
  },
  {
    state: "Goa",
    code: "GA",
    type: "state",
    capital: "Panaji",
    districts: ["North Goa (Panaji, Mapusa)", "South Goa (Margao, Vasco)"],
    popularStudentHubs: ["Panaji (Goa University)", "Zuarinagar (BITS Pilani Goa)", "Ponda (NIT Goa)"]
  },
  {
    state: "Gujarat",
    code: "GJ",
    type: "state",
    capital: "Gandhinagar",
    districts: [
      "Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar", "Botad",
      "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar", "Gir Somnath", "Jamnagar",
      "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi", "Narmada", "Navsari", "Panchmahal",
      "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"
    ],
    popularStudentHubs: ["Ahmedabad (IIMA, NID, CEPT, Navrangpura)", "Gandhinagar (IITGN, DAIICT, PDPU)", "Vadodara (MSU)"]
  },
  {
    state: "Haryana",
    code: "HR",
    type: "state",
    capital: "Chandigarh",
    districts: [
      "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar", "Jhajjar",
      "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Nuh", "Palwal", "Panchkula",
      "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Yamunanagar"
    ],
    popularStudentHubs: ["Gurugram (Cyber City, Sector 14, Sector 56)", "Faridabad (JC Bose YMCA)", "Sonipat (Ashoka, Jindal)"]
  },
  {
    state: "Himachal Pradesh",
    code: "HP",
    type: "state",
    capital: "Shimla",
    districts: [
      "Bilaspur", "Chamba", "Hamirpur", "Kangra (Dharamshala)", "Kinnaur", "Kullu",
      "Lahaul and Spiti", "Mandi", "Shimla", "Sirmaur", "Solan", "Una"
    ],
    popularStudentHubs: ["Mandi (IIT Mandi)", "Hamirpur (NIT)", "Shimla (HPU)", "Solan (Jaypee, Shoolini)"]
  },
  {
    state: "Jharkhand",
    code: "JH",
    type: "state",
    capital: "Ranchi",
    districts: [
      "Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum (Jamshedpur)", "Garhwa",
      "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga",
      "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahebganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"
    ],
    popularStudentHubs: ["Ranchi (BIT Mesra, IIM, RIMS, Lalpur)", "Dhanbad (IIT ISM)", "Jamshedpur (XLRI, NIT)"]
  },
  {
    state: "Karnataka",
    code: "KA",
    type: "state",
    capital: "Bengaluru",
    districts: [
      "Bagalkote", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban", "Bidar", "Chamarajanagar",
      "Chikkaballapura", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada (Mangaluru)", "Davanagere",
      "Dharwad (Hubballi)", "Gadag", "Hassan", "Haveri", "Kalaburagi", "Kodagu (Madikeri)", "Kolar",
      "Koppal", "Mandya", "Mysuru", "Raichur", "Ramanagara", "Shivamogga", "Tumakuru", "Udupi",
      "Uttara Kannada", "Vijayanagara", "Yadgir"
    ],
    popularStudentHubs: ["Bengaluru Urban (Koramangala, HSR, BTM, Christ, PES, IISc)", "Mangaluru / Surathkal (NITK, Manipal)", "Mysuru (UoM)"]
  },
  {
    state: "Kerala",
    code: "KL",
    type: "state",
    capital: "Thiruvananthapuram",
    districts: [
      "Alappuzha", "Ernakulam (Kochi)", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam",
      "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"
    ],
    popularStudentHubs: ["Thiruvananthapuram (CET, IISER)", "Kochi (CUSAT, Kalamassery)", "Kozhikode (NIT Calicut, IIMK)"]
  },
  {
    state: "Madhya Pradesh",
    code: "MP",
    type: "state",
    capital: "Bhopal",
    districts: [
      "Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind",
      "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar", "Dindori",
      "Guna", "Gwalior", "Harda", "Hoshangabad (Narmadapuram)", "Indore", "Jabalpur", "Jhabua", "Katni",
      "Khandwa", "Khargone", "Maihar", "Mandla", "Mandsaur", "Morena", "Narsinghpur", "Neemuch",
      "Niwari", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni",
      "Shahdol", "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha"
    ],
    popularStudentHubs: ["Bhopal (MANIT, BU, AIIMS, Kolar, MP Nagar, Indrapuri)", "Indore (IIT, IIM, Bhanwarkua, Vijay Nagar)", "Gwalior (IITTM, ABV-IIITM)", "Jabalpur (IIITDM)"]
  },
  {
    state: "Maharashtra",
    code: "MH",
    type: "state",
    capital: "Mumbai",
    districts: [
      "Ahmednagar", "Akola", "Amravati", "Chhatrapati Sambhajinagar (Aurangabad)", "Beed", "Bhandara",
      "Buldhana", "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna",
      "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik",
      "Dharashiv (Osmanabad)", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara",
      "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"
    ],
    popularStudentHubs: ["Pune (Viman Nagar, FC Road, COEP, Symbiosis, Hinjewadi)", "Mumbai Suburban (Powai, Andheri, Vile Parle)", "Nagpur (VNIT, AIIMS)"]
  },
  {
    state: "Manipur",
    code: "MN",
    type: "state",
    capital: "Imphal",
    districts: [
      "Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam", "Kakching",
      "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"
    ],
    popularStudentHubs: ["Imphal (Manipur University, NIT Manipur, RIMS)"]
  },
  {
    state: "Meghalaya",
    code: "ML",
    type: "state",
    capital: "Shillong",
    districts: [
      "East Garo Hills", "East Jaintia Hills", "East Khasi Hills (Shillong)", "Eastern West Khasi Hills",
      "North Garo Hills", "Ri-Bhoi", "South Garo Hills", "South West Garo Hills", "South West Khasi Hills",
      "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"
    ],
    popularStudentHubs: ["Shillong (NEHU, IIM Shillong, NIT Meghalaya, Laitumkhrah)"]
  },
  {
    state: "Mizoram",
    code: "MZ",
    type: "state",
    capital: "Aizawl",
    districts: [
      "Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai",
      "Lunglei", "Mamit", "Saitual", "Serchhip", "Siaha"
    ],
    popularStudentHubs: ["Aizawl (Mizoram University, NIT Mizoram)"]
  },
  {
    state: "Nagaland",
    code: "NL",
    type: "state",
    capital: "Kohima",
    districts: [
      "Chumoukedima", "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon",
      "Niuland", "Noklak", "Peren", "Phek", "Shamator", "Tseminyu", "Tuensang", "Wokha", "Zunheboto"
    ],
    popularStudentHubs: ["Kohima / Dimapur (Nagaland University, NIT)"]
  },
  {
    state: "Odisha",
    code: "OD",
    type: "state",
    capital: "Bhubaneswar",
    districts: [
      "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh",
      "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi",
      "Kandhamal", "Kendrapara", "Kendujhar", "Khordha (Bhubaneswar)", "Koraput", "Malkangiri",
      "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh (Rourkela)"
    ],
    popularStudentHubs: ["Bhubaneswar (IIT, AIIMS, KIIT, SOA, Patia)", "Rourkela (NIT Rourkela)", "Cuttack (SCB, Ravenshaw)"]
  },
  {
    state: "Punjab",
    code: "PB",
    type: "state",
    capital: "Chandigarh",
    districts: [
      "Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka", "Ferozepur",
      "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana", "Malerkotla", "Mansa",
      "Moga", "Mohali (SAS Nagar)", "Muktsar", "Pathankot", "Patiala", "Rupnagar (Ropar)", "Sangrur",
      "Shaheed Bhagat Singh Nagar", "Tarn Taran"
    ],
    popularStudentHubs: ["Mohali (Plaksha, IISER, ISB)", "Rupnagar (IIT Ropar)", "Patiala (Thapar University)", "Jalandhar (NIT Jalandhar)"]
  },
  {
    state: "Rajasthan",
    code: "RJ",
    type: "state",
    capital: "Jaipur",
    districts: [
      "Ajmer", "Alwar", "Anupgarh", "Balotra", "Banswara", "Baran", "Barmer", "Beawar", "Bharatpur",
      "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Deeg", "Dholpur", "Didwana-Kuchaman",
      "Dudu", "Dungarpur", "Ganganagar", "Gangapurcity", "Hanumangarh", "Jaipur", "Jaipur Rural", "Jaisalmer",
      "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Jodhpur Rural", "Karauli", "Kekri", "Khairthal-Tijara",
      "Kota", "Kotputli-Behror", "Nagaur", "Neem Ka Thana", "Pali", "Phalodi", "Pratapgarh", "Rajsamand",
      "Salumbar", "Sanchore", "Sawai Madhopur", "Shahpura", "Sikar", "Sirohi", "Tonk", "Udaipur"
    ],
    popularStudentHubs: ["Kota (Vigyan Nagar, Talwandi, Landmark Coaching City)", "Jaipur (MNIT, Malviya Nagar, Jagatpura)", "Pilani (BITS Pilani)", "Jodhpur (IIT, AIIMS)"]
  },
  {
    state: "Sikkim",
    code: "SK",
    type: "state",
    capital: "Gangtok",
    districts: ["Gangtok", "Gyalshing", "Mangan", "Namchi", "Pakyong", "Soreng"],
    popularStudentHubs: ["Gangtok (Sikkim Manipal University, NIT Sikkim)"]
  },
  {
    state: "Tamil Nadu",
    code: "TN",
    type: "state",
    capital: "Chennai",
    districts: [
      "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul",
      "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai",
      "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris (Ooty)", "Perambalur", "Pudukkottai",
      "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi",
      "Tiruchirappalli (Trichy)", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai",
      "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"
    ],
    popularStudentHubs: ["Chennai (IIT Madras, Anna University, Guindy, OMR, Velachery)", "Trichy (NIT Trichy)", "Coimbatore (PSG, CIT)", "Vellore (VIT Main Campus)"]
  },
  {
    state: "Telangana",
    code: "TG",
    type: "state",
    capital: "Hyderabad",
    districts: [
      "Adilabad", "Bhadradri Kothagudem", "Hanamkonda", "Hyderabad", "Jagtial", "Jangaon",
      "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam",
      "Kumuram Bheem Asifabad", "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak",
      "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal",
      "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Rangareddy", "Sangareddy (IIT Hyderabad)",
      "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri"
    ],
    popularStudentHubs: ["Hyderabad (Madhapur, Gachibowli, Ameerpet, IIITH, UoH)", "Sangareddy (IIT Hyderabad, Kandi)", "Warangal (NIT Warangal)"]
  },
  {
    state: "Tripura",
    code: "TR",
    type: "state",
    capital: "Agartala",
    districts: ["Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura", "Unakoti", "West Tripura (Agartala)"],
    popularStudentHubs: ["Agartala (NIT Agartala, Tripura University)"]
  },
  {
    state: "Uttar Pradesh",
    code: "UP",
    type: "state",
    capital: "Lucknow",
    districts: [
      "Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya", "Azamgarh",
      "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki", "Bareilly", "Basti",
      "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli", "Chitrakoot", "Deoria", "Etah",
      "Etawah", "Farrukhabad", "Fatehpur", "Firozabad", "Gautam Buddha Nagar (Noida / Greater Noida)",
      "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur", "Hapur", "Hardoi", "Hathras", "Jalaun",
      "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat", "Kanpur Nagar", "Kasganj", "Kaushambi", "Kheri",
      "Kushinagar", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri", "Mathura", "Mau",
      "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh", "Prayagraj (Allahabad)",
      "Raebareli", "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar", "Shahjahanpur", "Shamli",
      "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra", "Sultanpur", "Unnao", "Varanasi"
    ],
    popularStudentHubs: ["Greater Noida / Noida (Knowledge Park 1-3, Amity)", "Kanpur (IIT Kanpur, HBTI)", "Varanasi (BHU, IIT BHU, Lanka)", "Prayagraj (MNNIT, Civil Lines)", "Lucknow (IIM, KGMU, Gomti Nagar)"]
  },
  {
    state: "Uttarakhand",
    code: "UK",
    type: "state",
    capital: "Dehradun",
    districts: [
      "Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar",
      "Nainital", "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal", "Udham Singh Nagar (Pantnagar)", "Uttarkashi"
    ],
    popularStudentHubs: ["Roorkee (IIT Roorkee)", "Dehradun (UPES, Graphic Era, Rajpur Rd)", "Pantnagar (GBPUAT)"]
  },
  {
    state: "West Bengal",
    code: "WB",
    type: "state",
    capital: "Kolkata",
    districts: [
      "Alipurduar", "Bankura", "Birbhum (Shantiniketan)", "Cooch Behar", "Dakshin Dinajpur",
      "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata",
      "Malda", "Murshidabad", "Nadia (Kalyani)", "North 24 Parganas (Salt Lake, Newtown)", "Paschim Bardhaman (Durgapur)",
      "Paschim Medinipur (Kharagpur)", "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas (Jadavpur)",
      "Uttar Dinajpur"
    ],
    popularStudentHubs: ["Kolkata (Salt Lake Sector 5, Jadavpur University, College Street)", "Kharagpur (IIT Kharagpur)", "Durgapur (NIT Durgapur)", "Shibpur (IIEST)"]
  },

  // ── 8 UNION TERRITORIES ──
  {
    state: "Andaman and Nicobar Islands",
    code: "AN",
    type: "ut",
    capital: "Port Blair",
    districts: ["Nicobar", "North and Middle Andaman", "South Andaman (Port Blair)"],
    popularStudentHubs: ["Port Blair (JNRM College, DBRAIT)"]
  },
  {
    state: "Chandigarh",
    code: "CH",
    type: "ut",
    capital: "Chandigarh",
    districts: ["Chandigarh"],
    popularStudentHubs: ["Chandigarh (Panjab University, Sector 14, Sector 15, PEC Sector 12)"]
  },
  {
    state: "Dadra and Nagar Haveli and Daman and Diu",
    code: "DH",
    type: "ut",
    capital: "Daman",
    districts: ["Dadra and Nagar Haveli (Silvassa)", "Daman", "Diu"],
    popularStudentHubs: ["Silvassa (Government Engineering College)", "Daman (Govt College)"]
  },
  {
    state: "Delhi (NCT)",
    code: "DL",
    type: "ut",
    capital: "New Delhi",
    districts: [
      "Central Delhi", "East Delhi", "New Delhi", "North Delhi (Kamla Nagar, DU)", "North East Delhi",
      "North West Delhi", "Shahdara", "South Delhi (Hauz Khas, IIT)", "South East Delhi (Jamia, Okhla)",
      "South West Delhi (Satya Niketan)", "West Delhi (Janakpuri, Rajouri)"
    ],
    popularStudentHubs: ["North Delhi (DU North Campus, Hudson Lane, Kamla Nagar)", "South Delhi (IIT Delhi, Hauz Khas, Satya Niketan)", "South East Delhi (Jamia Millia Islamia)"]
  },
  {
    state: "Jammu and Kashmir",
    code: "JK",
    type: "ut",
    capital: "Srinagar / Jammu",
    districts: [
      "Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kathua",
      "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri", "Ramban", "Reasi (SMVDU)",
      "Samba", "Shopian", "Srinagar (NIT)", "Udhampur"
    ],
    popularStudentHubs: ["Srinagar (NIT Srinagar, Kashmir University)", "Jammu (IIT Jammu, IIM Jammu)", "Katra (SMVDU)"]
  },
  {
    state: "Ladakh",
    code: "LA",
    type: "ut",
    capital: "Leh",
    districts: ["Leh", "Kargil"],
    popularStudentHubs: ["Leh (University of Ladakh, CIBS)"]
  },
  {
    state: "Lakshadweep",
    code: "LD",
    type: "ut",
    capital: "Kavaratti",
    districts: ["Lakshadweep (Kavaratti, Agatti, Andrott, Minicoy)"],
    popularStudentHubs: ["Kavaratti (Calicut University Center)"]
  },
  {
    state: "Puducherry",
    code: "PY",
    type: "ut",
    capital: "Pondicherry",
    districts: ["Karaikal", "Mahe", "Pondicherry", "Yanam"],
    popularStudentHubs: ["Pondicherry (Pondicherry University, JIPMER, Kalapet)", "Karaikal (NIT Puducherry)"]
  }
];

export const MAJOR_INDIAN_HUB_OPTIONS = [
  { id: "delhi", label: "Delhi" },
  { id: "noida", label: "Noida" },
  { id: "bhopal", label: "Bhopal" },
  { id: "bangalore", label: "Bangalore" },
  { id: "mumbai", label: "Mumbai" },
  { id: "pune", label: "Pune" },
  { id: "hyderabad", label: "Hyderabad" },
  { id: "chennai", label: "Chennai" },
  { id: "jaipur", label: "Jaipur" },
  { id: "lucknow", label: "Lucknow" },
  { id: "indore", label: "Indore" },
  { id: "patna", label: "Patna" },
  { id: "chandigarh", label: "Chandigarh" },
  { id: "kolkata", label: "Kolkata" },
  { id: "ahmedabad", label: "Ahmedabad" },
  { id: "kochi", label: "Kochi" },
  { id: "kota", label: "Kota" },
  { id: "bhubaneswar", label: "Bhubaneswar" },
  { id: "guwahati", label: "Guwahati" },
  { id: "dehradun", label: "Dehradun" },
] as const;

export const INDIA_STATE_AND_CITY_COORDS: Record<string, [number, number]> = {
  // Major Student & Metro Cities
  delhi: [28.6139, 77.209],
  "new delhi": [28.6139, 77.209],
  noida: [28.5355, 77.391],
  "greater noida": [28.4744, 77.504],
  gurgaon: [28.4595, 77.0266],
  gurugram: [28.4595, 77.0266],
  bhopal: [23.2599, 77.4126],
  indore: [22.7196, 75.8577],
  bangalore: [12.9716, 77.5946],
  bengaluru: [12.9716, 77.5946],
  mumbai: [19.076, 72.8777],
  pune: [18.5204, 73.8567],
  hyderabad: [17.385, 78.4867],
  chennai: [13.0827, 80.2707],
  jaipur: [26.9124, 75.7873],
  kota: [25.2138, 75.8648],
  lucknow: [26.8467, 80.9462],
  kanpur: [26.4499, 80.3319],
  varanasi: [25.3176, 82.9739],
  prayagraj: [25.4358, 81.8463],
  patna: [25.5941, 85.1376],
  chandigarh: [30.7333, 76.7794],
  kolkata: [22.5726, 88.3639],
  ahmedabad: [23.0225, 72.5714],
  surat: [21.1702, 72.8311],
  vadodara: [22.3072, 73.1812],
  kochi: [9.9312, 76.2673],
  thiruvananthapuram: [8.5241, 76.9366],
  coimbatore: [11.0168, 76.9558],
  nagpur: [21.1458, 79.0882],
  bhubaneswar: [20.2961, 85.8245],
  guwahati: [26.1445, 91.7362],
  dehradun: [30.3165, 78.0322],
  ranchi: [23.3441, 85.3096],
  raipur: [21.2514, 81.6296],
  visakhapatnam: [17.6868, 83.2185],
  vijayawada: [16.5062, 80.648],
  tirupati: [13.6288, 79.4192],
  // All 28 States & 8 Union Territories
  "andhra pradesh": [15.9129, 79.74],
  "arunachal pradesh": [27.0844, 93.6053],
  itanagar: [27.0844, 93.6053],
  assam: [26.2006, 92.9376],
  dispur: [26.1433, 91.7898],
  bihar: [25.0961, 85.3131],
  chhattisgarh: [21.2787, 81.8661],
  goa: [15.2993, 74.124],
  panaji: [15.4909, 73.8278],
  gujarat: [22.2587, 71.1924],
  gandhinagar: [23.2156, 72.6369],
  haryana: [29.0588, 76.0856],
  "himachal pradesh": [31.1048, 77.1734],
  shimla: [31.1048, 77.1734],
  jharkhand: [23.6102, 85.2799],
  karnataka: [15.3173, 75.7139],
  kerala: [10.8505, 76.2711],
  "madhya pradesh": [22.9734, 78.6569],
  maharashtra: [19.7515, 75.7139],
  manipur: [24.6637, 93.9063],
  imphal: [24.817, 93.9368],
  meghalaya: [25.467, 91.3662],
  shillong: [25.5788, 91.8933],
  mizoram: [23.1645, 92.9376],
  aizawl: [23.7271, 92.7176],
  nagaland: [26.1584, 94.5624],
  kohima: [25.6751, 94.1086],
  odisha: [20.9517, 85.0985],
  punjab: [31.1471, 75.3412],
  amritsar: [31.634, 74.8723],
  ludhiana: [30.901, 75.8573],
  rajasthan: [27.0238, 74.2179],
  sikkim: [27.533, 88.5122],
  gangtok: [27.3314, 88.6138],
  "tamil nadu": [11.1271, 78.6569],
  telangana: [18.1124, 79.0193],
  tripura: [23.9408, 91.9882],
  agartala: [23.8315, 91.2868],
  "uttar pradesh": [26.8467, 80.9462],
  uttarakhand: [30.0668, 79.0193],
  "west bengal": [22.9868, 87.855],
  "andaman and nicobar islands": [11.7401, 92.6586],
  "port blair": [11.6234, 92.7265],
  "dadra and nagar haveli and daman and diu": [20.3974, 72.8328],
  daman: [20.3974, 72.8328],
  "jammu and kashmir": [33.7782, 76.5762],
  srinagar: [34.0837, 74.7973],
  jammu: [32.7266, 74.857],
  ladakh: [34.1526, 77.577],
  leh: [34.1526, 77.577],
  lakshadweep: [10.5667, 72.6417],
  kavaratti: [10.5667, 72.6417],
  puducherry: [11.9416, 79.8083],
  pondicherry: [11.9416, 79.8083],
};

const CITY_TO_STATE_MAP: Record<string, string> = {
  delhi: "Delhi",
  noida: "Uttar Pradesh",
  bhopal: "Madhya Pradesh",
  bangalore: "Karnataka",
  bengaluru: "Karnataka",
  mumbai: "Maharashtra",
  pune: "Maharashtra",
  hyderabad: "Telangana",
  chennai: "Tamil Nadu",
};

export function getStateForCity(city: string): string | null {
  return CITY_TO_STATE_MAP[city.trim().toLowerCase()] || null;
}

export function resolveStateCityCoords(cityOrState?: string | null): { coords: [number, number]; isState: boolean } | null {
  if (!cityOrState) return null;
  const key = cityOrState.trim().toLowerCase();
  if (!key || key === "all") return null;

  if (INDIA_STATE_AND_CITY_COORDS[key]) {
    const isState = INDIA_STATES_AND_DISTRICTS.some(
      (s) => s.state.toLowerCase() === key && key !== "delhi" && key !== "chandigarh" && key !== "puducherry"
    );
    return { coords: INDIA_STATE_AND_CITY_COORDS[key], isState };
  }

  // Try matching any state or its capital or districts
  for (const s of INDIA_STATES_AND_DISTRICTS) {
    if (s.state.toLowerCase() === key || s.code.toLowerCase() === key) {
      const c = INDIA_STATE_AND_CITY_COORDS[s.state.toLowerCase()] || INDIA_STATE_AND_CITY_COORDS[s.capital.toLowerCase()];
      if (c) return { coords: c, isState: true };
    }
    if (s.capital.toLowerCase().includes(key) || s.districts.some((d) => d.toLowerCase().includes(key))) {
      const c = INDIA_STATE_AND_CITY_COORDS[s.capital.toLowerCase()] || INDIA_STATE_AND_CITY_COORDS[s.state.toLowerCase()];
      if (c) return { coords: c, isState: false };
    }
  }
  return null;
}

export function getAllIndianStates(): string[] {
  return INDIA_STATES_AND_DISTRICTS.map((s) => s.state);
}

export function getDistrictsByState(stateName: string): string[] {
  const match = INDIA_STATES_AND_DISTRICTS.find(
    (s) => s.state.toLowerCase() === stateName.trim().toLowerCase() || s.code.toLowerCase() === stateName.trim().toLowerCase()
  );
  return match ? match.districts : [];
}

export function searchDistrictsAcrossIndia(query: string) {
  const q = query.trim().toLowerCase();
  const results: { state: string; district: string; hubs?: string[] }[] = [];

  for (const s of INDIA_STATES_AND_DISTRICTS) {
    for (const d of s.districts) {
      if (d.toLowerCase().includes(q) || s.state.toLowerCase().includes(q)) {
        results.push({ state: s.state, district: d, hubs: s.popularStudentHubs });
      }
    }
  }

  return results.slice(0, 20);
}
