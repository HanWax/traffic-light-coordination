// Core data models for junction annotation and simulation

export interface Point {
  x: number;
  y: number;
}

export interface Lane {
  id: string;
  points: Point[]; // polyline defining the lane path
  direction: 'straight' | 'left' | 'right';
  type: 'car' | 'bus' | 'bike';
  isMainRoad: boolean; // for optimization prioritization
}

export interface TrafficLight {
  id: string;
  position: Point;
  controlsLanes: string[]; // lane IDs
  controlsCrosswalks: string[]; // crosswalk IDs
}

export interface Crosswalk {
  id: string;
  points: Point[]; // rectangle corners or polygon
  length: number; // in meters, for pedestrian timing calculation
}

export interface Phase {
  id: string;
  name: string;
  greenLights: string[]; // traffic light IDs that are green
  duration: number; // seconds
  minDuration: number; // minimum safe duration
  maxDuration: number; // maximum allowed duration
}

export interface Junction {
  id: string;
  name: string;
  image: string; // base64 encoded image
  imageWidth: number;
  imageHeight: number;
  lanes: Lane[];
  trafficLights: TrafficLight[];
  crosswalks: Crosswalk[];
  phases: Phase[];
  cycleTime: number; // total cycle duration in seconds
}

// Optimization types
export type OptimizationMode = 'balanced' | 'rush-hour' | 'pedestrian-friendly';

export interface OptimizationResult {
  originalPhases: Phase[];
  optimizedPhases: Phase[];
  suggestions: PhysicalSuggestion[];
  timeSavedPerCycle: number; // seconds
  efficiencyGain: number; // percentage
}

export interface PhysicalSuggestion {
  id: string;
  type: 'add-turn-lane' | 'pedestrian-island' | 'roundabout' | 'bus-priority' | 'signal-coordination';
  description: string;
  descriptionHebrew: string;
  priority: 'high' | 'medium' | 'low';
  affectedArea?: Point[];
}

// Simulation types
export interface Vehicle {
  id: string;
  type: 'car' | 'bus' | 'bike';
  laneId: string;
  position: Point;
  progress: number; // 0-1 along lane path
  speed: number;
  waitTime: number;
  color: string;
}

export interface Pedestrian {
  id: string;
  crosswalkId: string;
  position: Point;
  progress: number;
  waitTime: number;
}

export interface SimulationState {
  time: number;
  currentPhaseIndex: number;
  phaseTimeRemaining: number;
  vehicles: Vehicle[];
  pedestrians: Pedestrian[];
  totalVehicleWaitTime: number;
  totalPedestrianWaitTime: number;
}

// Annotation tool types
export type AnnotationTool = 'select' | 'lane' | 'traffic-light' | 'crosswalk' | 'phase' | 'pan';

export interface AnnotationState {
  selectedTool: AnnotationTool;
  selectedIds: string[];
  isDrawing: boolean;
  currentDrawingPoints: Point[];
}

// Traffic data types
export interface TrafficAssumptions {
  mainRoadVehiclesPerHourPeak: number;
  mainRoadVehiclesPerHourOffPeak: number;
  secondaryRoadVehiclesPerHourPeak: number;
  secondaryRoadVehiclesPerHourOffPeak: number;
  pedestriansPerHourPeak: number;
  pedestriansPerHourOffPeak: number;
  operatingHoursPerDay: number;
  operatingDaysPerWeek: number;
  peakHoursPerDay: number;
}

export interface HoursSavedResult {
  vehicleHoursPerWeek: number;
  pedestrianHoursPerWeek: number;
  totalHoursPerWeek: number;
  totalHoursPerYear: number;
  assumptions: TrafficAssumptions;
}

// Letter generation types
export interface LetterData {
  junctionName: string;
  junctionNameHebrew: string;
  currentStateAnalysis: string;
  optimizationDetails: string;
  hoursSaved: HoursSavedResult;
  suggestions: PhysicalSuggestion[];
  annotatedImageBase64: string;
  senderName?: string;
  senderAddress?: string;
  senderPhone?: string;
  senderEmail?: string;
}
