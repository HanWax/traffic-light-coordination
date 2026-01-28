import {
  Junction,
  Phase,
  OptimizationMode,
  OptimizationResult,
  PhysicalSuggestion,
} from '../types';
import { timingConstraints } from '../data/telAvivData';

/**
 * Rule-based traffic light optimization algorithm
 * Analyzes junction configuration and produces optimized phase timings
 */

export function optimizeJunction(
  junction: Junction,
  mode: OptimizationMode
): OptimizationResult {
  const originalPhases = [...junction.phases];
  const optimizedPhases = calculateOptimizedPhases(junction, mode);
  const suggestions = generatePhysicalSuggestions(junction, mode);

  const originalCycleTime = originalPhases.reduce((sum, p) => sum + p.duration, 0);
  const optimizedCycleTime = optimizedPhases.reduce((sum, p) => sum + p.duration, 0);

  // Calculate efficiency metrics
  const timeSavedPerCycle = Math.max(0, originalCycleTime - optimizedCycleTime);
  const efficiencyGain = originalCycleTime > 0
    ? ((originalCycleTime - optimizedCycleTime) / originalCycleTime) * 100
    : 0;

  return {
    originalPhases,
    optimizedPhases,
    suggestions,
    timeSavedPerCycle,
    efficiencyGain: Math.max(0, efficiencyGain),
  };
}

function calculateOptimizedPhases(
  junction: Junction,
  mode: OptimizationMode
): Phase[] {
  const { phases, lanes, crosswalks } = junction;

  if (phases.length === 0) {
    return [];
  }

  // Filter main road lanes for phase analysis
  const mainRoadLanes = lanes.filter(l => l.isMainRoad);

  // Calculate weight factors based on mode
  const weights = getModeWeights(mode);

  // Calculate minimum pedestrian crossing time for each crosswalk
  const minPedestrianTimes = crosswalks.map(cw =>
    Math.ceil(cw.length / timingConstraints.pedestrianWalkingSpeed) + 4 // +4 for clearance
  );
  const maxMinPedestrianTime = minPedestrianTimes.length > 0
    ? Math.max(...minPedestrianTimes)
    : timingConstraints.minVehicleGreen;

  return phases.map((phase) => {
    const { greenLights, minDuration, maxDuration } = phase;

    // Determine if this phase serves main road, secondary road, or pedestrians
    const isMainRoadPhase = greenLights.some(lightId => {
      const light = junction.trafficLights.find(tl => tl.id === lightId);
      return light?.controlsLanes.some(laneId =>
        mainRoadLanes.some(l => l.id === laneId)
      );
    });

    const isPedestrianPhase = greenLights.some(lightId => {
      const light = junction.trafficLights.find(tl => tl.id === lightId);
      return (light?.controlsCrosswalks.length ?? 0) > 0;
    });

    // Calculate base duration based on lane distribution
    let baseDuration = phase.duration;

    if (isMainRoadPhase) {
      // Main road gets more time
      baseDuration = Math.round(phase.duration * weights.mainRoad);
    } else if (isPedestrianPhase) {
      // Ensure pedestrian phases meet minimum crossing time
      baseDuration = Math.max(
        Math.round(phase.duration * weights.pedestrian),
        maxMinPedestrianTime
      );
    } else {
      // Secondary road gets less time
      baseDuration = Math.round(phase.duration * weights.secondary);
    }

    // Apply constraints
    const optimizedDuration = Math.max(
      minDuration,
      Math.min(maxDuration, baseDuration)
    );

    return {
      ...phase,
      duration: optimizedDuration,
    };
  });
}

interface ModeWeights {
  mainRoad: number;
  secondary: number;
  pedestrian: number;
}

