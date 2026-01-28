import React from 'react';
import { OptimizationResult, Phase, HoursSavedResult } from '../types';
import { hebrewLabels } from '../data/telAvivData';
import { formatHoursSaved } from '../lib/hoursCalculator';

interface ResultsPanelProps {
  result: OptimizationResult | null;
  hoursSaved: HoursSavedResult | null;
  originalPhases: Phase[];
}

export function ResultsPanel({ result, hoursSaved, originalPhases }: ResultsPanelProps) {
  if (!result) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-paper-muted">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-ink-light flex items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-purple/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <svg
              className="w-12 h-12 text-paper-muted/50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <p className="text-lg">הפעל אופטימיזציה לצפייה בתוצאות</p>
        </div>
      </div>
    );
  }

  const originalCycleTime = originalPhases.reduce((s, p) => s + p.duration, 0);
  const optimizedCycleTime = result.optimizedPhases.reduce((s, p) => s + p.duration, 0);
  const timeSaved = originalCycleTime - optimizedCycleTime;

  return (
    <div className="h-full overflow-y-auto p-6">
      {/* Hero Summary Cards */}
      <div className="grid grid-cols-2 gap-5 mb-6">
        {/* Efficiency Card */}
        <div className="stagger-item group relative overflow-hidden rounded-2xl p-6 text-center">
          {/* Animated gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 via-emerald/10 to-teal-500/20" />
          <div className="absolute inset-0 bg-gradient-shine bg-[length:200%_100%] opacity-0 group-hover:opacity-30 group-hover:animate-shimmer" />
          {/* Glow effect */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ boxShadow: 'inset 0 0 40px rgba(16, 185, 129, 0.2)' }} />

          <div className="relative z-10">
            <div className="text-5xl font-display font-bold bg-gradient-to-br from-emerald-light to-emerald bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
              {result.efficiencyGain.toFixed(1)}%
            </div>
            <div className="text-sm text-emerald-light/80 mt-2 font-medium">שיפור ביעילות</div>
          </div>

          {/* Decorative corner accent */}
          <div className="absolute top-0 left-0 w-20 h-20 bg-gradient-to-br from-emerald/30 to-transparent rounded-br-full" />
        </div>

        {/* Time Saved Card */}
        <div className="stagger-item group relative overflow-hidden rounded-2xl p-6 text-center" style={{ animationDelay: '0.1s' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-purple/10 to-accent/20" />
          <div className="absolute inset-0 bg-gradient-shine bg-[length:200%_100%] opacity-0 group-hover:opacity-30 group-hover:animate-shimmer" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ boxShadow: 'inset 0 0 40px rgba(99, 102, 241, 0.2)' }} />

          <div className="relative z-10">
            <div className="text-5xl font-display font-bold bg-gradient-to-br from-accent-bright to-accent bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
              {Math.abs(timeSaved)}s
            </div>
            <div className="text-sm text-accent-bright/80 mt-2 font-medium">
              {timeSaved >= 0 ? 'נחסך במחזור' : 'נוסף למחזור'}
            </div>
          </div>

          <div className="absolute top-0 left-0 w-20 h-20 bg-gradient-to-br from-accent/30 to-transparent rounded-br-full" />
        </div>
      </div>

      {/* Hours Saved - Hero Section */}
      {hoursSaved && (
        <div className="stagger-item mb-6 relative overflow-hidden rounded-2xl" style={{ animationDelay: '0.2s' }}>
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple/20 via-fuchsia/10 to-purple/20" />
          <div className="absolute inset-0 animated-gradient-subtle" />

          <div className="relative z-10 p-6">
            <h4 className="font-display font-semibold text-lg mb-5 text-right flex items-center justify-end gap-3">
              <span className="text-paper">חיסכון צפוי בזמן</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple to-fuchsia flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </h4>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="card-fabulous p-4 text-center">
                <div className="text-2xl font-bold text-purple-light mb-1">
                  {formatHoursSaved(hoursSaved.vehicleHoursPerWeek)}
                </div>
                <div className="text-xs text-paper-muted">כלי רכב (שבועי)</div>
              </div>
              <div className="card-fabulous p-4 text-center">
                <div className="text-2xl font-bold text-fuchsia-light mb-1">
                  {formatHoursSaved(hoursSaved.pedestrianHoursPerWeek)}
                </div>
                <div className="text-xs text-paper-muted">הולכי רגל (שבועי)</div>
              </div>
            </div>

            {/* Total stats */}
            <div className="mt-4 pt-4 border-t border-paper/10 grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold bg-gradient-to-r from-purple-light to-fuchsia-light bg-clip-text text-transparent">
                  {formatHoursSaved(hoursSaved.totalHoursPerWeek)}
                </div>
                <div className="text-xs text-paper-muted mt-0.5">סה"כ שבועי</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold bg-gradient-to-r from-fuchsia-light to-purple-light bg-clip-text text-transparent">
                  ~{hoursSaved.totalHoursPerYear.toLocaleString()} שעות
                </div>
                <div className="text-xs text-paper-muted mt-0.5">סה"כ שנתי</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Phase Comparison */}
      <div className="mb-6">
        <h4 className="font-display font-semibold mb-4 text-right text-paper flex items-center justify-end gap-2">
          <span>השוואת פאזות</span>
          <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </h4>

        <div className="space-y-3">
          {result.optimizedPhases.map((optimizedPhase, index) => {
            const originalPhase = originalPhases[index];
            if (!originalPhase) return null;

            const change = optimizedPhase.duration - originalPhase.duration;
            const changePercent = originalPhase.duration > 0
              ? ((change / originalPhase.duration) * 100).toFixed(0)
              : 0;

            return (
              <div
                key={optimizedPhase.id}
                className="stagger-item card-fabulous p-4 group"
                style={{ animationDelay: `${0.3 + index * 0.05}s` }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`
                    text-sm font-semibold px-3 py-1 rounded-lg flex items-center gap-1
                    ${change > 0
                      ? 'bg-red-500/20 text-red-400'
                      : change < 0
                        ? 'bg-emerald/20 text-emerald-light'
                        : 'bg-paper/10 text-paper-muted'
                    }
                  `}>
                    {change > 0 ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                      </svg>
                    ) : change < 0 ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    ) : null}
                    {change > 0 ? '+' : ''}{change}s ({changePercent}%)
                  </div>
                  <span className="font-semibold text-paper">{optimizedPhase.name}</span>
                </div>

                <div className="flex items-center gap-3 text-sm text-paper-muted">
                  <span className="flex-1 text-center py-2 rounded-lg bg-ink-medium/50">
                    <span className="text-accent font-semibold">{optimizedPhase.duration}s</span>
                    <span className="text-xs mr-1">חדש</span>
                  </span>
                  <svg className="w-5 h-5 text-paper-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                  </svg>
                  <span className="flex-1 text-center py-2 rounded-lg bg-ink-medium/50">
                    <span className="text-paper-muted font-semibold">{originalPhase.duration}s</span>
                    <span className="text-xs mr-1">מקורי</span>
                  </span>
                </div>

                {/* Visual progress bar */}
                <div className="mt-3 h-3 bg-ink-medium rounded-full overflow-hidden relative">
                  {/* Original duration (background) */}
                  <div
                    className="absolute inset-y-0 left-0 bg-paper/10 rounded-full"
                    style={{
                      width: `${(originalPhase.duration / Math.max(originalPhase.duration, optimizedPhase.duration, 60)) * 100}%`
                    }}
                  />
                  {/* Optimized duration (foreground) */}
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 group-hover:shadow-glow-sm ${
                      change > 0
                        ? 'bg-gradient-to-r from-red-500 to-red-400'
                        : change < 0
                          ? 'bg-gradient-to-r from-emerald to-emerald-light'
                          : 'bg-gradient-to-r from-accent to-purple'
                    }`}
                    style={{
                      width: `${(optimizedPhase.duration / Math.max(originalPhase.duration, optimizedPhase.duration, 60)) * 100}%`
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Physical Suggestions */}
      {result.suggestions.length > 0 && (
        <div className="mb-6">
          <h4 className="font-display font-semibold mb-4 text-right text-paper flex items-center justify-end gap-2">
            <span>המלצות לשינויים פיזיים</span>
            <svg className="w-5 h-5 text-amber" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </h4>

          <div className="space-y-3">
            {result.suggestions.map((suggestion, index) => {
              const priorityConfig = {
                high: {
                  gradient: 'from-red-500/20 to-red-600/10',
                  border: 'border-l-red-500',
                  badge: 'bg-red-500/20 text-red-400',
                  icon: 'text-red-400',
                  label: 'גבוהה'
                },
                medium: {
                  gradient: 'from-amber/20 to-amber-light/10',
                  border: 'border-l-amber',
                  badge: 'bg-amber/20 text-amber-light',
                  icon: 'text-amber',
                  label: 'בינונית'
                },
                low: {
                  gradient: 'from-accent/20 to-purple/10',
                  border: 'border-l-accent',
                  badge: 'bg-accent/20 text-accent-bright',
                  icon: 'text-accent',
                  label: 'נמוכה'
                }
              };

              const config = priorityConfig[suggestion.priority];

              return (
                <div
                  key={suggestion.id}
                  className={`stagger-item relative overflow-hidden rounded-xl border-l-4 ${config.border}`}
                  style={{ animationDelay: `${0.4 + index * 0.05}s` }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${config.gradient}`} />

                  <div className="relative z-10 p-4">
                    <div className="flex items-start gap-3">
                      <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold ${config.badge}`}>
                        {config.label}
                      </span>
                      <div className="flex-1 text-right">
                        <div className="font-semibold text-paper text-sm">
                          {hebrewLabels.suggestions[suggestion.type]}
                        </div>
                        <div className="text-xs text-paper-muted mt-1.5 leading-relaxed">
                          {suggestion.descriptionHebrew}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Assumptions - Collapsible */}
      {hoursSaved && (
        <div className="mb-6">
          <details className="group">
            <summary className="cursor-pointer text-paper-muted hover:text-paper transition-colors duration-200 flex items-center justify-end gap-2">
              <svg className="w-4 h-4 transition-transform duration-200 group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
              <span className="text-sm">הנחות החישוב</span>
            </summary>
            <div className="mt-3 p-4 rounded-xl bg-ink-light/50 border border-paper/5 text-xs text-paper-muted text-right space-y-2">
              <p className="flex justify-between">
                <span className="text-paper-dark">{hoursSaved.assumptions.mainRoadVehiclesPerHourPeak} כלי רכב/שעה</span>
                <span>תנועה בדרך ראשית:</span>
              </p>
              <p className="flex justify-between">
                <span className="text-paper-dark">{hoursSaved.assumptions.secondaryRoadVehiclesPerHourPeak} כלי רכב/שעה</span>
                <span>תנועה בדרך משנית:</span>
              </p>
              <p className="flex justify-between">
                <span className="text-paper-dark">{hoursSaved.assumptions.pedestriansPerHourPeak} בשעת שיא</span>
                <span>הולכי רגל:</span>
              </p>
              <p className="flex justify-between">
                <span className="text-paper-dark">{hoursSaved.assumptions.operatingHoursPerDay} שעות/יום</span>
                <span>שעות פעילות:</span>
              </p>
              <p className="flex justify-between">
                <span className="text-paper-dark">{hoursSaved.assumptions.operatingDaysPerWeek} ימים/שבוע</span>
                <span>ימי פעילות:</span>
              </p>
              <p className="pt-3 text-paper-muted/70 border-t border-paper/5">
                מקורות: Highway Capacity Manual, נתוני תנועה כלליים
              </p>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
