import { DEMO_PROPERTIES } from "@/data/demo-data";
import type { PropertyCardData } from "@/data/types";

export interface ParsedSearchCriteria {
  city?: string;
  locality?: string;
  maxBudget?: number;
  minBudget?: number;
  propertyType?: string;
  roomType?: string;
  foodIncluded?: boolean;
  hasAC?: boolean;
  zeroDeposit?: boolean;
  genderPreference?: "female" | "male" | "any";
  studentFriendly?: boolean;
}

export interface AISearchResult {
  property: PropertyCardData;
  matchScore: number;
  matchReasons: string[];
  highlights: string[];
}

export interface AIResponse {
  summary: string;
  criteria: ParsedSearchCriteria;
  results: AISearchResult[];
  suggestedFollowUps: string[];
}

export function parseQueryWithAI(query: string): ParsedSearchCriteria {
  const q = query.toLowerCase();
  const criteria: ParsedSearchCriteria = {};

  // 1. Detect City
  if (q.includes("bhopal")) criteria.city = "bhopal";
  else if (q.includes("bangalore") || q.includes("bengaluru") || q.includes("blr")) criteria.city = "bangalore";
  else if (q.includes("delhi") || q.includes("ncr") || q.includes("gurgaon") || q.includes("noida")) criteria.city = "delhi";
  else if (q.includes("mumbai") || q.includes("bombay")) criteria.city = "mumbai";
  else if (q.includes("pune")) criteria.city = "pune";
  else if (q.includes("hyderabad") || q.includes("hyd")) criteria.city = "hyderabad";

  // 2. Detect Localities / Campuses
  if (q.includes("manit") || q.includes("kolar") || q.includes("mp nagar") || q.includes("indrapuri") || q.includes("arera") || q.includes("aiims")) {
    if (q.includes("manit")) criteria.locality = "MANIT Campus";
    else if (q.includes("kolar")) criteria.locality = "Kolar Road";
    else if (q.includes("mp nagar")) criteria.locality = "MP Nagar";
    else if (q.includes("indrapuri")) criteria.locality = "Indrapuri";
    if (!criteria.city) criteria.city = "bhopal";
  } else if (q.includes("koramangala") || q.includes("hsr") || q.includes("indiranagar") || q.includes("whitefield") || q.includes("manyata") || q.includes("christ")) {
    if (q.includes("koramangala")) criteria.locality = "Koramangala";
    else if (q.includes("hsr")) criteria.locality = "HSR Layout";
    else if (q.includes("manyata")) criteria.locality = "Manyata Tech Park";
    else if (q.includes("christ")) criteria.locality = "Christ University";
    if (!criteria.city) criteria.city = "bangalore";
  } else if (q.includes("north campus") || q.includes("kamla nagar") || q.includes("hudson lane") || q.includes("satya niketan") || q.includes("srcc")) {
    criteria.locality = "North Campus";
    if (!criteria.city) criteria.city = "delhi";
  }

  // 3. Detect Budget (Numbers with "k", "thousand", "under", "below", "max")
  const kMatch = q.match(/(?:under|below|max|upto|budget|around)?\s*(?:₹|rs\.?|inr)?\s*(\d+)\s*(?:k|thousand)/);
  if (kMatch && kMatch[1]) {
    criteria.maxBudget = parseInt(kMatch[1], 10) * 1000;
  } else {
    const rawNumMatch = q.match(/(?:under|below|max|upto|budget)\s*(?:₹|rs\.?|inr)?\s*(\d{4,6})/);
    if (rawNumMatch && rawNumMatch[1]) {
      criteria.maxBudget = parseInt(rawNumMatch[1], 10);
    }
  }

  // 4. Detect Food / Meals
  if (q.includes("food") || q.includes("meal") || q.includes("khana") || q.includes("mess") || q.includes("tiffin")) {
    criteria.foodIncluded = true;
  }

  // 5. Detect AC / Air Conditioning
  if (q.includes(" ac") || q.includes("ac ") || q.includes("air condition") || q.includes("cooler")) {
    criteria.hasAC = true;
  }

  // 6. Detect Room Types
  if (q.includes("single") || q.includes("private room") || q.includes("1 bed") || q.includes("no sharing")) {
    criteria.roomType = "single";
  } else if (q.includes("double") || q.includes("twin") || q.includes("2 sharing")) {
    criteria.roomType = "double";
  } else if (q.includes("flat") || q.includes("apartment") || q.includes("1bhk") || q.includes("2bhk")) {
    criteria.propertyType = "flat";
  } else if (q.includes("coliving") || q.includes("studio")) {
    criteria.propertyType = "coliving";
  } else if (q.includes("pg") || q.includes("hostel")) {
    criteria.propertyType = "pg";
  }

  // 7. Detect Zero Deposit
  if (q.includes("zero deposit") || q.includes("no deposit") || q.includes("without deposit") || q.includes("low deposit")) {
    criteria.zeroDeposit = true;
  }

  // 8. Detect Gender
  if (q.includes("girl") || q.includes("female") || q.includes("women") || q.includes("ladies")) {
    criteria.genderPreference = "female";
  } else if (q.includes("boy") || q.includes("male") || q.includes("men")) {
    criteria.genderPreference = "male";
  }

  // 9. Student Friendly
  if (q.includes("student") || q.includes("college") || q.includes("university") || q.includes("campus") || q.includes("exam")) {
    criteria.studentFriendly = true;
  }

  return criteria;
}