function getModeWeights(mode: OptimizationMode): ModeWeights {
  switch (mode) {
    case 'rush-hour':
      return {
        mainRoad: 1.3,    // +30% for main roads
        secondary: 0.8,    // -20% for secondary
        pedestrian: 0.7,   // -30% for pedestrians (but still safe)
      };
    case 'pedestrian-friendly':
      return {
        mainRoad: 0.85,   // -15% for main roads
        secondary: 0.9,    // -10% for secondary
        pedestrian: 1.2,   // +20% for pedestrians
      };
    case 'balanced':
    default:
      return {
        mainRoad: 1.0,
        secondary: 1.0,
        pedestrian: 1.0,
      };
  }
}

function generatePhysicalSuggestions(
  junction: Junction,
  mode: OptimizationMode
): PhysicalSuggestion[] {
  const suggestions: PhysicalSuggestion[] = [];
  const { phases, lanes, crosswalks } = junction;

  // Analyze for left-turn bottlenecks
  const leftTurnLanes = lanes.filter(l => l.direction === 'left');
  const leftTurnPhases = phases.filter(p =>
    p.name.toLowerCase().includes('left') || p.name.includes('שמאלה')
  );

  if (leftTurnLanes.length > 0 && leftTurnPhases.length > 0) {
    const avgLeftTurnDuration = leftTurnPhases.reduce((s, p) => s + p.duration, 0) / leftTurnPhases.length;
    if (avgLeftTurnDuration < 15) {
      suggestions.push({
        id: 'suggest-left-turn-lane',
        type: 'add-turn-lane',
        description: 'Add dedicated left-turn lane to reduce wait times',
        descriptionHebrew: 'הוספת נתיב פנייה שמאלה ייעודי להפחתת זמני המתנה',
        priority: 'high',
      });
    }
  }

  // Check for long pedestrian crossings
  const longCrosswalks = crosswalks.filter(cw => cw.length > 15); // > 15 meters
  if (longCrosswalks.length > 0) {
    suggestions.push({
      id: 'suggest-pedestrian-island',
      type: 'pedestrian-island',
      description: 'Add pedestrian refuge island for staged crossing',
      descriptionHebrew: 'הוספת אי מפלט להולכי רגל לחצייה מדורגת',
      priority: 'medium',
    });
  }

  // Check for too many phases (complex intersection)
  if (phases.length > 5) {
    suggestions.push({
      id: 'suggest-roundabout',
      type: 'roundabout',
      description: 'Consider roundabout conversion to simplify traffic flow',
      descriptionHebrew: 'שקילת המרה לכיכר לפישוט זרימת התנועה',
      priority: 'low',
    });
  }

  // Check for bus lanes
  const busLanes = lanes.filter(l => l.type === 'bus');
  if (busLanes.length > 0 && mode !== 'rush-hour') {
    suggestions.push({
      id: 'suggest-bus-priority',
      type: 'bus-priority',
      description: 'Install bus priority signal detection',
      descriptionHebrew: 'התקנת זיהוי עדיפות לאוטובוסים',
      priority: 'medium',
    });
  }

  // Suggest signal coordination for main roads
  const mainRoadLanes = lanes.filter(l => l.isMainRoad);
  if (mainRoadLanes.length >= 2) {
    suggestions.push({
      id: 'suggest-coordination',
      type: 'signal-coordination',
      description: 'Coordinate with adjacent signals for green wave',
      descriptionHebrew: 'תיאום עם רמזורים סמוכים ליצירת גל ירוק',
      priority: 'medium',
    });
  }

  return suggestions;
}

/**
 * Validate that a phase configuration is safe
 */
export function validatePhases(phases: Phase[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const phase of phases) {
    if (phase.duration < phase.minDuration) {
      errors.push(`Phase "${phase.name}" duration (${phase.duration}s) below minimum (${phase.minDuration}s)`);
    }
    if (phase.duration > phase.maxDuration) {
      errors.push(`Phase "${phase.name}" duration (${phase.duration}s) exceeds maximum (${phase.maxDuration}s)`);
    }
  }

  const totalCycle = phases.reduce((sum, p) => sum + p.duration, 0);
  if (totalCycle > timingConstraints.maxCycleTime) {
    errors.push(`Total cycle time (${totalCycle}s) exceeds maximum (${timingConstraints.maxCycleTime}s)`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
