import type { Activity } from '../types/activity';

/**
 * Exports the given activities as a downloadable CSV file (semicolon-delimited to match source format).
 */
export function exportActivitiesToCsv(activities: Activity[], filename = 'dr3-rapport.csv') {
  if (activities.length === 0) return;
  const headers = Object.keys(activities[0]) as (keyof Activity)[];
  const lines = [
    headers.join(';'),
    ...activities.map((activity) =>
      headers.map((key) => String(activity[key] ?? '')).join(';'),
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
}

/**
 * Triggers the browser's print dialog, which the user can use to "Save as PDF".
 */
export function exportToPdf() {
  window.print();
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
