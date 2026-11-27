import { NextResponse } from 'next/server';

// Rent benchmarks per sharing type across Indian cities
const BASE_RENT_BENCHMARKS: Record<string, { single: number; double: number; triple: number; flat1bhk: number; flat2bhk: number }> = {
  bhopal: { single: 7500, double: 5500, triple: 4200, flat1bhk: 8500, flat2bhk: 14000 },
  bangalore: { single: 15000, double: 9500, triple: 7000, flat1bhk: 18000, flat2bhk: 30000 },
  delhi: { single: 14000, double: 8500, triple: 6500, flat1bhk: 16000, flat2bhk: 28000 },
  pune: { single: 11000, double: 7000, triple: 5500, flat1bhk: 14000, flat2bhk: 24000 },
  hyderabad: { single: 10500, double: 6800, triple: 5200, flat1bhk: 13000, flat2bhk: 22000 },
  mumbai: { single: 18000, double: 12000, triple: 8500, flat1bhk: 25000, flat2bhk: 45000 },
  default: { single: 8000, double: 6000, triple: 4500, flat1bhk: 10000, flat2bhk: 16000 }
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const city = (searchParams.get('city') || 'bhopal').trim().toLowerCase();
    const sharing = (searchParams.get('sharing') || 'double').trim().toLowerCase();
    const hasFood = searchParams.get('food') === 'true';
    const hasAC = searchParams.get('ac') === 'true';

    const cityData = BASE_RENT_BENCHMARKS[city] || BASE_RENT_BENCHMARKS.default;

    let baseRent = cityData.double;
    if (sharing === 'single') baseRent = cityData.single;
    else if (sharing === 'triple') baseRent = cityData.triple;
    else if (sharing === 'flat1bhk') baseRent = cityData.flat1bhk;
    else if (sharing === 'flat2bhk') baseRent = cityData.flat2bhk;

    // Food add-on (~₹2,500/mo for 3 meals daily)
    const foodCost = hasFood ? 2500 : 0;
    // AC add-on (~₹1,200/mo)
    const acCost = hasAC ? 1200 : 0;

    const estimatedRent = baseRent + foodCost + acCost;
    const fairRentMin = Math.round((estimatedRent * 0.9) / 100) * 100;
    const fairRentMax = Math.round((estimatedRent * 1.15) / 100) * 100;
    const standardDeposit = Math.round(estimatedRent * 1.5 / 500) * 500;

    // Brokerage saved on StayConnect (typically 1 month rent charged by local brokers)
    const brokerageSaved = estimatedRent;

    return NextResponse.json({
      success: true,
      city: city.charAt(0).toUpperCase() + city.slice(1),
      sharing,
      hasFood,
      hasAC,
      fairRentRange: {
        min: fairRentMin,
        max: fairRentMax,
        median: estimatedRent
      },
      recommendedDeposit: standardDeposit,
      zeroBrokerageSavings: brokerageSaved,
      monthlyBreakdown: {
        roomAndBed: baseRent,
        mealsAndTiffin: foodCost,
        acAndElectricity: acCost,
        maintenanceAndWifi: 0
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to calculate rent estimate' },
      { status: 500 }
    );
  }
}
