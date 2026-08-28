import { describe, expect, it } from 'vitest';
import type { Activity } from '../../types/activity';
import { buildDependencyGraph } from '../dependencyGraph';

function makeActivity(overrides: Partial<Activity>): Activity {
  return {
    PLAN_ID: '1',
    PLAN_NAME: 'Plan',
    ACTIVITY_ID: 'A',
    ACTIVITY_NAME: 'Activity',
    ACTIVITY_COMMENT: '',
    ACTIVITY_HIERARCHICAL_CODE: '',
    ACTIVITY_PROGRESS_STATUS: 'To do',
    ACTIVITY_PROGRAM: '',
    ACTIVITY_SOLUTION_ART: 'ART Test',
    ACTIVITY_PLATFORM: '',
    ACTIVITY_PRODUCT: '',
    ACTIVITY_LEVEL: 1,
    ACTIVITY_START_DATE: '',
    ACTIVITY_FINISH_DATE: '',
    ACTIVITY_TASK_TYPE: 'Task',
    ACTIVITY_WBS_TYPE: '',
    ACTIVITY_DURATION: '0d',
    ACTIVITY_TAGS: '',
    ACTIVITY_PM_DA_IS_A_MILESTONE: false,
    ACTIVITY_PM_DA_S_MSP_PREDECESSORS: '',
    ACTIVITY_PM_DA_S_MSP_SUCCESSORS: '',
    ACTIVITY_PM_DA_S_LINE_ID: '',
    TASK_ID: '',
    LAST_UPDATED_DATE: '',
    ...overrides,
  };
}

describe('buildDependencyGraph', () => {
  it('builds a chain 1 -> 2 -> 3 and identifies start/end points', () => {
    const activities = [
      makeActivity({ ACTIVITY_ID: 'T1', ACTIVITY_PM_DA_S_LINE_ID: '1', ACTIVITY_PM_DA_S_MSP_SUCCESSORS: '2FS' }),
      makeActivity({
        ACTIVITY_ID: 'T2',
        ACTIVITY_PM_DA_S_LINE_ID: '2',
        ACTIVITY_PM_DA_S_MSP_PREDECESSORS: '1FS',
        ACTIVITY_PM_DA_S_MSP_SUCCESSORS: '3FS',
      }),
      makeActivity({ ACTIVITY_ID: 'T3', ACTIVITY_PM_DA_S_LINE_ID: '3', ACTIVITY_PM_DA_S_MSP_PREDECESSORS: '2FS' }),
    ];

    const graph = buildDependencyGraph(activities);

    expect(graph.startPoints.map((n) => n.lineId)).toEqual(['1']);
    expect(graph.endPoints.map((n) => n.lineId)).toEqual(['3']);
    expect(graph.longestChain.map((n) => n.lineId)).toEqual(['1', '2', '3']);
    expect(graph.avgDependencies).toBeCloseTo((1 + 2 + 1) / 3);
  });

  it('handles activities with no dependencies at all', () => {
    const activities = [makeActivity({ ACTIVITY_ID: 'T1', ACTIVITY_PM_DA_S_LINE_ID: '1' })];
    const graph = buildDependencyGraph(activities);
    expect(graph.startPoints).toHaveLength(1);
    expect(graph.endPoints).toHaveLength(1);
    expect(graph.longestChain).toHaveLength(1);
  });

  it('does not infinite-loop on a dependency cycle', () => {
    const activities = [
      makeActivity({
        ACTIVITY_ID: 'T1',
        ACTIVITY_PM_DA_S_LINE_ID: '1',
        ACTIVITY_PM_DA_S_MSP_SUCCESSORS: '2FS',
        ACTIVITY_PM_DA_S_MSP_PREDECESSORS: '2FS',
      }),
      makeActivity({
        ACTIVITY_ID: 'T2',
        ACTIVITY_PM_DA_S_LINE_ID: '2',
        ACTIVITY_PM_DA_S_MSP_SUCCESSORS: '1FS',
        ACTIVITY_PM_DA_S_MSP_PREDECESSORS: '1FS',
      }),
    ];
    const graph = buildDependencyGraph(activities);
    expect(graph.longestChain.length).toBeGreaterThan(0);
  });
});
