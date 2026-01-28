import { LetterData, PhysicalSuggestion, HoursSavedResult } from '../types';
import { generateHoursSavedSummary } from './hoursCalculator';

/**
 * Generate formal Hebrew letter to Tel Aviv Municipality
 */

export function generateHebrewLetter(data: LetterData): string {
  const today = new Date();
  const dateString = today.toLocaleDateString('he-IL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const suggestionsList = data.suggestions
    .map((s, i) => `   ${i + 1}. ${s.descriptionHebrew} (עדיפות: ${priorityToHebrew(s.priority)})`)
    .join('\n');

  const hoursSummary = generateHoursSavedSummary(data.hoursSaved);

  const letter = `
לכבוד
עיריית תל אביב-יפו
אגף התנועה והתחבורה
רחוב אבן גבירול 69
תל אביב-יפו

תאריך: ${dateString}

הנדון: בקשה לשיפור תזמון רמזורים בצומת ${data.junctionNameHebrew}

לכבוד הממונים,

הריני פונה אליכם בבקשה לבחון את תזמון הרמזורים בצומת ${data.junctionNameHebrew}, וזאת לאחר ניתוח מעמיק של דפוסי התנועה במקום.

1. ניתוח המצב הקיים:
${data.currentStateAnalysis}

2. הצעות לשיפור:
${data.optimizationDetails}

3. שינויים פיזיים מומלצים:
${suggestionsList || '   לא זוהו שינויים פיזיים נדרשים'}

4. חיסכון צפוי:
${hoursSummary.hebrew}

אני מבקש כי צוות התנועה של העירייה יבחן את ההצעות המפורטות לעיל ויפעל ליישומן ככל שיימצא לנכון.

מצורף נספח: תרשים הצומת עם סימון ההצעות.

בברכה,
${data.senderName || '[שם הפונה]'}
${data.senderAddress || '[כתובת]'}
${data.senderPhone ? `טל: ${data.senderPhone}` : ''}
${data.senderEmail ? `דוא"ל: ${data.senderEmail}` : ''}

---
מסמך זה נוצר באמצעות כלי לאופטימיזציית רמזורים
מקורות: Highway Capacity Manual, נתוני תנועה כלליים של עיריית תל אביב
`.trim();

  return letter;
}

function priorityToHebrew(priority: 'high' | 'medium' | 'low'): string {
  switch (priority) {
    case 'high':
      return 'גבוהה';
    case 'medium':
      return 'בינונית';
    case 'low':
      return 'נמוכה';
  }
}

/**
 * Generate analysis text for current state
 */
export function generateCurrentStateAnalysis(
  cycleTime: number,
  phaseCount: number,
  hasLongWaits: boolean,
  hasPedestrianIssues: boolean
): string {
  const issues: string[] = [];

  if (cycleTime > 120) {
    issues.push(`זמן המחזור הנוכחי (${cycleTime} שניות) ארוך מהמקובל, מה שגורם לזמני המתנה ממושכים`);
  }

  if (phaseCount > 4) {
    issues.push(`מספר הפאזות הגבוה (${phaseCount}) מוביל למחזור תנועה מורכב ולא יעיל`);
  }

  if (hasLongWaits) {
    issues.push('נצפו זמני המתנה ארוכים במיוחד בפניות שמאלה');
  }

  if (hasPedestrianIssues) {
    issues.push('זמן החצייה להולכי רגל אינו מספיק בהתחשב ברוחב הכביש');
  }

  if (issues.length === 0) {
    return 'הצומת פועל באופן סביר, אך ניתן לשפר את היעילות באמצעות כיוונון עדין של התזמונים.';
  }

  return issues.map(issue => `   • ${issue}`).join('\n');
}

/**
 * Generate optimization details text
 */
export function generateOptimizationDetails(
  originalCycleTime: number,
  optimizedCycleTime: number,
  efficiencyGain: number,
  mode: string
): string {
  const modeHebrew = modeToHebrew(mode);

  return `
   מצב אופטימיזציה: ${modeHebrew}

   • קיצור זמן המחזור מ-${originalCycleTime} ל-${optimizedCycleTime} שניות
   • שיפור יעילות צפוי: ${efficiencyGain.toFixed(1)}%
   • התאמת משכי הפאזות לפי נפח התנועה בכל כיוון
   • הבטחת זמן מינימלי בטוח לחציית הולכי רגל
`.trim();
}

function modeToHebrew(mode: string): string {
  switch (mode) {
    case 'balanced':
      return 'מאוזן - איזון בין כלי רכב להולכי רגל';
    case 'rush-hour':
      return 'שעת שיא - עדיפות לתפוקת כלי רכב';
    case 'pedestrian-friendly':
      return 'ידידותי להולכי רגל - מחזורים קצרים וחצייה תכופה';
    default:
      return mode;
  }
}

/**
 * Export letter as downloadable text file
 */
export function downloadLetter(letter: string, filename: string = 'letter-to-municipality.txt'): void {
  const blob = new Blob([letter], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generate letter data from junction and optimization results
 */
export function prepareLetterData(
  junctionName: string,
  junctionNameHebrew: string,
  originalCycleTime: number,
  optimizedCycleTime: number,
  efficiencyGain: number,
  mode: string,
  suggestions: PhysicalSuggestion[],
  hoursSaved: HoursSavedResult,
  annotatedImageBase64: string,
  senderInfo?: {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
  }
): LetterData {
  const phaseCount = 4; // Typical
  const hasLongWaits = suggestions.some(s => s.type === 'add-turn-lane');
  const hasPedestrianIssues = suggestions.some(s => s.type === 'pedestrian-island');

  return {
    junctionName,
    junctionNameHebrew,
    currentStateAnalysis: generateCurrentStateAnalysis(
      originalCycleTime,
      phaseCount,
      hasLongWaits,
      hasPedestrianIssues
    ),
    optimizationDetails: generateOptimizationDetails(
      originalCycleTime,
      optimizedCycleTime,
      efficiencyGain,
      mode
    ),
    hoursSaved,
    suggestions,
    annotatedImageBase64,
    senderName: senderInfo?.name,
    senderAddress: senderInfo?.address,
    senderPhone: senderInfo?.phone,
    senderEmail: senderInfo?.email,
  };
}
