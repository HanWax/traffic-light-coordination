import { TrafficAssumptions, Junction, Phase } from '../types';

// Traffic assumptions for Tel Aviv based on standard traffic engineering guidelines
// Sources: Highway Capacity Manual (HCM), Tel Aviv Municipality general traffic studies

export const defaultTrafficAssumptions: TrafficAssumptions = {
  // Main road (e.g., Ibn Gabirol): high-volume arterial
  mainRoadVehiclesPerHourPeak: 800,
  mainRoadVehiclesPerHourOffPeak: 400,

  // Secondary road (e.g., Jabotinsky): medium-volume collector
  secondaryRoadVehiclesPerHourPeak: 400,
  secondaryRoadVehiclesPerHourOffPeak: 200,

  // Pedestrian traffic in dense urban area
  pedestriansPerHourPeak: 200,
  pedestriansPerHourOffPeak: 80,

  // Operating hours: 6am - midnight (18 hours)
  operatingHoursPerDay: 18,

  // 6 days per week (Friday evening + Saturday less traffic)
  operatingDaysPerWeek: 6,

  // Peak hours: morning (7-9) + evening (17-19) = 4 hours
  peakHoursPerDay: 4,
};

// Example junction: Ibn Gabirol / Jabotinsky intersection
export const exampleJunction: Partial<Junction> = {
  name: 'Ibn Gabirol / Jabotinsky',
  lanes: [],
  trafficLights: [],
  crosswalks: [],
  phases: [],
  cycleTime: 120, // typical 2-minute cycle
};

// Default phase templates for a standard 4-way intersection
export const defaultPhaseTemplates: Omit<Phase, 'id' | 'greenLights'>[] = [
  {
    name: 'תנועה צפון-דרום',
    duration: 45,
    minDuration: 20,
    maxDuration: 60,
  },
  {
    name: 'פניה שמאלה צפון-דרום',
    duration: 15,
    minDuration: 10,
    maxDuration: 25,
  },
  {
    name: 'תנועה מזרח-מערב',
    duration: 35,
    minDuration: 15,
    maxDuration: 50,
  },
  {
    name: 'פניה שמאלה מזרח-מערב',
    duration: 10,
    minDuration: 8,
    maxDuration: 20,
  },
  {
    name: 'מעבר חצייה',
    duration: 15,
    minDuration: 12, // minimum for pedestrian safety
    maxDuration: 25,
  },
];

// Traffic light timing constraints (Israel standards)
export const timingConstraints = {
  // Minimum green time for vehicles (seconds)
  minVehicleGreen: 10,

  // Minimum pedestrian crossing time: 1.2 m/s walking speed
  pedestrianWalkingSpeed: 1.2, // meters per second

  // Minimum clearance interval (yellow + all-red)
  minClearanceInterval: 4,

  // Maximum cycle time for urban intersections
  maxCycleTime: 150,

  // Maximum wait time before pedestrians start jaywalking
  maxPedestrianWait: 60,

  // Maximum vehicle wait time (impacts driver frustration)
  maxVehicleWait: 90,
};

// Vehicle dimensions for simulation (in pixels at default scale)
export const vehicleDimensions = {
  car: { width: 8, height: 16 },
  bus: { width: 10, height: 30 },
  bike: { width: 4, height: 8 },
};

// Colors for different elements
export const elementColors = {
  lane: {
    car: '#4B5563',
    bus: '#1E40AF',
    bike: '#059669',
  },
  trafficLight: {
    red: '#EF4444',
    yellow: '#F59E0B',
    green: '#10B981',
    housing: '#374151',
  },
  crosswalk: {
    stripes: '#FFFFFF',
    background: '#9CA3AF',
  },
  vehicle: {
    car: ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'],
    bus: '#1E40AF',
    bike: '#059669',
  },
  pedestrian: '#7C3AED',
};

// Hebrew labels for UI
export const hebrewLabels = {
  tools: {
    select: 'בחירה',
    lane: 'נתיב',
    'traffic-light': 'רמזור',
    crosswalk: 'מעבר חצייה',
    phase: 'פאזה',
    pan: 'גרירה',
  },
  directions: {
    straight: 'ישר',
    left: 'שמאלה',
    right: 'ימינה',
  },
  laneTypes: {
    car: 'רכב',
    bus: 'אוטובוס',
    bike: 'אופניים',
  },
  modes: {
    balanced: 'מאוזן',
    'rush-hour': 'שעת שיא',
    'pedestrian-friendly': 'ידידותי להולכי רגל',
  },
  suggestions: {
    'add-turn-lane': 'הוספת נתיב פנייה',
    'pedestrian-island': 'אי תנועה להולכי רגל',
    'roundabout': 'המרה לכיכר',
    'bus-priority': 'עדיפות לתחבורה ציבורית',
    'signal-coordination': 'תיאום רמזורים (גל ירוק)',
  },
};
