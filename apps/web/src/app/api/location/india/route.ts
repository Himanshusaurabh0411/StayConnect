import { NextResponse } from 'next/server';
import {
  INDIA_STATES_AND_DISTRICTS,
  getAllIndianStates,
  getDistrictsByState,
  searchDistrictsAcrossIndia
} from '@/data/india-states-districts';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const state = searchParams.get('state');
    const query = searchParams.get('q');
    const type = searchParams.get('type'); // 'state' | 'ut' | undefined

    // 1. Search across any district or state
    if (query && query.trim().length >= 2) {
      const matches = searchDistrictsAcrossIndia(query.trim());
      return NextResponse.json({
        success: true,
        source: 'all_india_district_directory',
        total: matches.length,
        results: matches
      });
    }

    // 2. Specific state requested -> return its complete district list and student hubs
    if (state) {
      const match = INDIA_STATES_AND_DISTRICTS.find(
        (s) =>
          s.state.toLowerCase() === state.trim().toLowerCase() ||
          s.code.toLowerCase() === state.trim().toLowerCase()
      );

      if (match) {
        return NextResponse.json({
          success: true,
          state: match.state,
          code: match.code,
          type: match.type,
          capital: match.capital,
          totalDistricts: match.districts.length,
          districts: match.districts,
          popularStudentHubs: match.popularStudentHubs
        });
      }

      return NextResponse.json(
        { success: false, error: `State "${state}" not found in Indian directory` },
        { status: 404 }
      );
    }

    // 3. Return summary of all 36 States & Union Territories
    let statesList = INDIA_STATES_AND_DISTRICTS;
    if (type === 'state') {
      statesList = statesList.filter((s) => s.type === 'state');
    } else if (type === 'ut') {
      statesList = statesList.filter((s) => s.type === 'ut');
    }

    const summary = statesList.map((s) => ({
      state: s.state,
      code: s.code,
      type: s.type,
      capital: s.capital,
      districtCount: s.districts.length,
      sampleDistricts: s.districts.slice(0, 4),
      popularStudentHubs: s.popularStudentHubs
    }));

    return NextResponse.json({
      success: true,
      source: 'all_india_states_and_districts_registry',
      totalEntities: summary.length,
      totalDistrictsInIndia: INDIA_STATES_AND_DISTRICTS.reduce((acc, s) => acc + s.districts.length, 0),
      statesAndUTs: summary
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to query Indian state/district directory' },
      { status: 500 }
    );
  }
}
