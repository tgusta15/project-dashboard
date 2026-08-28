import { describe, expect, it } from 'vitest';
import { parseActivitiesCsv, parseDependencyList } from '../csvParser';

const HEADER =
  'PLAN_ID;PLAN_NAME;ACTIVITY_ID;ACTIVITY_NAME;ACTIVITY_COMMENT;ACTIVITY_HIERARCHICAL_CODE;' +
  'ACTIVITY_PROGRESS_STATUS;ACTIVITY_PROGRAM;ACTIVITY_SOLUTION_ART;ACTIVITY_PLATFORM;' +
  'ACTIVITY_PRODUCT;ACTIVITY_LEVEL;ACTIVITY_START_DATE;ACTIVITY_FINISH_DATE;ACTIVITY_TASK_TYPE;' +
  'ACTIVITY_WBS_TYPE;ACTIVITY_DURATION;ACTIVITY_TAGS;ACTIVITY_PM_DA_IS_A_MILESTONE;' +
  'ACTIVITY_PM_DA_S_MSP_PREDECESSORS;ACTIVITY_PM_DA_S_MSP_SUCCESSORS;ACTIVITY_PM_DA_S_LINE_ID;' +
  'TASK_ID;LAST_UPDATED_DATE';

function row(fields: Record<string, string>): string {
  const values = HEADER.split(';').map((key) => fields[key] ?? '');
  return values.join(';');
}

describe('parseActivitiesCsv', () => {
  it('parses a valid CSV into Activity objects', () => {
    const csv = [
      HEADER,
      row({
        ACTIVITY_ID: 'TP_9001',
        ACTIVITY_NAME: 'TP_9001:DR3 (TP)',
        ACTIVITY_SOLUTION_ART: 'ART Side and Roof',
        ACTIVITY_LEVEL: '3',
        ACTIVITY_START_DATE: '2026-04-14 00:00:00.000',
        ACTIVITY_FINISH_DATE: '2026-04-14 00:00:00.000',
        ACTIVITY_PM_DA_IS_A_MILESTONE: 'TRUE',
        ACTIVITY_PM_DA_S_MSP_PREDECESSORS: '37FS',
        ACTIVITY_PM_DA_S_MSP_SUCCESSORS: '39FS,41FS',
      }),
    ].join('\n');

    const activities = parseActivitiesCsv(csv);
    expect(activities).toHaveLength(1);
    expect(activities[0].ACTIVITY_ID).toBe('TP_9001');
    expect(activities[0].ACTIVITY_SOLUTION_ART).toBe('ART Side and Roof');
    expect(activities[0].ACTIVITY_LEVEL).toBe(3);
    expect(activities[0].ACTIVITY_PM_DA_IS_A_MILESTONE).toBe(true);
  });

  it('skips rows without an ACTIVITY_ID', () => {
    const csv = [HEADER, row({ ACTIVITY_ID: '' })].join('\n');
    expect(parseActivitiesCsv(csv)).toHaveLength(0);
  });

  it('defaults an empty ART to "Okänd ART"', () => {
    const csv = [HEADER, row({ ACTIVITY_ID: 'TP_9002', ACTIVITY_SOLUTION_ART: '' })].join('\n');
    const activities = parseActivitiesCsv(csv);
    expect(activities[0].ACTIVITY_SOLUTION_ART).toBe('Okänd ART');
  });
});

describe('parseDependencyList', () => {
  it('parses a comma-separated list of dependency references', () => {
    expect(parseDependencyList('37FS,39FS,135FS')).toEqual([
      { lineId: '37', type: 'FS' },
      { lineId: '39', type: 'FS' },
      { lineId: '135', type: 'FS' },
    ]);
  });

  it('returns an empty array for empty input', () => {
    expect(parseDependencyList('')).toEqual([]);
  });

  it('handles entries without a type suffix', () => {
    expect(parseDependencyList('42')).toEqual([{ lineId: '42', type: 'FS' }]);
  });
});
