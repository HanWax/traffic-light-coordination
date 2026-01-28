import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Stage, Layer, Image, Line, Circle, Rect, Arrow, Group, Text } from 'react-konva';
import Konva from 'konva';
import {
  Junction,
  Point,
  AnnotationTool,
  Lane,
  TrafficLight,
} from '../types';
import { elementColors, hebrewLabels } from '../data/telAvivData';

interface AnnotationCanvasProps {
  junction: Junction;
  selectedTool: AnnotationTool;
  selectedIds: string[];
  isDrawing: boolean;
  currentDrawingPoints: Point[];
  onAddLane: (points: Point[], direction: Lane['direction'], type: Lane['type'], isMainRoad: boolean) => void;
  onAddTrafficLight: (position: Point) => void;
  onAddCrosswalk: (points: Point[], length: number) => void;
  onSelectItem: (id: string | null) => void;
  onStartDrawing: () => void;
  onAddDrawingPoint: (point: Point) => void;
  onFinishDrawing: () => Point[];
  onUpdateLane: (id: string, updates: Partial<Lane>) => void;
  onUpdateTrafficLight: (id: string, updates: Partial<TrafficLight>) => void;
  onDeleteItem: (id: string, type: 'lane' | 'traffic-light' | 'crosswalk') => void;
}

