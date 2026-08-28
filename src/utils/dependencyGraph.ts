import type { Activity } from '../types/activity';
import { parseDependencyList } from './csvParser';

export interface DependencyNode {
  activity: Activity;
  lineId: string;
  predecessors: string[];
  successors: string[];
}

export interface DependencyGraph {
  nodes: Map<string, DependencyNode>;
  startPoints: DependencyNode[]; // no predecessors
  endPoints: DependencyNode[]; // no successors
  avgDependencies: number;
  topPredecessors: DependencyNode[];
  topSuccessors: DependencyNode[];
  longestChain: DependencyNode[];
}

export function buildDependencyGraph(activities: Activity[]): DependencyGraph {
  const nodes = new Map<string, DependencyNode>();

  activities.forEach((activity) => {
    const lineId = activity.ACTIVITY_PM_DA_S_LINE_ID || activity.ACTIVITY_ID;
    nodes.set(lineId, {
      activity,
      lineId,
      predecessors: parseDependencyList(activity.ACTIVITY_PM_DA_S_MSP_PREDECESSORS).map(
        (d) => d.lineId,
      ),
      successors: parseDependencyList(activity.ACTIVITY_PM_DA_S_MSP_SUCCESSORS).map(
        (d) => d.lineId,
      ),
    });
  });

  const nodeList = Array.from(nodes.values());
  const startPoints = nodeList.filter((n) => n.predecessors.length === 0);
  const endPoints = nodeList.filter((n) => n.successors.length === 0);
  const totalDeps = nodeList.reduce(
    (sum, n) => sum + n.predecessors.length + n.successors.length,
    0,
  );
  const avgDependencies = nodeList.length ? totalDeps / nodeList.length : 0;

  const topPredecessors = [...nodeList]
    .sort((a, b) => b.predecessors.length - a.predecessors.length)
    .slice(0, 5);
  const topSuccessors = [...nodeList]
    .sort((a, b) => b.successors.length - a.successors.length)
    .slice(0, 5);

  const longestChain = findLongestChain(nodes, startPoints);

  return { nodes, startPoints, endPoints, avgDependencies, topPredecessors, topSuccessors, longestChain };
}

/** Finds the longest predecessor->successor chain (critical path) using DFS with memoization. */
function findLongestChain(
  nodes: Map<string, DependencyNode>,
  startPoints: DependencyNode[],
): DependencyNode[] {
  const memo = new Map<string, DependencyNode[]>();
  const visiting = new Set<string>();

  function longestFrom(lineId: string): DependencyNode[] {
    if (memo.has(lineId)) return memo.get(lineId)!;
    const node = nodes.get(lineId);
    if (!node) return [];
    if (visiting.has(lineId)) {
      // Guard against cycles: don't cache this partial result, since it depends
      // on which ancestor triggered the cycle and isn't a valid final answer.
      return [node];
    }
    visiting.add(lineId);

    let best: DependencyNode[] = [];
    for (const succLineId of node.successors) {
      const chain = longestFrom(succLineId);
      if (chain.length > best.length) best = chain;
    }
    visiting.delete(lineId);

    const result = [node, ...best];
    memo.set(lineId, result);
    return result;
  }

  let longest: DependencyNode[] = [];
  const roots = startPoints.length > 0 ? startPoints : Array.from(nodes.values());
  for (const start of roots) {
    const chain = longestFrom(start.lineId);
    if (chain.length > longest.length) longest = chain;
  }
  return longest;
}
