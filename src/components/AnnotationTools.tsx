import React from 'react';
import { AnnotationTool } from '../types';
import { hebrewLabels } from '../data/telAvivData';

interface AnnotationToolsProps {
  selectedTool: AnnotationTool;
  onToolSelect: (tool: AnnotationTool) => void;
  onClearAll: () => void;
  onUndo?: () => void;
  canUndo?: boolean;
}

const tools: { tool: AnnotationTool; icon: React.ReactNode; shortcut: string }[] = [
  {
    tool: 'select',
    shortcut: 'V',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
      </svg>
    ),
  },
  {
    tool: 'pan',
    shortcut: 'H',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
      </svg>
    ),
  },
  {
    tool: 'lane',
    shortcut: 'L',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 12h16" />
      </svg>
    ),
  },
  {
    tool: 'traffic-light',
    shortcut: 'T',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="8" y="2" width="8" height="20" rx="2" strokeWidth={2} />
        <circle cx="12" cy="7" r="2" fill="currentColor" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <circle cx="12" cy="17" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    tool: 'crosswalk',
    shortcut: 'C',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v18" />
      </svg>
    ),
  },
  {
    tool: 'phase',
    shortcut: 'P',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

export function AnnotationTools({
  selectedTool,
  onToolSelect,
  onClearAll,
  onUndo,
  canUndo,
}: AnnotationToolsProps) {
  // Handle keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const key = e.key.toUpperCase();
      const tool = tools.find(t => t.shortcut === key);
      if (tool) {
        e.preventDefault();
        onToolSelect(tool.tool);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onToolSelect]);

  return (
    <div className="glass border-b border-paper/5 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 bg-ink-light rounded-xl p-1">
          {tools.map(({ tool, icon, shortcut }) => (
            <button
              key={tool}
              onClick={() => onToolSelect(tool)}
              className={`
                relative flex items-center gap-2 px-4 py-2.5 rounded-lg
                transition-all duration-300 ease-smooth
                ${selectedTool === tool
                  ? 'bg-accent text-paper shadow-lg shadow-accent/20'
                  : 'hover:bg-ink-medium text-paper-muted hover:text-paper'
                }
              `}
              title={`${hebrewLabels.tools[tool]} (${shortcut})`}
            >
              {icon}
              <span className="text-sm hidden sm:inline font-medium">
                {hebrewLabels.tools[tool]}
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 text-[9px] bg-ink-medium px-1.5 py-0.5 rounded text-paper-muted/70">
                {shortcut}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {onUndo && (
            <button
              onClick={onUndo}
              disabled={!canUndo}
              className={`
                px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 transition-all duration-300 ease-smooth
                ${canUndo
                  ? 'hover:bg-ink-light text-paper-muted hover:text-paper'
                  : 'text-paper-muted/30 cursor-not-allowed'
                }
              `}
              title="בטל (Ctrl+Z)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
              בטל
            </button>
          )}

          <button
            onClick={onClearAll}
            className="px-4 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-2 transition-all duration-300 ease-smooth"
            title="נקה הכל"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            נקה
          </button>
        </div>
      </div>

      {/* Tool-specific instructions */}
      <div className="mt-3 text-xs text-paper-muted/70 text-right bg-ink-light/50 rounded-lg px-3 py-2" dir="rtl">
        {selectedTool === 'select' && 'לחץ על אלמנט לבחירה, או גרור לבחירה מרובה'}
        {selectedTool === 'pan' && 'גרור לגלילת התמונה'}
        {selectedTool === 'lane' && 'לחץ להתחלת נתיב, המשך ללחוץ לנקודות נוספות, לחץ כפול לסיום'}
        {selectedTool === 'traffic-light' && 'לחץ להצבת רמזור'}
        {selectedTool === 'crosswalk' && 'לחץ וגרור ליצירת מעבר חצייה'}
        {selectedTool === 'phase' && 'בחר רמזורים לקיבוץ לפאזה'}
      </div>
    </div>
  );
}
