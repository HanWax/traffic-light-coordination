import { Stage, Layer, Circle, Rect, Group, Line } from 'react-konva';
import { Junction, Phase, SimulationState } from '../types';
import { getTrafficLightState, TICK_DURATION } from '../lib/simulator';
import { elementColors } from '../data/telAvivData';

interface SimulationCanvasProps {
  junction: Junction;
  phases: Phase[];
  state: SimulationState;
  width: number;
  height: number;
  label?: string;
}

export function SimulationCanvas({
  junction,
  phases,
  state,
  width,
  height,
  label,
}: SimulationCanvasProps) {
  // Calculate scale to fit junction in canvas
  const scale = Math.min(
    width / junction.imageWidth,
    height / junction.imageHeight,
    1
  ) * 0.9;

  const offsetX = (width - junction.imageWidth * scale) / 2;
  const offsetY = (height - junction.imageHeight * scale) / 2;

  // Current phase info
  const currentPhase = phases[state.currentPhaseIndex];
  const secondsRemaining = Math.ceil(state.phaseTimeRemaining * TICK_DURATION / 1000);

  return (
    <div className="relative bg-gray-900 rounded-lg overflow-hidden">
      {/* Label */}
      {label && (
        <div className="absolute top-2 right-2 bg-black/50 text-white px-3 py-1 rounded text-sm z-10">
          {label}
        </div>
      )}

      {/* Phase timer */}
      <div className="absolute top-2 left-2 bg-black/50 text-white px-3 py-1 rounded text-sm z-10">
        {currentPhase?.name || 'N/A'}: {secondsRemaining}s
      </div>

      <Stage width={width} height={height}>
        <Layer offsetX={-offsetX} offsetY={-offsetY} scaleX={scale} scaleY={scale}>
          {/* Background (simplified representation) */}
          <Rect
            x={0}
            y={0}
            width={junction.imageWidth}
            height={junction.imageHeight}
            fill="#374151"
          />

          {/* Lanes as paths */}
          {junction.lanes.map((lane) => {
            const flatPoints = lane.points.flatMap(p => [p.x, p.y]);
            return (
              <Line
                key={lane.id}
                points={flatPoints}
                stroke="#6B7280"
                strokeWidth={20}
                lineCap="round"
                lineJoin="round"
              />
            );
          })}

          {/* Crosswalks */}
          {junction.crosswalks.map((crosswalk) => {
            if (crosswalk.points.length < 2) return null;
            const minX = Math.min(...crosswalk.points.map(p => p.x));
            const maxX = Math.max(...crosswalk.points.map(p => p.x));
            const minY = Math.min(...crosswalk.points.map(p => p.y));
            const maxY = Math.max(...crosswalk.points.map(p => p.y));

            return (
              <Rect
                key={crosswalk.id}
                x={minX}
                y={minY}
                width={maxX - minX}
                height={maxY - minY}
                fill="#9CA3AF"
                opacity={0.5}
              />
            );
          })}

          {/* Traffic lights */}
          {junction.trafficLights.map((light) => {
            const lightState = getTrafficLightState(
              light.id,
              phases,
              state.currentPhaseIndex,
              state.phaseTimeRemaining
            );

            const colors = {
              red: lightState === 'red' ? '#EF4444' : '#7F1D1D',
              yellow: lightState === 'yellow' ? '#F59E0B' : '#78350F',
              green: lightState === 'green' ? '#10B981' : '#064E3B',
            };

            return (
              <Group key={light.id} x={light.position.x} y={light.position.y}>
                <Rect
                  x={-8}
                  y={-20}
                  width={16}
                  height={40}
                  fill="#1F2937"
                  cornerRadius={3}
                />
                <Circle x={0} y={-12} radius={5} fill={colors.red} />
                <Circle x={0} y={0} radius={5} fill={colors.yellow} />
                <Circle x={0} y={12} radius={5} fill={colors.green} />
              </Group>
            );
          })}

          {/* Vehicles */}
          {state.vehicles.map((vehicle) => {
            const size = vehicle.type === 'bus' ? 12 : vehicle.type === 'bike' ? 4 : 8;

            return (
              <Group key={vehicle.id} x={vehicle.position.x} y={vehicle.position.y}>
                <Rect
                  x={-size / 2}
                  y={-size}
                  width={size}
                  height={size * 1.5}
                  fill={vehicle.color}
                  cornerRadius={2}
                />
                {vehicle.speed === 0 && (
                  <Circle
                    x={0}
                    y={-size - 5}
                    radius={3}
                    fill="#EF4444"
                  />
                )}
              </Group>
            );
          })}

          {/* Pedestrians */}
          {state.pedestrians.map((pedestrian) => (
            <Circle
              key={pedestrian.id}
              x={pedestrian.position.x}
              y={pedestrian.position.y}
              radius={4}
              fill={elementColors.pedestrian}
            />
          ))}
        </Layer>
      </Stage>

      {/* Stats overlay */}
      <div className="absolute bottom-2 left-2 right-2 flex justify-between text-xs text-white/70">
        <span>רכבים: {state.vehicles.length}</span>
        <span>המתנה: {state.totalVehicleWaitTime.toFixed(0)}s</span>
      </div>
    </div>
  );
}

