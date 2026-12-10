/** Escapes a single CSV cell value */
function escapeCell(value: unknown): string {
  let str = value == null ? '' : String(value);
  // Neutralise formula/DDE injection: a leading =, +, -, @, tab or CR would
  // otherwise be evaluated by spreadsheet apps when the CSV is opened.
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Converts headers + rows into a CSV string */
export function toCsvString(headers: string[], rows: unknown[][]): string {
  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];
  return lines.join('\n');
}

/** Triggers a CSV file download in the browser */
export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
