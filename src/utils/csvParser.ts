import Papa from 'papaparse';
import type { Activity, DependencyRef } from '../types/activity';

/**
 * Parses a raw CSV string (semicolon or comma delimited) into a list of Activity objects.
 * Unknown/missing fields default to safe empty values so the app never crashes on partial data.
 */
export function parseActivitiesCsv(csvText: string): Activity[] {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
    delimiter: '', // auto-detect (handles both ; and ,)
  });

  return result.data
    .filter((row) => row.ACTIVITY_ID)
    .map((row) => normalizeActivity(row));
}

function normalizeActivity(row: Record<string, string>): Activity {
  return {
    PLAN_ID: row.PLAN_ID ?? '',
    PLAN_NAME: row.PLAN_NAME ?? '',
    ACTIVITY_ID: row.ACTIVITY_ID ?? '',
    ACTIVITY_NAME: row.ACTIVITY_NAME ?? '',
    ACTIVITY_COMMENT: row.ACTIVITY_COMMENT ?? '',
    ACTIVITY_HIERARCHICAL_CODE: row.ACTIVITY_HIERARCHICAL_CODE ?? '',
    ACTIVITY_PROGRESS_STATUS: row.ACTIVITY_PROGRESS_STATUS ?? '',
    ACTIVITY_PROGRAM: row.ACTIVITY_PROGRAM ?? '',
    ACTIVITY_SOLUTION_ART: row.ACTIVITY_SOLUTION_ART?.trim() || 'Okänd ART',
    ACTIVITY_PLATFORM: row.ACTIVITY_PLATFORM ?? '',
    ACTIVITY_PRODUCT: row.ACTIVITY_PRODUCT ?? '',
    ACTIVITY_LEVEL: Number(row.ACTIVITY_LEVEL) || 0,
    ACTIVITY_START_DATE: row.ACTIVITY_START_DATE ?? '',
    ACTIVITY_FINISH_DATE: row.ACTIVITY_FINISH_DATE ?? '',
    ACTIVITY_TASK_TYPE: row.ACTIVITY_TASK_TYPE ?? '',
    ACTIVITY_WBS_TYPE: row.ACTIVITY_WBS_TYPE ?? '',
    ACTIVITY_DURATION: row.ACTIVITY_DURATION ?? '',
    ACTIVITY_TAGS: row.ACTIVITY_TAGS ?? '',
    ACTIVITY_PM_DA_IS_A_MILESTONE: /^true$/i.test(row.ACTIVITY_PM_DA_IS_A_MILESTONE ?? ''),
    ACTIVITY_PM_DA_S_MSP_PREDECESSORS: row.ACTIVITY_PM_DA_S_MSP_PREDECESSORS ?? '',
    ACTIVITY_PM_DA_S_MSP_SUCCESSORS: row.ACTIVITY_PM_DA_S_MSP_SUCCESSORS ?? '',
    ACTIVITY_PM_DA_S_LINE_ID: row.ACTIVITY_PM_DA_S_LINE_ID ?? '',
    TASK_ID: row.TASK_ID ?? '',
    LAST_UPDATED_DATE: row.LAST_UPDATED_DATE ?? '',
  };
}

/**
 * Parses a dependency string like "37FS,39FS,135FS" into structured references.
 */
export function parseDependencyList(value: string): DependencyRef[] {
  if (!value) return [];
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const match = entry.match(/^(\d+)([A-Za-z]*)$/);
      if (match) {
        return { lineId: match[1], type: match[2] || 'FS' };
      }
      return { lineId: entry, type: 'FS' };
    });
}
