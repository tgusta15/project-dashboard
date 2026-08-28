export interface Activity {
  PLAN_ID: string;
  PLAN_NAME: string;
  ACTIVITY_ID: string;
  ACTIVITY_NAME: string;
  ACTIVITY_COMMENT: string;
  ACTIVITY_HIERARCHICAL_CODE: string;
  ACTIVITY_PROGRESS_STATUS: string;
  ACTIVITY_PROGRAM: string;
  ACTIVITY_SOLUTION_ART: string;
  ACTIVITY_PLATFORM: string;
  ACTIVITY_PRODUCT: string;
  ACTIVITY_LEVEL: number;
  ACTIVITY_START_DATE: string;
  ACTIVITY_FINISH_DATE: string;
  ACTIVITY_TASK_TYPE: string;
  ACTIVITY_WBS_TYPE: string;
  ACTIVITY_DURATION: string;
  ACTIVITY_TAGS: string;
  ACTIVITY_PM_DA_IS_A_MILESTONE: boolean;
  ACTIVITY_PM_DA_S_MSP_PREDECESSORS: string;
  ACTIVITY_PM_DA_S_MSP_SUCCESSORS: string;
  ACTIVITY_PM_DA_S_LINE_ID: string;
  TASK_ID: string;
  LAST_UPDATED_DATE: string;
}

/** A predecessor/successor reference parsed from e.g. "37FS" -> { lineId: "37", type: "FS" } */
export interface DependencyRef {
  lineId: string;
  type: string;
}
