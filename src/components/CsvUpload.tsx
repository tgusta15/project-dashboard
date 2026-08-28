import { useCallback, useEffect, useRef } from 'react';
import { useDashboardStore } from '../store/dashboardStore';
import { parseActivitiesCsv } from '../utils/csvParser';

const SAMPLE_CSV_PATH = `${import.meta.env.BASE_URL}sample-data/sample-activities.csv`;

export function CsvUpload() {
  const { setActivities, setLoading, setError, isLoading, fileName, activities } =
    useDashboardStore();
  const inputRef = useRef<HTMLInputElement>(null);

  const loadCsvText = useCallback(
    (text: string, name: string) => {
      try {
        const parsed = parseActivitiesCsv(text);
        if (parsed.length === 0) {
          setError('Ingen data kunde tolkas från filen. Kontrollera formatet.');
          return;
        }
        setActivities(parsed, name);
      } catch {
        setError('Ett fel uppstod vid tolkning av CSV-filen.');
      } finally {
        setLoading(false);
      }
    },
    [setActivities, setError, setLoading],
  );

  useEffect(() => {
    if (activities.length > 0) return;
    setLoading(true);
    fetch(SAMPLE_CSV_PATH)
      .then((res) => {
        if (!res.ok) throw new Error('Kunde inte hämta exempeldata');
        return res.text();
      })
      .then((text) => loadCsvText(text, 'sample-activities.csv'))
      .catch(() => {
        setError('Kunde inte ladda exempeldata automatiskt.');
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError(null);
    const reader = new FileReader();
    reader.onload = () => loadCsvText(String(reader.result ?? ''), file.name);
    reader.onerror = () => {
      setError('Kunde inte läsa filen.');
      setLoading(false);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="csv-upload">
      <button
        type="button"
        className="button button-primary"
        onClick={() => inputRef.current?.click()}
        disabled={isLoading}
      >
        {isLoading ? 'Laddar…' : '📁 Ladda upp CSV'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleFileChange}
        hidden
      />
      {fileName && <span className="csv-upload__filename">Fil: {fileName}</span>}
    </div>
  );
}