interface ComparisonViewProps {
  junction: Junction;
  originalPhases: Phase[];
  optimizedPhases: Phase[];
  beforeState: SimulationState;
  afterState: SimulationState;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export function ComparisonView({
  junction,
  originalPhases,
  optimizedPhases,
  beforeState,
  afterState,
  isRunning,
  onStart,
  onPause,
  onReset,
  speed,
  onSpeedChange,
}: ComparisonViewProps) {
  const canvasWidth = 400;
  const canvasHeight = 300;

  return (
    <div className="flex flex-col h-full">
      {/* Controls */}
      <div className="flex items-center justify-center gap-4 p-4 bg-gray-100 border-b">
        <button
          onClick={isRunning ? onPause : onStart}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          {isRunning ? (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
              עצור
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
              הפעל
            </>
          )}
        </button>

        <button
          onClick={onReset}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
        >
          אפס
        </button>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">מהירות:</span>
          <select
            value={speed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="border rounded px-2 py-1"
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={4}>4x</option>
          </select>
        </div>
      </div>

      {/* Side by side canvases */}
      <div className="flex-1 flex gap-4 p-4 overflow-auto">
        <div className="flex-1 min-w-0">
          <h3 className="text-center font-semibold mb-2 text-red-600">לפני</h3>
          <SimulationCanvas
            junction={junction}
            phases={originalPhases}
            state={beforeState}
            width={canvasWidth}
            height={canvasHeight}
            label="מצב קיים"
          />
          <div className="mt-2 text-center text-sm text-gray-600">
            זמן מחזור: {originalPhases.reduce((s, p) => s + p.duration, 0)}s
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-center font-semibold mb-2 text-green-600">אחרי</h3>
          <SimulationCanvas
            junction={junction}
            phases={optimizedPhases}
            state={afterState}
            width={canvasWidth}
            height={canvasHeight}
            label="מצב מותאם"
          />
          <div className="mt-2 text-center text-sm text-gray-600">
            זמן מחזור: {optimizedPhases.reduce((s, p) => s + p.duration, 0)}s
          </div>
        </div>
      </div>

      {/* Comparison stats */}
      <div className="p-4 bg-gray-50 border-t">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-red-600">
              {beforeState.totalVehicleWaitTime.toFixed(1)}s
            </div>
            <div className="text-sm text-gray-500">המתנה מצטברת (לפני)</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {afterState.totalVehicleWaitTime.toFixed(1)}s
            </div>
            <div className="text-sm text-gray-500">המתנה מצטברת (אחרי)</div>
          </div>
        </div>

        {beforeState.totalVehicleWaitTime > 0 && (
          <div className="mt-3 text-center">
            <span className="text-lg font-semibold text-green-600">
              {Math.max(0, ((beforeState.totalVehicleWaitTime - afterState.totalVehicleWaitTime) / beforeState.totalVehicleWaitTime * 100)).toFixed(0)}%
            </span>
            <span className="text-gray-600 mr-2">שיפור בזמן המתנה</span>
          </div>
        )}
      </div>
    </div>
  );
}
