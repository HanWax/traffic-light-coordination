import { useState } from 'react';
import { Junction, Phase, OptimizationMode, OptimizationResult } from '../types';
import { optimizeJunction } from '../lib/optimizer';
import { hebrewLabels, defaultPhaseTemplates } from '../data/telAvivData';

interface ParameterPanelProps {
  junction: Junction | null;
  onOptimize: (result: OptimizationResult) => void;
  onPhasesChange: (phases: Phase[]) => void;
  mode: OptimizationMode;
  onModeChange: (mode: OptimizationMode) => void;
}

export function ParameterPanel({ junction, onOptimize, onPhasesChange, mode, onModeChange }: ParameterPanelProps) {
  const [isOptimizing, setIsOptimizing] = useState(false);

  const handleAddDefaultPhases = () => {
    if (!junction) return;

    const newPhases: Phase[] = defaultPhaseTemplates.map((template) => ({
      id: `phase-${crypto.randomUUID()}`,
      name: template.name,
      greenLights: [], // User needs to assign lights
      duration: template.duration,
      minDuration: template.minDuration,
      maxDuration: template.maxDuration,
    }));

    onPhasesChange(newPhases);
  };

  const handleOptimize = () => {
    if (!junction || junction.phases.length === 0) return;

    setIsOptimizing(true);

    // Simulate processing time for UX
    setTimeout(() => {
      const result = optimizeJunction(junction, mode);
      onOptimize(result);
      onPhasesChange(result.optimizedPhases);
      setIsOptimizing(false);
    }, 500);
  };

  const handlePhaseChange = (phaseId: string, field: keyof Phase, value: number | string) => {
    if (!junction) return;

    const updatedPhases = junction.phases.map(phase => {
      if (phase.id === phaseId) {
        return { ...phase, [field]: value };
      }
      return phase;
    });

    onPhasesChange(updatedPhases);
  };

  const handleDeletePhase = (phaseId: string) => {
    if (!junction) return;
    onPhasesChange(junction.phases.filter(p => p.id !== phaseId));
  };

  const handleAddPhase = () => {
    if (!junction) return;

    const newPhase: Phase = {
      id: `phase-${crypto.randomUUID()}`,
      name: `פאזה ${junction.phases.length + 1}`,
      greenLights: [],
      duration: 30,
      minDuration: 15,
      maxDuration: 60,
    };

    onPhasesChange([...junction.phases, newPhase]);
  };

  if (!junction) {
    return (
      <div className="p-6 text-center text-paper-muted">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-ink-medium flex items-center justify-center">
          <svg className="w-8 h-8 text-paper-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        יש להעלות תמונה תחילה
      </div>
    );
  }

  const totalCycleTime = junction.phases.reduce((sum, p) => sum + p.duration, 0);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Optimization Mode - Enhanced */}
      <div className="p-5 border-b border-paper/5 relative">
        <h3 className="font-display font-semibold mb-4 text-right text-paper flex items-center justify-end gap-2">
          <span>מצב אופטימיזציה</span>
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        </h3>
        <div className="space-y-3">
          {(['balanced', 'rush-hour', 'pedestrian-friendly'] as const).map((modeOption, index) => {
            const icons = {
              'balanced': (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              ),
              'rush-hour': (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              ),
              'pedestrian-friendly': (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              ),
            };
            const gradients = {
              'balanced': 'from-accent to-purple',
              'rush-hour': 'from-amber to-orange-500',
              'pedestrian-friendly': 'from-emerald to-teal-500',
            };
            return (
              <label
                key={modeOption}
                className={`
                  stagger-item flex items-center gap-4 p-4 rounded-2xl cursor-pointer border transition-all duration-300 ease-smooth group relative overflow-hidden
                  ${mode === modeOption
                    ? 'border-transparent shadow-glow-sm'
                    : 'border-paper/5 hover:border-paper/15 bg-ink-light/50 hover:bg-ink-medium/50'
                  }
                `}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {/* Active state gradient background */}
                {mode === modeOption && (
                  <div className={`absolute inset-0 bg-gradient-to-r ${gradients[modeOption]} opacity-15`} />
                )}

                {/* Icon */}
                <div className={`
                  w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300
                  ${mode === modeOption
                    ? `bg-gradient-to-br ${gradients[modeOption]} text-white shadow-lg`
                    : 'bg-ink-medium text-paper-muted group-hover:bg-ink-light'
                  }
                `}>
                  {icons[modeOption]}
                </div>

                <div className="text-right flex-1 relative z-10">
                  <div className={`font-semibold transition-colors duration-300 ${mode === modeOption ? 'text-paper' : 'text-paper-muted group-hover:text-paper'}`}>
                    {hebrewLabels.modes[modeOption]}
                  </div>
                  <div className="text-xs text-paper-muted/70 mt-0.5">
                    {modeOption === 'balanced' && 'איזון בין כלי רכב להולכי רגל'}
                    {modeOption === 'rush-hour' && 'עדיפות לתפוקת כלי רכב'}
                    {modeOption === 'pedestrian-friendly' && 'מחזורים קצרים, חצייה תכופה'}
                  </div>
                </div>

                <input
                  type="radio"
                  name="mode"
                  checked={mode === modeOption}
                  onChange={() => onModeChange(modeOption)}
                  className="sr-only"
                />

                {/* Checkmark for selected */}
                {mode === modeOption && (
                  <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${gradients[modeOption]} flex items-center justify-center flex-shrink-0`}>
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </label>
            );
          })}
        </div>
      </div>

      {/* Phases */}
      <div className="flex-1 overflow-y-auto p-5">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={handleAddPhase}
            className="text-sm text-accent hover:text-accent-hover transition-colors duration-200 flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            הוסף פאזה
          </button>
          <h3 className="font-semibold text-paper">פאזות ({junction.phases.length})</h3>
        </div>

        {junction.phases.length === 0 ? (
          <div className="text-center py-10">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-ink-medium flex items-center justify-center">
              <svg className="w-8 h-8 text-paper-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-paper-muted text-sm mb-5">
              אין פאזות מוגדרות
            </p>
            <button
              onClick={handleAddDefaultPhases}
              className="btn-primary text-sm"
            >
              הוסף פאזות ברירת מחדל
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {junction.phases.map((phase) => (
              <div
                key={phase.id}
                className="card p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <button
                    onClick={() => handleDeletePhase(phase.id)}
                    className="text-red-400 hover:text-red-300 text-sm transition-colors duration-200"
                  >
                    מחק
                  </button>
                  <input
                    type="text"
                    value={phase.name}
                    onChange={(e) => handlePhaseChange(phase.id, 'name', e.target.value)}
                    className="font-medium text-right bg-transparent border-b border-transparent hover:border-paper/20 focus:border-accent focus:outline-none text-paper"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="text-xs text-paper-muted/70 block text-right mb-2">
                      משך (שניות)
                    </label>
                    <input
                      type="range"
                      min={phase.minDuration}
                      max={phase.maxDuration}
                      value={phase.duration}
                      onChange={(e) => handlePhaseChange(phase.id, 'duration', parseInt(e.target.value))}
                      className="w-full accent-accent"
                    />
                  </div>
                  <div className="text-center min-w-[70px]">
                    <input
                      type="number"
                      value={phase.duration}
                      onChange={(e) => handlePhaseChange(phase.id, 'duration', parseInt(e.target.value) || 0)}
                      className="w-16 text-center rounded-lg px-2 py-1.5 text-sm"
                      min={phase.minDuration}
                      max={phase.maxDuration}
                    />
                    <div className="text-xs text-paper-muted/50 mt-1">שנ'</div>
                  </div>
                </div>

                {/* Assigned lights indicator */}
                <div className="mt-3 text-xs text-right">
                  {phase.greenLights.length > 0 ? (
                    <span className="text-accent">
                      {phase.greenLights.length} רמזורים מוקצים
                    </span>
                  ) : (
                    <span className="text-paper-muted/50">לא הוקצו רמזורים</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cycle time summary */}
        {junction.phases.length > 0 && (
          <div className="mt-5 p-4 bg-ink-medium rounded-xl border border-paper/5">
            <div className="flex justify-between text-sm">
              <span className="font-bold text-accent">{totalCycleTime} שניות</span>
              <span className="text-paper-muted">זמן מחזור כולל:</span>
            </div>
            {totalCycleTime > 120 && (
              <div className="text-xs text-amber-400 mt-2 text-right flex items-center justify-end gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                מחזור ארוך מהמומלץ (120 שניות)
              </div>
            )}
          </div>
        )}
      </div>

      {/* Optimize button - FABULOUS */}
      <div className="p-5 border-t border-paper/5 bg-ink-light/50 relative overflow-hidden">
        {/* Subtle gradient glow */}
        <div className="absolute inset-0 bg-gradient-to-t from-accent/5 to-transparent pointer-events-none" />

        <button
          onClick={handleOptimize}
          disabled={junction.phases.length === 0 || isOptimizing}
          className={`
            relative w-full py-4 rounded-2xl font-bold text-lg transition-all duration-500 ease-smooth overflow-hidden
            ${junction.phases.length === 0 || isOptimizing
              ? 'bg-ink-medium text-paper-muted/50 cursor-not-allowed'
              : 'btn-fabulous group'
            }
          `}
        >
          {isOptimizing ? (
            <span className="flex items-center justify-center gap-3 relative z-10">
              <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="animate-pulse">מחשב...</span>
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2 relative z-10">
              <svg className="w-6 h-6 group-hover:animate-bounce-soft" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              בצע אופטימיזציה
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