export function searchPropertiesWithAI(query: string): AIResponse {
  const criteria = parseQueryWithAI(query);
  const qLower = query.toLowerCase();

  // Score each demo property against criteria
  const scored = DEMO_PROPERTIES.map((prop) => {
    let score = 70;
    const matchReasons: string[] = [];
    const highlights: string[] = [];

    // City match (+20)
    if (criteria.city) {
      if (prop.city.toLowerCase() === criteria.city) {
        score += 20;
        matchReasons.push(`Located in ${prop.city}`);
      } else {
        score -= 40; // Penalize wrong city heavily
      }
    }

    // Locality match (+15)
    if (criteria.locality) {
      if (
        prop.locality.toLowerCase().includes(criteria.locality.toLowerCase()) ||
        (prop.description && prop.description.toLowerCase().includes(criteria.locality.toLowerCase()))
      ) {
        score += 15;
        matchReasons.push(`Direct walking distance to ${criteria.locality}`);
      }
    }

    // Budget check
    if (criteria.maxBudget) {
      if (prop.monthlyRentMin <= criteria.maxBudget) {
        score += 15;
        matchReasons.push(`Fits within your budget of ₹${criteria.maxBudget.toLocaleString("en-IN")}/mo`);
      } else if (prop.monthlyRentMin <= criteria.maxBudget + 1500) {
        score += 5;
      } else {
        score -= 25;
      }
    }

    // Food match
    if (criteria.foodIncluded) {
      if (prop.hasFood) {
        score += 15;
        matchReasons.push("3 daily meals included in rent");
        highlights.push("Meals Included");
      } else {
        score -= 10;
      }
    }

    // Room type match
    if (criteria.roomType === "single") {
      if (prop.roomTypes.includes("single")) {
        score += 12;
        matchReasons.push("Private single occupancy available");
        highlights.push("Single Room Available");
      }
    }

    // Zero deposit match
    if (criteria.zeroDeposit) {
      if (prop.securityDeposit <= prop.monthlyRentMin) {
        score += 12;
        matchReasons.push("Low/Zero security deposit terms");
        highlights.push("Low Deposit");
      }
    }

    // Gender filter
    if (criteria.genderPreference) {
      if (prop.genderPreference === criteria.genderPreference || prop.genderPreference === "any") {
        score += 10;
        matchReasons.push(`${criteria.genderPreference === "female" ? "Girls" : "Boys"} PG / Student verified`);
      } else {
        score -= 50; // Wrong gender
      }
    }

    // Keyword relevance in name or description
    const keywords = qLower.split(/\s+/).filter((w) => w.length > 3);
    for (const kw of keywords) {
      if (prop.name.toLowerCase().includes(kw) || (prop.description && prop.description.toLowerCase().includes(kw))) {
        score += 4;
      }
    }

    // Default highlights if empty
    if (highlights.length === 0) {
      if (prop.hasFood) highlights.push("Food Included");
      if (prop.isVerified) highlights.push("100% Verified");
      highlights.push("Zero Brokerage");
    }

    return {
      property: prop,
      matchScore: Math.min(99, Math.max(50, score)),
      matchReasons: matchReasons.slice(0, 3),
      highlights: highlights.slice(0, 3),
    };
  })
    .filter((res) => res.matchScore >= 60)
    .sort((a, b) => b.matchScore - a.matchScore);

  const topResults = scored.slice(0, 4);

  // Generate intelligent natural conversational summary
  let summary = "";
  if (topResults.length === 0) {
    summary = `I couldn't find an exact match for "${query}", but here are top-rated verified stays nearby with zero brokerage:`;
  } else {
    const best = topResults[0].property;
    const cityText = criteria.city ? ` in ${criteria.city.charAt(0).toUpperCase() + criteria.city.slice(1)}` : "";
    const budgetText = criteria.maxBudget ? ` under ₹${criteria.maxBudget.toLocaleString("en-IN")}` : "";
    const foodText = criteria.foodIncluded ? " with meals included" : "";
    summary = `I found ${topResults.length} verified stays matching your request${cityText}${budgetText}${foodText}. **${best.name}** is your #1 match with a ${topResults[0].matchScore}% compatibility score.`;
  }

  const suggestedFollowUps = [
    criteria.foodIncluded ? "Show zero deposit options" : "Include 3 daily meals in search",
    "Under ₹8,000/month stays",
    "Show private single rooms only",
    "Filter for girls PG / female safe",
  ];

  return {
    summary,
    criteria,
    results: topResults,
    suggestedFollowUps,
  };
}