export function AnnotationCanvas({
  junction,
  selectedTool,
  selectedIds,
  isDrawing,
  currentDrawingPoints,
  onAddLane,
  onAddTrafficLight,
  onAddCrosswalk,
  onSelectItem,
  onStartDrawing,
  onAddDrawingPoint,
  onFinishDrawing,
  onUpdateTrafficLight,
}: AnnotationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // Lane creation dialog state
  const [pendingLane, setPendingLane] = useState<{
    points: Point[];
    position: { x: number; y: number };
  } | null>(null);

  // Load image
  useEffect(() => {
    if (junction.image) {
      const img = new window.Image();
      img.src = junction.image;
      img.onload = () => {
        setImage(img);
        // Fit image to canvas
        if (containerRef.current) {
          const containerWidth = containerRef.current.offsetWidth;
          const containerHeight = containerRef.current.offsetHeight;
          const scaleX = containerWidth / img.width;
          const scaleY = containerHeight / img.height;
          const newScale = Math.min(scaleX, scaleY, 1);
          setScale(newScale);
          setPosition({
            x: (containerWidth - img.width * newScale) / 2,
            y: (containerHeight - img.height * newScale) / 2,
          });
        }
      };
    }
  }, [junction.image]);

  // Handle container resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setStageSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Convert stage coordinates to image coordinates
  const stageToImage = useCallback((stageX: number, stageY: number): Point => {
    return {
      x: (stageX - position.x) / scale,
      y: (stageY - position.y) / scale,
    };
  }, [position, scale]);

  // Handle stage click
  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;

    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return;

    const imagePoint = stageToImage(pointerPos.x, pointerPos.y);

    // Check if clicking on background
    if (e.target === stage || e.target.name() === 'background-image') {
      onSelectItem(null);
    }

    switch (selectedTool) {
      case 'traffic-light':
        onAddTrafficLight(imagePoint);
        break;

      case 'lane':
        if (!isDrawing) {
          onStartDrawing();
          onAddDrawingPoint(imagePoint);
        } else {
          onAddDrawingPoint(imagePoint);
        }
        break;

      case 'crosswalk':
        if (!isDrawing) {
          onStartDrawing();
          onAddDrawingPoint(imagePoint);
        }
        break;
    }
  }, [selectedTool, isDrawing, stageToImage, onAddTrafficLight, onStartDrawing, onAddDrawingPoint, onSelectItem]);

  // Handle double click to finish lane drawing
  const handleDoubleClick = useCallback(() => {
    if (selectedTool === 'lane' && isDrawing && currentDrawingPoints.length >= 2) {
      const points = onFinishDrawing();
      // Show lane configuration dialog
      const stage = stageRef.current;
      if (stage) {
        const pointerPos = stage.getPointerPosition();
        if (pointerPos) {
          setPendingLane({ points, position: pointerPos });
        }
      }
    }
  }, [selectedTool, isDrawing, currentDrawingPoints.length, onFinishDrawing]);

  // Handle mouse up for crosswalk
  const handleMouseUp = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool === 'crosswalk' && isDrawing && currentDrawingPoints.length >= 1) {
      const stage = e.target.getStage();
      if (!stage) return;

      const pointerPos = stage.getPointerPosition();
      if (!pointerPos) return;

      const endPoint = stageToImage(pointerPos.x, pointerPos.y);
      const startPoint = currentDrawingPoints[0];

      // Calculate crosswalk rectangle
      const points = [
        startPoint,
        { x: endPoint.x, y: startPoint.y },
        endPoint,
        { x: startPoint.x, y: endPoint.y },
      ];

      // Estimate length in meters (assuming ~10 pixels per meter at default scale)
      const length = Math.sqrt(
        Math.pow(endPoint.x - startPoint.x, 2) + Math.pow(endPoint.y - startPoint.y, 2)
      ) / 10;

      onAddCrosswalk(points, Math.round(length));
      onFinishDrawing();
    }
  }, [selectedTool, isDrawing, currentDrawingPoints, stageToImage, onAddCrosswalk, onFinishDrawing]);

  // Handle wheel for zoom
  const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();

    const stage = e.target.getStage();
    if (!stage) return;

    const oldScale = scale;
    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return;

    const mousePointTo = {
      x: (pointerPos.x - position.x) / oldScale,
      y: (pointerPos.y - position.y) / oldScale,
    };

    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const newScale = direction > 0 ? oldScale * 1.1 : oldScale / 1.1;
    const clampedScale = Math.max(0.1, Math.min(5, newScale));

    setScale(clampedScale);
    setPosition({
      x: pointerPos.x - mousePointTo.x * clampedScale,
      y: pointerPos.y - mousePointTo.y * clampedScale,
    });
  }, [scale, position]);

  // Handle drag for panning
  const handleDragEnd = useCallback((e: Konva.KonvaEventObject<DragEvent>) => {
    if (selectedTool === 'pan') {
      setPosition({
        x: e.target.x(),
        y: e.target.y(),
      });
    }
  }, [selectedTool]);

  // Complete lane creation
  const completeLaneCreation = useCallback((
    direction: Lane['direction'],
    type: Lane['type'],
    isMainRoad: boolean
  ) => {
    if (pendingLane) {
      onAddLane(pendingLane.points, direction, type, isMainRoad);
      setPendingLane(null);
    }
  }, [pendingLane, onAddLane]);

  // Render lanes
  const renderLanes = () => {
    return junction.lanes.map((lane) => {
      const isSelected = selectedIds.includes(lane.id);
      const flatPoints = lane.points.flatMap(p => [p.x, p.y]);
      const color = elementColors.lane[lane.type];

      // Calculate arrow position for direction indicator
      const midIndex = Math.floor(lane.points.length / 2);
      const arrowStart = lane.points[Math.max(0, midIndex - 1)];
      const arrowEnd = lane.points[Math.min(lane.points.length - 1, midIndex)];

      return (
        <Group key={lane.id}>
          <Line
            points={flatPoints}
            stroke={isSelected ? '#3B82F6' : color}
            strokeWidth={isSelected ? 8 : 6}
            lineCap="round"
            lineJoin="round"
            opacity={0.8}
            onClick={() => onSelectItem(lane.id)}
            onTap={() => onSelectItem(lane.id)}
          />
          {/* Direction arrow */}
          {arrowStart && arrowEnd && (
            <Arrow
              points={[arrowStart.x, arrowStart.y, arrowEnd.x, arrowEnd.y]}
              stroke={isSelected ? '#3B82F6' : '#FFF'}
              fill={isSelected ? '#3B82F6' : '#FFF'}
              strokeWidth={2}
              pointerLength={10}
              pointerWidth={8}
            />
          )}
          {/* Lane type indicator */}
          {lane.points.length > 0 && (
            <Text
              x={lane.points[0].x - 15}
              y={lane.points[0].y - 20}
              text={lane.type === 'bus' ? 'B' : lane.type === 'bike' ? '🚲' : ''}
              fontSize={12}
              fill="#FFF"
            />
          )}
        </Group>
      );
    });
  };

  // Render traffic lights
  const renderTrafficLights = () => {
    return junction.trafficLights.map((light) => {
      const isSelected = selectedIds.includes(light.id);

      return (
        <Group
          key={light.id}
          x={light.position.x}
          y={light.position.y}
          draggable
          onDragEnd={(e) => {
            onUpdateTrafficLight(light.id, {
              position: { x: e.target.x(), y: e.target.y() },
            });
          }}
          onClick={() => onSelectItem(light.id)}
          onTap={() => onSelectItem(light.id)}
        >
          {/* Traffic light housing */}
          <Rect
            x={-10}
            y={-25}
            width={20}
            height={50}
            fill={elementColors.trafficLight.housing}
            cornerRadius={4}
            stroke={isSelected ? '#3B82F6' : 'transparent'}
            strokeWidth={2}
          />
          {/* Red light */}
          <Circle x={0} y={-15} radius={6} fill={elementColors.trafficLight.red} />
          {/* Yellow light */}
          <Circle x={0} y={0} radius={6} fill={elementColors.trafficLight.yellow} />
          {/* Green light */}
          <Circle x={0} y={15} radius={6} fill={elementColors.trafficLight.green} />
        </Group>
      );
    });
  };

  // Render crosswalks
  const renderCrosswalks = () => {
    return junction.crosswalks.map((crosswalk) => {
      const isSelected = selectedIds.includes(crosswalk.id);

      if (crosswalk.points.length < 4) return null;

      const minX = Math.min(...crosswalk.points.map(p => p.x));
      const maxX = Math.max(...crosswalk.points.map(p => p.x));
      const minY = Math.min(...crosswalk.points.map(p => p.y));
      const maxY = Math.max(...crosswalk.points.map(p => p.y));

      const width = maxX - minX;
      const height = maxY - minY;
      const stripeCount = Math.floor(Math.max(width, height) / 8);

      return (
        <Group key={crosswalk.id}>
          {/* Background */}
          <Rect
            x={minX}
            y={minY}
            width={width}
            height={height}
            fill={elementColors.crosswalk.background}
            opacity={0.5}
            stroke={isSelected ? '#3B82F6' : 'transparent'}
            strokeWidth={2}
            onClick={() => onSelectItem(crosswalk.id)}
            onTap={() => onSelectItem(crosswalk.id)}
          />
          {/* Stripes */}
          {Array.from({ length: stripeCount }).map((_, i) => {
            const isVertical = width < height;
            if (isVertical) {
              const stripeY = minY + (i * height / stripeCount);
              return (
                <Rect
                  key={i}
                  x={minX + 2}
                  y={stripeY}
                  width={width - 4}
                  height={height / stripeCount / 2}
                  fill={elementColors.crosswalk.stripes}
                />
              );
            } else {
              const stripeX = minX + (i * width / stripeCount);
              return (
                <Rect
                  key={i}
                  x={stripeX}
                  y={minY + 2}
                  width={width / stripeCount / 2}
                  height={height - 4}
                  fill={elementColors.crosswalk.stripes}
                />
              );
            }
          })}
        </Group>
      );
    });
  };

  // Render current drawing
  const renderCurrentDrawing = () => {
    if (!isDrawing || currentDrawingPoints.length === 0) return null;

    if (selectedTool === 'lane') {
      const flatPoints = currentDrawingPoints.flatMap(p => [p.x, p.y]);
      return (
        <Line
          points={flatPoints}
          stroke="#3B82F6"
          strokeWidth={6}
          lineCap="round"
          lineJoin="round"
          dash={[10, 5]}
          opacity={0.7}
        />
      );
    }

    if (selectedTool === 'crosswalk' && currentDrawingPoints.length === 1) {
      return (
        <Circle
          x={currentDrawingPoints[0].x}
          y={currentDrawingPoints[0].y}
          radius={5}
          fill="#3B82F6"
        />
      );
    }

    return null;
  };

  return (
    <div ref={containerRef} className="w-full h-full bg-gray-800 relative">
      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        onClick={handleStageClick}
        onDblClick={handleDoubleClick}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        draggable={selectedTool === 'pan'}
        onDragEnd={handleDragEnd}
        x={position.x}
        y={position.y}
        scaleX={scale}
        scaleY={scale}
      >
        <Layer>
          {/* Background image */}
          {image && (
            <Image
              name="background-image"
              image={image}
              x={0}
              y={0}
            />
          )}

          {/* Annotations */}
          {renderCrosswalks()}
          {renderLanes()}
          {renderTrafficLights()}
          {renderCurrentDrawing()}
        </Layer>
      </Stage>

      {/* Lane configuration dialog */}
      {pendingLane && (
        <div
          className="absolute bg-white rounded-lg shadow-xl p-4 z-10"
          style={{
            left: Math.min(pendingLane.position.x, stageSize.width - 250),
            top: Math.min(pendingLane.position.y, stageSize.height - 200),
          }}
        >
          <h3 className="font-semibold mb-3 text-right">הגדרת נתיב</h3>

          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1 text-right">כיוון</label>
              <div className="flex gap-2">
                {(['straight', 'left', 'right'] as const).map((dir) => (
                  <button
                    key={dir}
                    onClick={() => completeLaneCreation(dir, 'car', false)}
                    className="px-3 py-1 border rounded hover:bg-gray-100 text-sm"
                  >
                    {hebrewLabels.directions[dir]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t">
              <button
                onClick={() => completeLaneCreation('straight', 'bus', false)}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm"
              >
                אוטובוס
              </button>
              <button
                onClick={() => completeLaneCreation('straight', 'bike', false)}
                className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm"
              >
                אופניים
              </button>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t">
              <input
                type="checkbox"
                id="mainRoad"
                onChange={(e) => {
                  if (e.target.checked) {
                    completeLaneCreation('straight', 'car', true);
                  }
                }}
              />
              <label htmlFor="mainRoad" className="text-sm">דרך ראשית</label>
            </div>

            <button
              onClick={() => setPendingLane(null)}
              className="w-full mt-2 px-3 py-1 text-gray-500 text-sm hover:bg-gray-100 rounded"
            >
              ביטול
            </button>
          </div>
        </div>
      )}

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <button
          onClick={() => setScale(s => Math.min(5, s * 1.2))}
          className="w-8 h-8 bg-white rounded shadow flex items-center justify-center hover:bg-gray-100"
        >
          +
        </button>
        <button
          onClick={() => setScale(s => Math.max(0.1, s / 1.2))}
          className="w-8 h-8 bg-white rounded shadow flex items-center justify-center hover:bg-gray-100"
        >
          -
        </button>
        <button
          onClick={() => {
            setScale(1);
            setPosition({ x: 0, y: 0 });
          }}
          className="w-8 h-8 bg-white rounded shadow flex items-center justify-center hover:bg-gray-100 text-xs"
        >
          1:1
        </button>
      </div>

      {/* Scale indicator */}
      <div className="absolute bottom-4 left-4 bg-white/80 px-2 py-1 rounded text-sm">
        {Math.round(scale * 100)}%
      </div>
    </div>
  );
}
