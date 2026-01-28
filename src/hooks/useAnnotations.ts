import { useState, useCallback } from 'react';
import {
  Junction,
  Lane,
  TrafficLight,
  Crosswalk,
  Phase,
  Point,
  AnnotationTool,
  AnnotationState,
} from '../types';

const generateId = () => crypto.randomUUID();

interface UseAnnotationsReturn {
  junction: Junction | null;
  annotationState: AnnotationState;
  setImage: (image: string, width: number, height: number) => void;
  setJunctionName: (name: string) => void;
  setTool: (tool: AnnotationTool) => void;
  addLane: (points: Point[], direction: Lane['direction'], type: Lane['type'], isMainRoad: boolean) => string;
  updateLane: (id: string, updates: Partial<Lane>) => void;
  deleteLane: (id: string) => void;
  addTrafficLight: (position: Point) => string;
  updateTrafficLight: (id: string, updates: Partial<TrafficLight>) => void;
  deleteTrafficLight: (id: string) => void;
  addCrosswalk: (points: Point[], length: number) => string;
  updateCrosswalk: (id: string, updates: Partial<Crosswalk>) => void;
  deleteCrosswalk: (id: string) => void;
  addPhase: (name: string, greenLights: string[], duration: number) => string;
  updatePhase: (id: string, updates: Partial<Phase>) => void;
  deletePhase: (id: string) => void;
  setPhases: (phases: Phase[]) => void;
  selectItem: (id: string | null) => void;
  selectMultiple: (ids: string[]) => void;
  startDrawing: () => void;
  addDrawingPoint: (point: Point) => void;
  finishDrawing: () => Point[];
  cancelDrawing: () => void;
  clearAll: () => void;
  exportJunction: () => Junction | null;
  importJunction: (junction: Junction) => void;
}

