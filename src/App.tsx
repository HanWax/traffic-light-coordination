import { useState, useCallback } from 'react';
import { ImageUpload } from './components/ImageUpload';
import { AnnotationCanvas } from './components/AnnotationCanvas';
import { AnnotationTools } from './components/AnnotationTools';
import { ParameterPanel } from './components/ParameterPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { LetterGenerator } from './components/LetterGenerator';
import { ComparisonView } from './components/SimulationCanvas';
import { useAnnotations } from './hooks/useAnnotations';
import { useComparisonSimulation } from './hooks/useSimulation';
import { calculateHoursSaved } from './lib/hoursCalculator';
import { OptimizationResult, Phase, HoursSavedResult, OptimizationMode } from './types';

type Tab = 'annotate' | 'simulate' | 'results' | 'letter';

function App() {
  const {
    junction,
    annotationState,
    setImage,
    setTool,
    addLane,
    updateLane,
    deleteLane,
    addTrafficLight,
    updateTrafficLight,
    deleteTrafficLight,
    addCrosswalk,
    deleteCrosswalk,
    selectItem,
    startDrawing,
    addDrawingPoint,
    finishDrawing,
    setPhases,
    clearAll,
  } = useAnnotations();

  const [activeTab, setActiveTab] = useState<Tab>('annotate');
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  const [hoursSaved, setHoursSaved] = useState<HoursSavedResult | null>(null);
  const [originalPhases, setOriginalPhases] = useState<Phase[]>([]);
  const [optimizationMode, setOptimizationMode] = useState<OptimizationMode>('balanced');

  // Simulation hook
  const simulation = useComparisonSimulation(
    junction,
    originalPhases,
    optimizationResult?.optimizedPhases || []
  );

  const handleImageLoad = useCallback((image: string, width: number, height: number) => {
    setImage(image, width, height);
  }, [setImage]);

  const handleOptimize = useCallback((result: OptimizationResult) => {
    // Store original phases before optimization
    if (junction) {
      setOriginalPhases([...junction.phases]);
    }

    setOptimizationResult(result);

    // Calculate hours saved
    const hours = calculateHoursSaved(result);
    setHoursSaved(hours);

    // Auto-switch to results tab
    setActiveTab('results');
  }, [junction]);

  const handlePhasesChange = useCallback((phases: Phase[]) => {
    setPhases(phases);
  }, [setPhases]);

  const handleDeleteItem = useCallback((id: string, type: 'lane' | 'traffic-light' | 'crosswalk') => {
    switch (type) {
      case 'lane':
        deleteLane(id);
        break;
      case 'traffic-light':
        deleteTrafficLight(id);
        break;
      case 'crosswalk':
        deleteCrosswalk(id);
        break;
    }
    selectItem(null);
  }, [deleteLane, deleteTrafficLight, deleteCrosswalk, selectItem]);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'annotate',
      label: 'סימון',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
      ),
    },
    {
      id: 'simulate',
      label: 'סימולציה',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      id: 'results',
      label: 'תוצאות',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      id: 'letter',
      label: 'מכתב',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col bg-ink relative" dir="rtl">
      {/* Noise overlay for cinematic effect */}
      <div className="noise-overlay" />

      {/* Header */}
      <header className="glass-fabulous border-b border-paper/5 px-6 py-4 flex items-center justify-between relative z-10">
        {/* Subtle gradient glow behind header */}
        <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-purple/5 to-fuchsia/5 pointer-events-none" />

        <div className="flex items-center gap-4 relative">
          {/* Logo with animated glow */}
          <div className="logo-container relative group">
            <div className="w-14 h-14 animated-gradient rounded-2xl flex items-center justify-center shadow-glow group-hover:shadow-glow-lg transition-shadow duration-500">
              <svg className="w-8 h-8 text-white drop-shadow-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </div>
            {/* Floating ring effect */}
            <div className="absolute inset-0 rounded-2xl border border-accent/30 animate-pulse-soft" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-gradient-vibrant">מייעל רמזורים</h1>
            <p className="text-sm text-paper-muted">כלי לאופטימיזציית תזמון רמזורים</p>
          </div>
        </div>

        {/* Tab navigation - enhanced */}
        <nav className="flex gap-1 bg-ink-light/80 rounded-2xl p-2 backdrop-blur-sm border border-paper/5 relative">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center gap-2 px-5 py-3 rounded-xl transition-all duration-300 ease-smooth relative overflow-hidden group
                ${activeTab === tab.id
                  ? 'text-white shadow-glow'
                  : 'text-paper-muted hover:text-paper hover:bg-ink-medium/50'
                }
              `}
            >
              {/* Active tab background gradient */}
              {activeTab === tab.id && (
                <div className="absolute inset-0 animated-gradient rounded-xl opacity-90" />
              )}
              {/* Hover shimmer effect */}
              <div className="absolute inset-0 bg-gradient-shine bg-[length:200%_100%] opacity-0 group-hover:opacity-100 group-hover:animate-shimmer transition-opacity duration-300" />
              <span className="relative z-10">{tab.icon}</span>
              <span className="relative z-10 font-semibold">{tab.label}</span>
            </button>
          ))}
        </nav>
      </header>

      {/* Main content */}
      <main className="flex-1 flex overflow-hidden relative z-10">
        {!junction ? (
          // Image upload view
          <div className="flex-1 animate-fade-in">
            <ImageUpload onImageLoad={handleImageLoad} />
          </div>
        ) : (
          <>
            {/* Left sidebar - Parameters */}
            <aside className="w-80 glass border-l border-paper/5 flex flex-col">
              <ParameterPanel
                junction={junction}
                onOptimize={handleOptimize}
                onPhasesChange={handlePhasesChange}
                mode={optimizationMode}
                onModeChange={setOptimizationMode}
              />
            </aside>

            {/* Main canvas area */}
            <div className="flex-1 flex flex-col">
              {activeTab === 'annotate' && (
                <div className="animate-fade-in flex-1 flex flex-col">
                  <AnnotationTools
                    selectedTool={annotationState.selectedTool}
                    onToolSelect={setTool}
                    onClearAll={clearAll}
                  />
                  <div className="flex-1">
                    <AnnotationCanvas
                      junction={junction}
                      selectedTool={annotationState.selectedTool}
                      selectedIds={annotationState.selectedIds}
                      isDrawing={annotationState.isDrawing}
                      currentDrawingPoints={annotationState.currentDrawingPoints}
                      onAddLane={addLane}
                      onAddTrafficLight={addTrafficLight}
                      onAddCrosswalk={addCrosswalk}
                      onSelectItem={selectItem}
                      onStartDrawing={startDrawing}
                      onAddDrawingPoint={addDrawingPoint}
                      onFinishDrawing={finishDrawing}
                      onUpdateLane={updateLane}
                      onUpdateTrafficLight={updateTrafficLight}
                      onDeleteItem={handleDeleteItem}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'simulate' && optimizationResult && (
                <div className="animate-fade-in flex-1">
                  <ComparisonView
                    junction={junction}
                    originalPhases={originalPhases}
                    optimizedPhases={optimizationResult.optimizedPhases}
                    beforeState={simulation.beforeState}
                    afterState={simulation.afterState}
                    isRunning={simulation.isRunning}
                    onStart={simulation.start}
                    onPause={simulation.pause}
                    onReset={simulation.reset}
                    speed={simulation.speed}
                    onSpeedChange={simulation.setSpeed}
                  />
                </div>
              )}

              {activeTab === 'simulate' && !optimizationResult && (
                <div className="flex-1 flex items-center justify-center text-paper-muted animate-fade-in">
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-ink-light flex items-center justify-center">
                      <svg className="w-10 h-10 text-paper-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <p className="text-lg">הפעל אופטימיזציה לצפייה בסימולציה</p>
                  </div>
                </div>
              )}

              {activeTab === 'results' && (
                <div className="flex-1 overflow-hidden animate-fade-in">
                  <ResultsPanel
                    result={optimizationResult}
                    hoursSaved={hoursSaved}
                    originalPhases={originalPhases}
                  />
                </div>
              )}

              {activeTab === 'letter' && (
                <div className="flex-1 overflow-hidden animate-fade-in">
                  <LetterGenerator
                    junction={junction}
                    optimizationResult={optimizationResult}
                    hoursSaved={hoursSaved}
                    mode={optimizationMode}
                  />
                </div>
              )}
            </div>

            {/* Right sidebar - Summary (visible on results/letter tabs) */}
            {(activeTab === 'results' || activeTab === 'letter') && optimizationResult && (
              <aside className="w-72 glass-fabulous border-r border-paper/5 p-5 animate-slide-in-right relative overflow-hidden">
                {/* Decorative gradient orb */}
                <div className="absolute -top-20 -left-20 w-40 h-40 bg-gradient-radial from-accent/20 to-transparent rounded-full blur-3xl pointer-events-none" />

                <h3 className="font-display font-semibold mb-5 text-right text-paper relative">סיכום</h3>

                <div className="space-y-5 relative">
                  {/* Junction info */}
                  <div className="text-sm">
                    <div className="text-paper-muted mb-1">צומת:</div>
                    <div className="font-semibold text-gradient">{junction.name || 'לא צוין'}</div>
                  </div>

                  {/* Stats - Enhanced gradient cards */}
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="card-fabulous p-4 group stagger-item">
                      <div className="text-2xl font-bold bg-gradient-to-br from-accent to-purple bg-clip-text text-transparent group-hover:drop-shadow-glow transition-all duration-300">
                        {junction.lanes.length}
                      </div>
                      <div className="text-xs text-paper-muted mt-1">נתיבים</div>
                    </div>
                    <div className="card-fabulous p-4 group stagger-item">
                      <div className="text-2xl font-bold bg-gradient-to-br from-purple to-fuchsia bg-clip-text text-transparent group-hover:drop-shadow-glow transition-all duration-300">
                        {junction.trafficLights.length}
                      </div>
                      <div className="text-xs text-paper-muted mt-1">רמזורים</div>
                    </div>
                    <div className="card-fabulous p-4 group stagger-item">
                      <div className="text-2xl font-bold bg-gradient-to-br from-fuchsia to-accent bg-clip-text text-transparent group-hover:drop-shadow-glow transition-all duration-300">
                        {junction.crosswalks.length}
                      </div>
                      <div className="text-xs text-paper-muted mt-1">מעברי חצייה</div>
                    </div>
                    <div className="card-fabulous p-4 group stagger-item">
                      <div className="text-2xl font-bold bg-gradient-to-br from-emerald to-accent bg-clip-text text-transparent group-hover:drop-shadow-glow transition-all duration-300">
                        {junction.phases.length}
                      </div>
                      <div className="text-xs text-paper-muted mt-1">פאזות</div>
                    </div>
                  </div>

                  {/* Quick actions - Enhanced buttons */}
                  <div className="pt-5 border-t border-paper/10 space-y-3">
                    <button
                      onClick={() => setActiveTab('simulate')}
                      className="w-full btn-secondary text-sm group relative overflow-hidden"
                    >
                      <span className="relative z-10">צפה בסימולציה</span>
                      <div className="absolute inset-0 bg-gradient-to-r from-accent/10 to-purple/10 translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
                    </button>
                    <button
                      onClick={() => setActiveTab('letter')}
                      className="w-full btn-fabulous text-sm"
                    >
                      צור מכתב לעירייה
                    </button>
                  </div>
                </div>
              </aside>
            )}
          </>
        )}
      </main>

      {/* Footer - Enhanced */}
      <footer className="glass-fabulous border-t border-paper/5 px-6 py-4 relative z-10">
        <div className="flex items-center justify-center gap-3">
          <div className="flex items-center gap-2 text-paper-muted/60">
            <div className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
            <span className="text-xs font-medium">פעיל</span>
          </div>
          <span className="text-paper/10">|</span>
          <p className="text-sm text-paper-muted text-center">
            כלי זה נועד להדגמה בלבד. החישובים מבוססים על הנחות כלליות ואינם מהווים תחליף לניתוח מקצועי.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
