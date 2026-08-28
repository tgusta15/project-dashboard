import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDashboardStore } from '../store/dashboardStore';
import { formatDate, parseActivityDate } from '../utils/dateUtils';

const COLORS = [
  '#2563eb',
  '#16a34a',
  '#f59e0b',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#db2777',
  '#65a30d',
  '#ea580c',
  '#4f46e5',
];

type SortOrder = 'desc' | 'asc';

export function ArtDistribution() {
  const activities = useDashboardStore((state) => state.activities);
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [selectedArt, setSelectedArt] = useState<string | null>(null);

  const artStats = useMemo(() => {
    const map = new Map<string, typeof activities>();
    activities.forEach((activity) => {
      const key = activity.ACTIVITY_SOLUTION_ART || 'Okänd ART';
      const list = map.get(key) ?? [];
      list.push(activity);
      map.set(key, list);
    });
    const total = activities.length || 1;
    const stats = Array.from(map.entries()).map(([art, list]) => {
      const dates = list
        .map((a) => parseActivityDate(a.ACTIVITY_START_DATE))
        .filter((d): d is Date => d !== null);
      const finishDates = list
        .map((a) => parseActivityDate(a.ACTIVITY_FINISH_DATE))
        .filter((d): d is Date => d !== null);
      const earliestStart = dates.length
        ? new Date(Math.min(...dates.map((d) => d.getTime())))
        : null;
      const latestFinish = finishDates.length
        ? new Date(Math.max(...finishDates.map((d) => d.getTime())))
        : null;
      return {
        art,
        count: list.length,
        percentage: (list.length / total) * 100,
        activities: list,
        earliestStart,
        latestFinish,
      };
    });
    return stats.sort((a, b) => (sortOrder === 'desc' ? b.count - a.count : a.count - b.count));
  }, [activities, sortOrder]);

  const pieData = useMemo(
    () => artStats.map((s) => ({ name: s.art, value: s.count })),
    [artStats],
  );

  const selected = artStats.find((s) => s.art === selectedArt);

  return (
    <section className="card" aria-labelledby="art-distribution-heading">
      <h2 id="art-distribution-heading">📊 ART Distribution</h2>

      <div className="art-charts">
        <div className="chart-container">
          <h3>Distribution per ART</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={(entry) => `${entry.value}`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3>Ranking (flest → minst)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={artStats} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="art" width={150} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" name="Antal aktiviteter">
                {artStats.map((entry, index) => (
                  <Cell key={entry.art} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="table-header">
        <h3>Detaljerad tabell</h3>
        <button
          type="button"
          className="button"
          onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
        >
          Sortera: {sortOrder === 'desc' ? 'Flest först' : 'Minst först'}
        </button>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>ART</th>
              <th>Antal aktiviteter</th>
              <th>Andel</th>
              <th>Tidigaste start</th>
              <th>Senaste finish</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {artStats.map((stat) => (
              <tr key={stat.art} className={selectedArt === stat.art ? 'row-selected' : ''}>
                <td>{stat.art}</td>
                <td>{stat.count}</td>
                <td>{stat.percentage.toFixed(1)}%</td>
                <td>{formatDate(stat.earliestStart)}</td>
                <td>{formatDate(stat.latestFinish)}</td>
                <td>
                  <button
                    type="button"
                    className="button button-small"
                    onClick={() => setSelectedArt(selectedArt === stat.art ? null : stat.art)}
                  >
                    {selectedArt === stat.art ? 'Dölj' : 'Visa detaljer'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="art-detail">
          <h3>Aktiviteter under {selected.art}</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Aktivitet</th>
                  <th>Start</th>
                  <th>Finish</th>
                  <th>Duration</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {selected.activities.map((activity) => (
                  <tr key={activity.ACTIVITY_ID}>
                    <td>{activity.ACTIVITY_NAME}</td>
                    <td>{formatDate(parseActivityDate(activity.ACTIVITY_START_DATE))}</td>
                    <td>{formatDate(parseActivityDate(activity.ACTIVITY_FINISH_DATE))}</td>
                    <td>{activity.ACTIVITY_DURATION}</td>
                    <td>{activity.ACTIVITY_PROGRESS_STATUS}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
