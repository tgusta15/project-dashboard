import { useEffect } from 'react';
import './App.css';
import { ArtDistribution } from './components/ArtDistribution';
import { DelayAnalysis } from './components/DelayAnalysis';
import { DependencyNetwork } from './components/DependencyNetwork';
import { Header } from './components/Header';
import { useDashboardStore } from './store/dashboardStore';

function App() {
  const { activities, isLoading, error, darkMode } = useDashboardStore();

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
  }, [darkMode]);

  return (
    <div className="app">
      <Header />
      <main className="app-main">
        {error && <div className="alert alert-error">{error}</div>}
        {isLoading && <div className="alert alert-info">Laddar data…</div>}
        {!isLoading && activities.length === 0 && !error && (
          <div className="alert alert-info">
            Ingen data laddad. Ladda upp en CSV-fil för att komma igång.
          </div>
        )}
        {activities.length > 0 && (
          <>
            <DelayAnalysis />
            <ArtDistribution />
            <DependencyNetwork />
          </>
        )}
      </main>
      <footer className="app-footer">
        <p>DR3 Project Analysis Dashboard &middot; {activities.length} aktiviteter inlästa</p>
      </footer>
    </div>
  );
}

export default App;
