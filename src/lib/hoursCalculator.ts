import {
  TrafficAssumptions,
  HoursSavedResult,
  OptimizationResult,
} from '../types';
import { defaultTrafficAssumptions } from '../data/telAvivData';

/**
 * Calculate human hours saved per week based on optimization results
 *
 * Formula:
 * hours_saved = (vehicles × hours × days × time_saved) + (pedestrians × hours × days × time_saved)
 *
 * Sources:
 * - Highway Capacity Manual (HCM) for traffic flow assumptions
 * - Tel Aviv Municipality general traffic studies
 */

export function calculateHoursSaved(
  optimizationResult: OptimizationResult,
  assumptions: TrafficAssumptions = defaultTrafficAssumptions
): HoursSavedResult {
  const {
    mainRoadVehiclesPerHourPeak,
    mainRoadVehiclesPerHourOffPeak,
    secondaryRoadVehiclesPerHourPeak,
    secondaryRoadVehiclesPerHourOffPeak,
    pedestriansPerHourPeak,
    pedestriansPerHourOffPeak,
    operatingHoursPerDay,
    operatingDaysPerWeek,
    peakHoursPerDay,
  } = assumptions;

  const offPeakHoursPerDay = operatingHoursPerDay - peakHoursPerDay;

  // Calculate time saved per vehicle/pedestrian based on optimization
  const { originalPhases, optimizedPhases } = optimizationResult;

  // Calculate average cycle times
  const originalCycleTime = originalPhases.reduce((sum, p) => sum + p.duration, 0);
  const optimizedCycleTime = optimizedPhases.reduce((sum, p) => sum + p.duration, 0);

  // Time saved per cycle (in seconds)
  const cycleSavings = Math.max(0, originalCycleTime - optimizedCycleTime);

  // Average wait time reduction (assume ~30% of cycle is wait time)
  const avgWaitTimeReduction = cycleSavings * 0.3;

  // Calculate vehicle hours saved
  const peakVehiclesPerDay = (mainRoadVehiclesPerHourPeak + secondaryRoadVehiclesPerHourPeak) * peakHoursPerDay;
  const offPeakVehiclesPerDay = (mainRoadVehiclesPerHourOffPeak + secondaryRoadVehiclesPerHourOffPeak) * offPeakHoursPerDay;
  const totalVehiclesPerDay = peakVehiclesPerDay + offPeakVehiclesPerDay;
  const totalVehiclesPerWeek = totalVehiclesPerDay * operatingDaysPerWeek;

  // Convert seconds saved to hours
  const vehicleTimeSavedPerVehicle = avgWaitTimeReduction / 3600;
  const vehicleHoursPerWeek = totalVehiclesPerWeek * vehicleTimeSavedPerVehicle;

  // Calculate pedestrian hours saved
  const peakPedestriansPerDay = pedestriansPerHourPeak * peakHoursPerDay;
  const offPeakPedestriansPerDay = pedestriansPerHourOffPeak * offPeakHoursPerDay;
  const totalPedestriansPerDay = peakPedestriansPerDay + offPeakPedestriansPerDay;
  const totalPedestriansPerWeek = totalPedestriansPerDay * operatingDaysPerWeek;

  // Pedestrians benefit more from shorter cycles
  const pedestrianTimeSavedPerPedestrian = (avgWaitTimeReduction * 1.2) / 3600;
  const pedestrianHoursPerWeek = totalPedestriansPerWeek * pedestrianTimeSavedPerPedestrian;

  const totalHoursPerWeek = vehicleHoursPerWeek + pedestrianHoursPerWeek;
  const totalHoursPerYear = totalHoursPerWeek * 52;

  return {
    vehicleHoursPerWeek: Math.round(vehicleHoursPerWeek * 10) / 10,
    pedestrianHoursPerWeek: Math.round(pedestrianHoursPerWeek * 10) / 10,
    totalHoursPerWeek: Math.round(totalHoursPerWeek * 10) / 10,
    totalHoursPerYear: Math.round(totalHoursPerYear),
    assumptions,
  };
}

/**
 * Format hours saved for display
 */
export function formatHoursSaved(hours: number): string {
  if (hours < 1) {
    return `${Math.round(hours * 60)} דקות`;
  } else if (hours < 24) {
    return `${hours.toFixed(1)} שעות`;
  } else {
    const days = Math.floor(hours / 24);
    const remainingHours = Math.round(hours % 24);
    return `${days} ימים ו-${remainingHours} שעות`;
  }
}

/**
 * Generate summary text for the hours saved calculation
 */
export function generateHoursSavedSummary(result: HoursSavedResult): {
  hebrew: string;
  english: string;
} {
  const { vehicleHoursPerWeek, pedestrianHoursPerWeek, totalHoursPerWeek, totalHoursPerYear, assumptions } = result;

  const hebrew = `
חיסכון שבועי משוער:
- כלי רכב: ${formatHoursSaved(vehicleHoursPerWeek)}
- הולכי רגל: ${formatHoursSaved(pedestrianHoursPerWeek)}
- סה"כ: ${formatHoursSaved(totalHoursPerWeek)}

חיסכון שנתי: כ-${totalHoursPerYear.toLocaleString()} שעות אדם

הנחות החישוב:
- תנועה בדרך ראשית: ${assumptions.mainRoadVehiclesPerHourPeak} כלי רכב/שעה בשעת שיא
- תנועה בדרך משנית: ${assumptions.secondaryRoadVehiclesPerHourPeak} כלי רכב/שעה בשעת שיא
- הולכי רגל: ${assumptions.pedestriansPerHourPeak} בשעת שיא
- שעות פעילות: ${assumptions.operatingHoursPerDay} שעות/יום, ${assumptions.operatingDaysPerWeek} ימים/שבוע
`.trim();

  const english = `
Estimated Weekly Savings:
- Vehicles: ${vehicleHoursPerWeek.toFixed(1)} hours
- Pedestrians: ${pedestrianHoursPerWeek.toFixed(1)} hours
- Total: ${totalHoursPerWeek.toFixed(1)} hours

Annual Savings: ~${totalHoursPerYear.toLocaleString()} person-hours

Calculation Assumptions:
- Main road traffic: ${assumptions.mainRoadVehiclesPerHourPeak} vehicles/hour (peak)
- Secondary road traffic: ${assumptions.secondaryRoadVehiclesPerHourPeak} vehicles/hour (peak)
- Pedestrians: ${assumptions.pedestriansPerHourPeak} per hour (peak)
- Operating hours: ${assumptions.operatingHoursPerDay} hours/day, ${assumptions.operatingDaysPerWeek} days/week
`.trim();

  return { hebrew, english };
}

/**
 * Calculate economic value of time saved (optional enhancement)
 * Based on standard value of time estimates
 */
export function calculateEconomicValue(
  hoursSaved: number,
  valuePerHourNIS: number = 50 // Average value of time in Israel (NIS)
): { weekly: number; annual: number } {
  return {
    weekly: Math.round(hoursSaved * valuePerHourNIS),
    annual: Math.round(hoursSaved * 52 * valuePerHourNIS),
  };
}
