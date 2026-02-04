import { PaperUsageRecord } from '../types';

export const parseCSV = (csvText: string): PaperUsageRecord[] => {
  const lines = csvText.trim().split(/\r\n|\n/);
  if (lines.length === 0) return [];

  // Parse headers: remove quotes and whitespace
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase());

  const records: PaperUsageRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const currentLine = lines[i].trim();
    if (!currentLine) continue;

    // Regex to split by comma ONLY if not inside quotes
    const values = currentLine.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.trim());

    if (values.length === headers.length) {
      const record: any = {};
      
      headers.forEach((header, index) => {
        let value: any = values[index];
        
        // Remove surrounding quotes if present
        value = value.replace(/^"|"$/g, '');

        // Convert numeric fields
        if (['total_pages', 'copies', 'sheet_used', 'pages_per_sheet'].includes(header)) {
          // Remove commas from numbers (e.g. "1,000" -> 1000) before parsing
          value = Number(value.replace(/,/g, '')) || 0;
        }

        record[header] = value;
      });

      records.push(record as PaperUsageRecord);
    }
  }

  return records;
};