import {
  Junction,
  Phase,
  Vehicle,
  Pedestrian,
  SimulationState,
  Point,
  Lane,
} from '../types';
import { elementColors } from '../data/telAvivData';

/**
 * Traffic flow simulation engine
 * Handles vehicle/pedestrian spawning, movement, and state tracking
 */

const SPAWN_RATE = 0.05; // probability of spawning per tick per lane
const VEHICLE_SPEED = 2; // pixels per tick
const TICK_DURATION = 50; // milliseconds per simulation tick

// Progress thresholds for traffic rules
const VEHICLE_PROCEED_THRESHOLD = 0.6; // vehicles past this point can proceed through intersection
const VEHICLE_STOP_THRESHOLD = 0.4; // vehicles stop at this point on red
const PEDESTRIAN_PROCEED_THRESHOLD = 0.3; // pedestrians past this point can finish crossing

// Progress increments per tick
const VEHICLE_PROGRESS_INCREMENT = 0.02;
const PEDESTRIAN_PROGRESS_INCREMENT = 0.015;

// ID counter for unique IDs
let entityIdCounter = 0;

export function createInitialSimulationState(): SimulationState {
  return {
    time: 0,
    currentPhaseIndex: 0,
    phaseTimeRemaining: 0,
    vehicles: [],
    pedestrians: [],
    totalVehicleWaitTime: 0,
    totalPedestrianWaitTime: 0,
  };
}

export function initializeSimulation(
  junction: Junction,
  phases: Phase[]
): SimulationState {
  const state = createInitialSimulationState();

  if (phases.length > 0) {
    state.phaseTimeRemaining = phases[0].duration * 1000 / TICK_DURATION;
  }

  return state;
}

export function simulationTick(
  state: SimulationState,
  junction: Junction,
  phases: Phase[]
): SimulationState {
  if (phases.length === 0) {
    return state;
  }

  const newState = { ...state };
  newState.time += 1;

  // Update phase timing
  newState.phaseTimeRemaining -= 1;
  if (newState.phaseTimeRemaining <= 0) {
    newState.currentPhaseIndex = (newState.currentPhaseIndex + 1) % phases.length;
    newState.phaseTimeRemaining = phases[newState.currentPhaseIndex].duration * 1000 / TICK_DURATION;
  }

  const currentPhase = phases[newState.currentPhaseIndex];
  const greenLightIds = new Set(currentPhase.greenLights);

  // Spawn new vehicles
  newState.vehicles = [...state.vehicles];
  for (const lane of junction.lanes) {
    if (Math.random() < SPAWN_RATE) {
      const newVehicle = spawnVehicle(lane);
      if (newVehicle) {
        newState.vehicles.push(newVehicle);
      }
    }
  }

  // Spawn new pedestrians
  newState.pedestrians = [...state.pedestrians];
  for (const crosswalk of junction.crosswalks) {
    if (Math.random() < SPAWN_RATE * 0.5) {
      const newPedestrian = spawnPedestrian(crosswalk.id);
      newState.pedestrians.push(newPedestrian);
    }
  }

  // Update vehicles
  newState.vehicles = newState.vehicles
    .map(vehicle => updateVehicle(vehicle, junction, greenLightIds))
    .filter(vehicle => vehicle.progress < 1);

  // Update pedestrians
  newState.pedestrians = newState.pedestrians
    .map(ped => updatePedestrian(ped, junction, greenLightIds))
    .filter(ped => ped.progress < 1);

  // Track wait times
  newState.totalVehicleWaitTime = state.totalVehicleWaitTime +
    newState.vehicles.filter(v => v.speed === 0).length * TICK_DURATION / 1000;
  newState.totalPedestrianWaitTime = state.totalPedestrianWaitTime +
    newState.pedestrians.filter(p => p.waitTime > 0).length * TICK_DURATION / 1000;

  return newState;
}

function spawnVehicle(lane: Lane): Vehicle | null {
  if (lane.points.length < 2) return null;

  const colors = elementColors.vehicle.car;
  const types: ('car' | 'bus' | 'bike')[] = ['car', 'car', 'car', 'car', 'bus'];
  const type = lane.type === 'bus' ? 'bus' : types[Math.floor(Math.random() * types.length)];

  return {
    id: `vehicle-${++entityIdCounter}`,
    type,
    laneId: lane.id,
    position: { ...lane.points[0] },
    progress: 0,
    speed: VEHICLE_SPEED,
    waitTime: 0,
    color: type === 'bus'
      ? elementColors.vehicle.bus
      : colors[Math.floor(Math.random() * colors.length)],
  };
}

function spawnPedestrian(crosswalkId: string): Pedestrian {
  return {
    id: `pedestrian-${++entityIdCounter}`,
    crosswalkId,
    position: { x: 0, y: 0 }, // Will be calculated based on crosswalk
    progress: 0,
    waitTime: 0,
  };
}