export function useAnnotations(): UseAnnotationsReturn {
  const [junction, setJunction] = useState<Junction | null>(null);
  const [annotationState, setAnnotationState] = useState<AnnotationState>({
    selectedTool: 'select',
    selectedIds: [],
    isDrawing: false,
    currentDrawingPoints: [],
  });

  const setImage = useCallback((image: string, width: number, height: number) => {
    setJunction({
      id: generateId(),
      name: '',
      image,
      imageWidth: width,
      imageHeight: height,
      lanes: [],
      trafficLights: [],
      crosswalks: [],
      phases: [],
      cycleTime: 120,
    });
  }, []);

  const setJunctionName = useCallback((name: string) => {
    setJunction(prev => prev ? { ...prev, name } : null);
  }, []);

  const setTool = useCallback((tool: AnnotationTool) => {
    setAnnotationState(prev => ({
      ...prev,
      selectedTool: tool,
      isDrawing: false,
      currentDrawingPoints: [],
    }));
  }, []);

  // Lane operations
  const addLane = useCallback((
    points: Point[],
    direction: Lane['direction'],
    type: Lane['type'],
    isMainRoad: boolean
  ): string => {
    const id = `lane-${generateId()}`;
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        lanes: [...prev.lanes, { id, points, direction, type, isMainRoad }],
      };
    });
    return id;
  }, []);

  const updateLane = useCallback((id: string, updates: Partial<Lane>) => {
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        lanes: prev.lanes.map(l => l.id === id ? { ...l, ...updates } : l),
      };
    });
  }, []);

  const deleteLane = useCallback((id: string) => {
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        lanes: prev.lanes.filter(l => l.id !== id),
        trafficLights: prev.trafficLights.map(tl => ({
          ...tl,
          controlsLanes: tl.controlsLanes.filter(laneId => laneId !== id),
        })),
      };
    });
  }, []);

  // Traffic light operations
  const addTrafficLight = useCallback((position: Point): string => {
    const id = `light-${generateId()}`;
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        trafficLights: [...prev.trafficLights, {
          id,
          position,
          controlsLanes: [],
          controlsCrosswalks: [],
        }],
      };
    });
    return id;
  }, []);

  const updateTrafficLight = useCallback((id: string, updates: Partial<TrafficLight>) => {
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        trafficLights: prev.trafficLights.map(tl =>
          tl.id === id ? { ...tl, ...updates } : tl
        ),
      };
    });
  }, []);

  const deleteTrafficLight = useCallback((id: string) => {
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        trafficLights: prev.trafficLights.filter(tl => tl.id !== id),
        phases: prev.phases.map(p => ({
          ...p,
          greenLights: p.greenLights.filter(lightId => lightId !== id),
        })),
      };
    });
  }, []);

  // Crosswalk operations
  const addCrosswalk = useCallback((points: Point[], length: number): string => {
    const id = `crosswalk-${generateId()}`;
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        crosswalks: [...prev.crosswalks, { id, points, length }],
      };
    });
    return id;
  }, []);

  const updateCrosswalk = useCallback((id: string, updates: Partial<Crosswalk>) => {
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        crosswalks: prev.crosswalks.map(cw =>
          cw.id === id ? { ...cw, ...updates } : cw
        ),
      };
    });
  }, []);

  const deleteCrosswalk = useCallback((id: string) => {
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        crosswalks: prev.crosswalks.filter(cw => cw.id !== id),
        trafficLights: prev.trafficLights.map(tl => ({
          ...tl,
          controlsCrosswalks: tl.controlsCrosswalks.filter(cwId => cwId !== id),
        })),
      };
    });
  }, []);

  // Phase operations
  const addPhase = useCallback((
    name: string,
    greenLights: string[],
    duration: number
  ): string => {
    const id = `phase-${generateId()}`;
    setJunction(prev => {
      if (!prev) return null;
      const newPhase: Phase = {
        id,
        name,
        greenLights,
        duration,
        minDuration: Math.max(10, duration - 10),
        maxDuration: duration + 20,
      };
      const newPhases = [...prev.phases, newPhase];
      const newCycleTime = newPhases.reduce((sum, p) => sum + p.duration, 0);
      return {
        ...prev,
        phases: newPhases,
        cycleTime: newCycleTime,
      };
    });
    return id;
  }, []);

  const updatePhase = useCallback((id: string, updates: Partial<Phase>) => {
    setJunction(prev => {
      if (!prev) return null;
      const newPhases = prev.phases.map(p =>
        p.id === id ? { ...p, ...updates } : p
      );
      const newCycleTime = newPhases.reduce((sum, p) => sum + p.duration, 0);
      return {
        ...prev,
        phases: newPhases,
        cycleTime: newCycleTime,
      };
    });
  }, []);

  const deletePhase = useCallback((id: string) => {
    setJunction(prev => {
      if (!prev) return null;
      const newPhases = prev.phases.filter(p => p.id !== id);
      const newCycleTime = newPhases.reduce((sum, p) => sum + p.duration, 0);
      return {
        ...prev,
        phases: newPhases,
        cycleTime: newCycleTime,
      };
    });
  }, []);

  const setPhases = useCallback((phases: Phase[]) => {
    setJunction(prev => {
      if (!prev) return null;
      const newCycleTime = phases.reduce((sum, p) => sum + p.duration, 0);
      return {
        ...prev,
        phases,
        cycleTime: newCycleTime,
      };
    });
  }, []);

  // Selection
  const selectItem = useCallback((id: string | null) => {
    setAnnotationState(prev => ({
      ...prev,
      selectedIds: id ? [id] : [],
    }));
  }, []);

  const selectMultiple = useCallback((ids: string[]) => {
    setAnnotationState(prev => ({
      ...prev,
      selectedIds: ids,
    }));
  }, []);

  // Drawing
  const startDrawing = useCallback(() => {
    setAnnotationState(prev => ({
      ...prev,
      isDrawing: true,
      currentDrawingPoints: [],
    }));
  }, []);

  const addDrawingPoint = useCallback((point: Point) => {
    setAnnotationState(prev => ({
      ...prev,
      currentDrawingPoints: [...prev.currentDrawingPoints, point],
    }));
  }, []);

  const finishDrawing = useCallback((): Point[] => {
    let points: Point[] = [];
    setAnnotationState(prev => {
      points = prev.currentDrawingPoints;
      return {
        ...prev,
        isDrawing: false,
        currentDrawingPoints: [],
      };
    });
    return points;
  }, []);

  const cancelDrawing = useCallback(() => {
    setAnnotationState(prev => ({
      ...prev,
      isDrawing: false,
      currentDrawingPoints: [],
    }));
  }, []);

  // Utility
  const clearAll = useCallback(() => {
    setJunction(prev => {
      if (!prev) return null;
      return {
        ...prev,
        lanes: [],
        trafficLights: [],
        crosswalks: [],
        phases: [],
        cycleTime: 120,
      };
    });
    setAnnotationState(prev => ({
      ...prev,
      selectedIds: [],
      isDrawing: false,
      currentDrawingPoints: [],
    }));
  }, []);

  const exportJunction = useCallback((): Junction | null => {
    return junction;
  }, [junction]);

  const importJunction = useCallback((importedJunction: Junction) => {
    setJunction(importedJunction);
  }, []);

  return {
    junction,
    annotationState,
    setImage,
    setJunctionName,
    setTool,
    addLane,
    updateLane,
    deleteLane,
    addTrafficLight,
    updateTrafficLight,
    deleteTrafficLight,
    addCrosswalk,
    updateCrosswalk,
    deleteCrosswalk,
    addPhase,
    updatePhase,
    deletePhase,
    setPhases,
    selectItem,
    selectMultiple,
    startDrawing,
    addDrawingPoint,
    finishDrawing,
    cancelDrawing,
    clearAll,
    exportJunction,
    importJunction,
  };
}
