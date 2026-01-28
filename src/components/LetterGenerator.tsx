import { useState, useRef } from 'react';
import { Junction, OptimizationResult, HoursSavedResult } from '../types';
import {
  generateHebrewLetter,
  prepareLetterData,
  downloadLetter,
} from '../lib/letterTemplate';

interface LetterGeneratorProps {
  junction: Junction | null;
  optimizationResult: OptimizationResult | null;
  hoursSaved: HoursSavedResult | null;
  mode: string;
}

export function LetterGenerator({
  junction,
  optimizationResult,
  hoursSaved,
  mode,
}: LetterGeneratorProps) {
  const [senderInfo, setSenderInfo] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
  });
  const [junctionNameHebrew, setJunctionNameHebrew] = useState('');
  const [generatedLetter, setGeneratedLetter] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const letterRef = useRef<HTMLDivElement>(null);

  const canGenerate = junction && optimizationResult && hoursSaved && junctionNameHebrew;

  const handleGenerate = async () => {
    if (!canGenerate) return;

    setIsGenerating(true);

    try {
      // Capture junction image (simplified - in production would capture the canvas)
      const annotatedImageBase64 = junction.image;

      const originalCycleTime = optimizationResult.originalPhases.reduce(
        (s, p) => s + p.duration,
        0
      );
      const optimizedCycleTime = optimizationResult.optimizedPhases.reduce(
        (s, p) => s + p.duration,
        0
      );

      const letterData = prepareLetterData(
        junction.name || junctionNameHebrew,
        junctionNameHebrew,
        originalCycleTime,
        optimizedCycleTime,
        optimizationResult.efficiencyGain,
        mode,
        optimizationResult.suggestions,
        hoursSaved,
        annotatedImageBase64,
        senderInfo.name ? senderInfo : undefined
      );

      const letter = generateHebrewLetter(letterData);
      setGeneratedLetter(letter);
    } catch (error) {
      console.error('Error generating letter:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (generatedLetter) {
      const filename = `letter-${junctionNameHebrew.replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.txt`;
      downloadLetter(generatedLetter, filename);
    }
  };

  const handleCopy = async () => {
    if (generatedLetter) {
      await navigator.clipboard.writeText(generatedLetter);
      // Could add a toast notification here
    }
  };

  if (!junction || !optimizationResult) {
    return (
      <div className="p-6 text-center text-gray-500">
        <svg
          className="w-16 h-16 mx-auto mb-4 text-gray-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p>הפעל אופטימיזציה ליצירת מכתב לעירייה</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {!generatedLetter ? (
        // Input form
        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="font-semibold mb-4 text-right text-lg">יצירת מכתב לעירייה</h3>

          <div className="space-y-4">
            {/* Junction name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 text-right mb-1">
                שם הצומת (בעברית) *
              </label>
              <input
                type="text"
                value={junctionNameHebrew}
                onChange={(e) => setJunctionNameHebrew(e.target.value)}
                placeholder="לדוגמה: אבן גבירול / ז'בוטינסקי"
                className="w-full border rounded-lg px-3 py-2 text-right"
                dir="rtl"
              />
            </div>

            {/* Sender info */}
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3 text-right">
                פרטי השולח (אופציונלי)
              </h4>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-500 text-right mb-1">שם</label>
                  <input
                    type="text"
                    value={senderInfo.name}
                    onChange={(e) => setSenderInfo({ ...senderInfo, name: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-right text-sm"
                    dir="rtl"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500 text-right mb-1">כתובת</label>
                  <input
                    type="text"
                    value={senderInfo.address}
                    onChange={(e) => setSenderInfo({ ...senderInfo, address: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-right text-sm"
                    dir="rtl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 text-right mb-1">טלפון</label>
                    <input
                      type="tel"
                      value={senderInfo.phone}
                      onChange={(e) => setSenderInfo({ ...senderInfo, phone: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 text-right text-sm"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 text-right mb-1">דוא"ל</label>
                    <input
                      type="email"
                      value={senderInfo.email}
                      onChange={(e) => setSenderInfo({ ...senderInfo, email: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 text-left text-sm"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Summary preview */}
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2 text-right">
                תקציר המכתב יכלול:
              </h4>
              <ul className="text-sm text-gray-600 space-y-1 text-right list-disc list-inside">
                <li>ניתוח המצב הקיים בצומת</li>
                <li>הצעות לשיפור תזמון הרמזורים</li>
                <li>{optimizationResult.suggestions.length} המלצות לשינויים פיזיים</li>
                <li>חיסכון צפוי של {hoursSaved?.totalHoursPerYear.toLocaleString()} שעות בשנה</li>
                <li>תרשים הצומת המוצע</li>
              </ul>
            </div>
          </div>

          {/* Generate button */}
          <div className="mt-6">
            <button
              onClick={handleGenerate}
              disabled={!canGenerate || isGenerating}
              className={`
                w-full py-3 rounded-lg font-semibold transition-colors
                ${!canGenerate || isGenerating
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
                }
              `}
            >
              {isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  מייצר מכתב...
                </span>
              ) : (
                'צור מכתב'
              )}
            </button>
          </div>
        </div>
      ) : (
        // Generated letter view
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50 flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                העתק
              </button>
              <button
                onClick={handleDownload}
                className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                הורד
              </button>
            </div>
            <button
              onClick={() => setGeneratedLetter(null)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← חזור לעריכה
            </button>
          </div>

          <div
            ref={letterRef}
            className="flex-1 overflow-y-auto p-6 bg-white"
            dir="rtl"
          >
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-900">
              {generatedLetter}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