function updateVehicle(
  vehicle: Vehicle,
  junction: Junction,
  greenLightIds: Set<string>
): Vehicle {
  const lane = junction.lanes.find(l => l.id === vehicle.laneId);
  if (!lane || lane.points.length < 2) return vehicle;

  // Check if this lane has a green light
  const hasGreen = junction.trafficLights.some(
    light => light.controlsLanes.includes(lane.id) && greenLightIds.has(light.id)
  );

  // If no traffic light controls this lane, assume it's always green
  const isControlled = junction.trafficLights.some(
    light => light.controlsLanes.includes(lane.id)
  );

  const canProceed = !isControlled || hasGreen || vehicle.progress > VEHICLE_PROCEED_THRESHOLD;

  const newVehicle = { ...vehicle };

  if (canProceed) {
    newVehicle.progress += VEHICLE_PROGRESS_INCREMENT;
    newVehicle.speed = VEHICLE_SPEED;
    newVehicle.position = interpolatePath(lane.points, newVehicle.progress);
  } else {
    // Stop at the intersection stop line
    if (newVehicle.progress < VEHICLE_STOP_THRESHOLD) {
      newVehicle.progress += VEHICLE_PROGRESS_INCREMENT;
      newVehicle.position = interpolatePath(lane.points, newVehicle.progress);
    } else {
      newVehicle.speed = 0;
      newVehicle.waitTime += TICK_DURATION / 1000;
    }
  }

  return newVehicle;
}

function updatePedestrian(
  pedestrian: Pedestrian,
  junction: Junction,
  greenLightIds: Set<string>
): Pedestrian {
  const crosswalk = junction.crosswalks.find(c => c.id === pedestrian.crosswalkId);
  if (!crosswalk) return pedestrian;

  // Check if this crosswalk has a green light
  const hasGreen = junction.trafficLights.some(
    light => light.controlsCrosswalks.includes(crosswalk.id) && greenLightIds.has(light.id)
  );

  const isControlled = junction.trafficLights.some(
    light => light.controlsCrosswalks.includes(crosswalk.id)
  );

  const canProceed = !isControlled || hasGreen || pedestrian.progress > PEDESTRIAN_PROCEED_THRESHOLD;

  const newPedestrian = { ...pedestrian };

  if (canProceed) {
    newPedestrian.progress += PEDESTRIAN_PROGRESS_INCREMENT;
    newPedestrian.waitTime = 0;
    // Update position along crosswalk
    if (crosswalk.points.length >= 2) {
      newPedestrian.position = interpolatePath(crosswalk.points, newPedestrian.progress);
    }
  } else {
    newPedestrian.waitTime += TICK_DURATION / 1000;
  }

  return newPedestrian;
}

function interpolatePath(points: Point[], progress: number): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];

  const totalLength = calculatePathLength(points);
  const targetLength = progress * totalLength;

  let accumulatedLength = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const segmentLength = distance(points[i], points[i + 1]);
    // Guard against division by zero (identical consecutive points)
    if (segmentLength === 0) continue;
    if (accumulatedLength + segmentLength >= targetLength) {
      const segmentProgress = (targetLength - accumulatedLength) / segmentLength;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * segmentProgress,
        y: points[i].y + (points[i + 1].y - points[i].y) * segmentProgress,
      };
    }
    accumulatedLength += segmentLength;
  }

  return points[points.length - 1];
}

function calculatePathLength(points: Point[]): number {
  let length = 0;
  for (let i = 0; i < points.length - 1; i++) {
    length += distance(points[i], points[i + 1]);
  }
  return length;
}

function distance(a: Point, b: Point): number {
  return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
}

/**
 * Get current traffic light state for rendering
 */
export function getTrafficLightState(
  lightId: string,
  phases: Phase[],
  currentPhaseIndex: number,
  phaseTimeRemaining: number
): 'red' | 'yellow' | 'green' {
  if (phases.length === 0) return 'red';

  const currentPhase = phases[currentPhaseIndex];
  const isGreen = currentPhase.greenLights.includes(lightId);

  // Show yellow during last 3 seconds of green
  const ticksRemaining = phaseTimeRemaining;
  const secondsRemaining = ticksRemaining * TICK_DURATION / 1000;

  if (isGreen && secondsRemaining <= 3) {
    return 'yellow';
  }

  return isGreen ? 'green' : 'red';
}

/**
 * Calculate simulation statistics
 */
export function calculateSimulationStats(state: SimulationState): {
  avgVehicleWait: number;
  avgPedestrianWait: number;
  vehiclesProcessed: number;
  pedestriansProcessed: number;
} {
  const vehiclesWithWait = state.vehicles.filter(v => v.waitTime > 0);
  const pedestriansWithWait = state.pedestrians.filter(p => p.waitTime > 0);

  return {
    avgVehicleWait: vehiclesWithWait.length > 0
      ? vehiclesWithWait.reduce((sum, v) => sum + v.waitTime, 0) / vehiclesWithWait.length
      : 0,
    avgPedestrianWait: pedestriansWithWait.length > 0
      ? pedestriansWithWait.reduce((sum, p) => sum + p.waitTime, 0) / pedestriansWithWait.length
      : 0,
    vehiclesProcessed: state.vehicles.length,
    pedestriansProcessed: state.pedestrians.length,
  };
}

export { TICK_DURATION };
