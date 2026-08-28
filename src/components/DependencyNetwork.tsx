import { useMemo, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  type Edge,
  type Node,
  MiniMap,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useDashboardStore } from '../store/dashboardStore';
import { buildDependencyGraph, type DependencyNode } from '../utils/dependencyGraph';

const CRITICAL_COLOR = '#dc2626';
const NORMAL_COLOR = '#2563eb';

function layoutNodes(nodeList: DependencyNode[], criticalLineIds: Set<string>): Node[] {
  const columns = Math.max(1, Math.ceil(Math.sqrt(nodeList.length)));
  return nodeList.map((n, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const isCritical = criticalLineIds.has(n.lineId);
    return {
      id: n.lineId,
      position: { x: col * 220, y: row * 110 },
      data: { label: n.activity.ACTIVITY_NAME },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        border: `2px solid ${isCritical ? CRITICAL_COLOR : NORMAL_COLOR}`,
        borderRadius: 6,
        padding: 6,
        fontSize: 11,
        background: isCritical ? '#fef2f2' : '#eff6ff',
        width: 190,
      },
    };
  });
}

function buildEdges(nodeList: DependencyNode[], criticalLineIds: Set<string>): Edge[] {
  const edges: Edge[] = [];
  const nodeIds = new Set(nodeList.map((n) => n.lineId));
  nodeList.forEach((n) => {
    n.successors.forEach((succId) => {
      if (!nodeIds.has(succId)) return;
      const isCritical = criticalLineIds.has(n.lineId) && criticalLineIds.has(succId);
      edges.push({
        id: `${n.lineId}->${succId}`,
        source: n.lineId,
        target: succId,
        animated: isCritical,
        style: { stroke: isCritical ? CRITICAL_COLOR : '#94a3b8' },
      });
    });
  });
  return edges;
}

export function DependencyNetwork() {
  const activities = useDashboardStore((state) => state.activities);
  const [artFilter, setArtFilter] = useState<string>('');
  const [minDependencies, setMinDependencies] = useState<number>(0);

  const arts = useMemo(
    () => Array.from(new Set(activities.map((a) => a.ACTIVITY_SOLUTION_ART))).sort(),
    [activities],
  );

  const graph = useMemo(() => buildDependencyGraph(activities), [activities]);

  const filteredNodes = useMemo(() => {
    let list = Array.from(graph.nodes.values());
    if (artFilter) {
      list = list.filter((n) => n.activity.ACTIVITY_SOLUTION_ART === artFilter);
    }
    if (minDependencies > 0) {
      list = list.filter(
        (n) => n.predecessors.length + n.successors.length >= minDependencies,
      );
    }
    return list;
  }, [graph, artFilter, minDependencies]);

  const criticalLineIds = useMemo(
    () => new Set(graph.longestChain.map((n) => n.lineId)),
    [graph.longestChain],
  );

  const nodes = useMemo(
    () => layoutNodes(filteredNodes, criticalLineIds),
    [filteredNodes, criticalLineIds],
  );
  const edges = useMemo(
    () => buildEdges(filteredNodes, criticalLineIds),
    [filteredNodes, criticalLineIds],
  );

  return (
    <section className="card" aria-labelledby="network-heading">
      <h2 id="network-heading">🔗 Predecessor/Successor Network</h2>

      <div className="network-controls">
        <label className="field">
          <span>Filtrera på ART</span>
          <select value={artFilter} onChange={(e) => setArtFilter(e.target.value)}>
            <option value="">Alla ARTs</option>
            {arts.map((art) => (
              <option key={art} value={art}>
                {art}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Min. antal beroenden</span>
          <input
            type="number"
            min={0}
            value={minDependencies}
            onChange={(e) => setMinDependencies(Number(e.target.value) || 0)}
          />
        </label>
      </div>

      <div className="network-graph" style={{ height: 420 }}>
        {nodes.length > 0 ? (
          <ReactFlow nodes={nodes} edges={edges} fitView>
            <Background />
            <Controls />
            <MiniMap />
          </ReactFlow>
        ) : (
          <p>Inga aktiviteter matchar filtret.</p>
        )}
      </div>

      <div className="stats-summary">
        <span>Startpunkter (utan predecessors): <strong>{graph.startPoints.length}</strong></span>
        <span>Slutpunkter (utan successors): <strong>{graph.endPoints.length}</strong></span>
        <span>Genomsnittligt antal beroenden: <strong>{graph.avgDependencies.toFixed(1)}</strong></span>
        <span>Kritisk väg (längd): <strong>{graph.longestChain.length} aktiviteter</strong></span>
      </div>

      <div className="network-top-lists">
        <div>
          <h3>Flest predecessors</h3>
          <ul>
            {graph.topPredecessors.map((n) => (
              <li key={n.lineId}>
                {n.activity.ACTIVITY_NAME} ({n.predecessors.length})
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Flest successors</h3>
          <ul>
            {graph.topSuccessors.map((n) => (
              <li key={n.lineId}>
                {n.activity.ACTIVITY_NAME} ({n.successors.length})
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Kritisk väg</h3>
          <ol>
            {graph.longestChain.map((n) => (
              <li key={n.lineId}>{n.activity.ACTIVITY_NAME}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
