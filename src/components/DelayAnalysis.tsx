import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDashboardStore } from '../store/dashboardStore';
import type { Activity } from '../types/activity';
import { classifyDeviation, diffInDays, formatDate, parseActivityDate } from '../utils/dateUtils';

const STATUS_COLORS: Record<string, string> = {
  ontime: '#2e7d32',
  warning: '#f9a825',
  delayed: '#c62828',
};

const STATUS_LABELS: Record<string, string> = {
  ontime: 'I tid',
  warning: 'Varning',
  delayed: 'Försenad',
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function DelayAnalysis() {
  const activities = useDashboardStore((state) => state.activities);

  const activityNames = useMemo(() => {
    const names = new Set(activities.map((a) => a.ACTIVITY_NAME.split(':').pop()?.trim() ?? a.ACTIVITY_NAME));
    return Array.from(names).sort();
  }, [activities]);

  const [selectedName, setSelectedName] = useState<string>('DR3 (TP)');
  const [targetDate, setTargetDate] = useState<string>(todayIso());

  const filtered = useMemo(() => {
    if (!selectedName) return activities;
    return activities.filter((a) => a.ACTIVITY_NAME.includes(selectedName));
  }, [activities, selectedName]);

  const target = useMemo(() => parseActivityDate(`${targetDate} 00:00:00.000`), [targetDate]);

  const rows = useMemo(() => {
    return filtered.map((activity) => {
      const finish = parseActivityDate(activity.ACTIVITY_FINISH_DATE);
      const diff = diffInDays(finish, target);
      const status = classifyDeviation(diff);
      return { activity, finish, diff, status };
    });
  }, [filtered, target]);

  const stats = useMemo(() => {
    const withDiff = rows.filter((r) => r.diff !== null) as Array<{
      activity: Activity;
      finish: Date | null;
      diff: number;
      status: string;
    }>;
    const before = withDiff.filter((r) => r.diff <= 0).length;
    const after = withDiff.filter((r) => r.diff > 0).length;
    const avg = withDiff.length
      ? withDiff.reduce((sum, r) => sum + r.diff, 0) / withDiff.length
      : 0;
    const max = withDiff.length ? Math.max(...withDiff.map((r) => r.diff)) : 0;
    const min = withDiff.length ? Math.min(...withDiff.map((r) => r.diff)) : 0;
    const counts = {
      ontime: rows.filter((r) => r.status === 'ontime').length,
      warning: rows.filter((r) => r.status === 'warning').length,
      delayed: rows.filter((r) => r.status === 'delayed').length,
    };
    return { before, after, avg, max, min, counts, total: rows.length };
  }, [rows]);

  const chartData = useMemo(
    () =>
      rows
        .filter((r) => r.diff !== null)
        .map((r) => ({
          name: r.activity.ACTIVITY_ID,
          diff: r.diff,
          status: r.status,
        }))
        .sort((a, b) => (a.diff ?? 0) - (b.diff ?? 0)),
    [rows],
  );

  return (
    <section className="card" aria-labelledby="delay-analysis-heading">
      <h2 id="delay-analysis-heading">⏱ Förseningsanalys</h2>
      <div className="delay-controls">
        <label className="field">
          <span>Aktivitet (ACTIVITY_NAME)</span>
          <select value={selectedName} onChange={(e) => setSelectedName(e.target.value)}>
            <option value="">Alla aktiviteter</option>
            {activityNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Styrtid (målddatum)</span>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
        </label>
      </div>

      <div className="stats-grid">
        <div className="stat-box stat-ontime">
          <div className="stat-value">{stats.counts.ontime}</div>
          <div className="stat-label">I tid ✓</div>
        </div>
        <div className="stat-box stat-warning">
          <div className="stat-value">{stats.counts.warning}</div>
          <div className="stat-label">Varning ⚠</div>
        </div>
        <div className="stat-box stat-delayed">
          <div className="stat-value">{stats.counts.delayed}</div>
          <div className="stat-label">Försenad ✗</div>
        </div>
      </div>

      <div className="stats-summary">
        <span>Före styrtid: <strong>{stats.before}</strong></span>
        <span>Efter styrtid: <strong>{stats.after}</strong></span>
        <span>Genomsnittlig avvikelse: <strong>{stats.avg.toFixed(1)} dagar</strong></span>
        <span>Största avvikelse: <strong>{stats.max} dagar</strong></span>
        <span>Minsta avvikelse: <strong>{stats.min} dagar</strong></span>
      </div>

      {chartData.length > 0 && (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-45} textAnchor="end" height={70} />
              <YAxis label={{ value: 'Dagar från styrtid', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                formatter={(value) => [`${value} dagar`, 'Avvikelse']}
                labelFormatter={(label) => `Aktivitet: ${label}`}
              />
              <Legend />
              <Bar dataKey="diff" name="Avvikelse (dagar)">
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.status]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Aktivitet</th>
              <th>ART</th>
              <th>Planerad finish</th>
              <th>Styrtid</th>
              <th>Diff (dagar)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 100).map(({ activity, finish, diff, status }) => (
              <tr key={activity.ACTIVITY_ID}>
                <td>{activity.ACTIVITY_NAME}</td>
                <td>{activity.ACTIVITY_SOLUTION_ART}</td>
                <td>{formatDate(finish)}</td>
                <td>{targetDate}</td>
                <td>{diff ?? '-'}</td>
                <td>
                  <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6}>Inga aktiviteter matchar filtret.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
