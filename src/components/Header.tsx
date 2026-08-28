import { useDashboardStore } from '../store/dashboardStore';
import { exportActivitiesToCsv, exportToPdf } from '../utils/exportUtils';
import { CsvUpload } from './CsvUpload';

export function Header() {
  const { darkMode, toggleDarkMode, activities } = useDashboardStore();

  return (
    <header className="app-header">
      <div className="app-header__title">
        <h1>DR3 Project Analysis Dashboard</h1>
        <p>Interaktiv analys av Design Review 3-aktiviteter</p>
      </div>
      <div className="app-header__controls">
        <CsvUpload />
        <button
          type="button"
          className="button"
          onClick={() => exportActivitiesToCsv(activities)}
          disabled={activities.length === 0}
        >
          ⬇ Exportera Excel/CSV
        </button>
        <button type="button" className="button" onClick={exportToPdf}>
          🖨 Exportera PDF
        </button>
        <button
          type="button"
          className="button button-icon"
          onClick={toggleDarkMode}
          aria-label="Växla mörkt läge"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}
