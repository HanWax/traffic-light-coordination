import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Junction,
  Phase,
  SimulationState,
} from '../types';
import {
  createInitialSimulationState,
  initializeSimulation,
  simulationTick,
  calculateSimulationStats,
  TICK_DURATION,
} from '../lib/simulator';

interface UseSimulationReturn {
  state: SimulationState;
  isRunning: boolean;
  stats: {
    avgVehicleWait: number;
    avgPedestrianWait: number;
    vehiclesProcessed: number;
    pedestriansProcessed: number;
  };
  start: () => void;
  pause: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  speed: number;
}

export function useSimulation(
  junction: Junction | null,
  phases: Phase[]
): UseSimulationReturn {
  const [state, setState] = useState<SimulationState>(createInitialSimulationState());
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeedState] = useState(1);

  const junctionRef = useRef(junction);
  const phasesRef = useRef(phases);

  // Keep refs updated
  useEffect(() => {
    junctionRef.current = junction;
    phasesRef.current = phases;
  }, [junction, phases]);

  // Animation loop effect
  useEffect(() => {
    if (!isRunning) return;

    let animationFrameId: number;
    let lastTickTime = 0;

    const loop = (timestamp: number) => {
      if (!lastTickTime) {
        lastTickTime = timestamp;
      }

      const elapsed = timestamp - lastTickTime;
      const adjustedTickDuration = TICK_DURATION / speed;

      if (elapsed >= adjustedTickDuration) {
        const currentJunction = junctionRef.current;
        const currentPhases = phasesRef.current;

        if (currentJunction && currentPhases.length > 0) {
          setState(prevState => simulationTick(prevState, currentJunction, currentPhases));
        }
        lastTickTime = timestamp;
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isRunning, speed]);

  const start = useCallback(() => {
    if (!junction || phases.length === 0) return;

    setState(prevState => {
      if (prevState.time === 0) {
        return initializeSimulation(junction, phases);
      }
      return prevState;
    });

    setIsRunning(true);
  }, [junction, phases]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    if (junction && phases.length > 0) {
      setState(initializeSimulation(junction, phases));
    } else {
      setState(createInitialSimulationState());
    }
  }, [junction, phases]);

  const setSpeed = useCallback((newSpeed: number) => {
    setSpeedState(Math.max(0.25, Math.min(4, newSpeed)));
  }, []);

  const stats = calculateSimulationStats(state);

  return {
    state,
    isRunning,
    stats,
    start,
    pause,
    reset,
    setSpeed,
    speed,
  };
}

/**
 * Hook for running before/after comparison simulations
 */
export function useComparisonSimulation(
  junction: Junction | null,
  originalPhases: Phase[],
  optimizedPhases: Phase[]
): {
  beforeState: SimulationState;
  afterState: SimulationState;
  beforeStats: ReturnType<typeof calculateSimulationStats>;
  afterStats: ReturnType<typeof calculateSimulationStats>;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
  speed: number;
  setSpeed: (speed: number) => void;
} {
  const [beforeState, setBeforeState] = useState<SimulationState>(createInitialSimulationState());
  const [afterState, setAfterState] = useState<SimulationState>(createInitialSimulationState());
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeedState] = useState(1);

  const junctionRef = useRef(junction);
  const originalPhasesRef = useRef(originalPhases);
  const optimizedPhasesRef = useRef(optimizedPhases);

  useEffect(() => {
    junctionRef.current = junction;
    originalPhasesRef.current = originalPhases;
    optimizedPhasesRef.current = optimizedPhases;
  }, [junction, originalPhases, optimizedPhases]);

  // Animation loop effect
  useEffect(() => {
    if (!isRunning) return;

    let animationFrameId: number;
    let lastTickTime = 0;

    const loop = (timestamp: number) => {
      if (!lastTickTime) {
        lastTickTime = timestamp;
      }

      const elapsed = timestamp - lastTickTime;
      const adjustedTickDuration = TICK_DURATION / speed;

      if (elapsed >= adjustedTickDuration) {
        const currentJunction = junctionRef.current;
        const currentOriginalPhases = originalPhasesRef.current;
        const currentOptimizedPhases = optimizedPhasesRef.current;

        if (currentJunction) {
          if (currentOriginalPhases.length > 0) {
            setBeforeState(prev => simulationTick(prev, currentJunction, currentOriginalPhases));
          }
          if (currentOptimizedPhases.length > 0) {
            setAfterState(prev => simulationTick(prev, currentJunction, currentOptimizedPhases));
          }
        }
        lastTickTime = timestamp;
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isRunning, speed]);

  const start = useCallback(() => {
    if (!junction) return;

    if (originalPhases.length > 0) {
      setBeforeState(prevState => {
        if (prevState.time === 0) {
          return initializeSimulation(junction, originalPhases);
        }
        return prevState;
      });
    }
    if (optimizedPhases.length > 0) {
      setAfterState(prevState => {
        if (prevState.time === 0) {
          return initializeSimulation(junction, optimizedPhases);
        }
        return prevState;
      });
    }

    setIsRunning(true);
  }, [junction, originalPhases, optimizedPhases]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    if (junction) {
      if (originalPhases.length > 0) {
        setBeforeState(initializeSimulation(junction, originalPhases));
      }
      if (optimizedPhases.length > 0) {
        setAfterState(initializeSimulation(junction, optimizedPhases));
      }
    } else {
      setBeforeState(createInitialSimulationState());
      setAfterState(createInitialSimulationState());
    }
  }, [junction, originalPhases, optimizedPhases]);

  const setSpeed = useCallback((newSpeed: number) => {
    setSpeedState(Math.max(0.25, Math.min(4, newSpeed)));
  }, []);

  return {
    beforeState,
    afterState,
    beforeStats: calculateSimulationStats(beforeState),
    afterStats: calculateSimulationStats(afterState),
    isRunning,
    start,
    pause,
    reset,
    speed,
    setSpeed,
  };
}
