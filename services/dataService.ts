import { PaperUsageRecord, DashboardStats } from '../types';
import { parseCSV } from '../utils/csvParser';

const DATA_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSGB0ZJUnGtlM9XBJaG1G1pfdrCMnml-WAO1MGPcjjmgfQMPq-JnWNzrmf5UpC42G8blk30Nm1ey6I0/pub?gid=0&single=true&output=csv';

// Constants for impact calculation (approximate global averages)
const SHEETS_PER_TREE = 8333; // Standard A4 paper
const CO2_PER_SHEET_KG = 0.0045; 
const WATER_PER_SHEET_LITER = 0.325;
const COST_PER_SHEET = 0.5; // Example currency unit (e.g., THB)

export const fetchPaperUsageData = async (): Promise<{ rawData: PaperUsageRecord[], stats: DashboardStats }> => {
  try {
    const response = await fetch(DATA_URL);
    const text = await response.text();
    const rawData = parseCSV(text);
    const stats = processData(rawData);

    return { rawData, stats };
  } catch (error) {
    console.error("Failed to fetch data", error);
    throw error;
  }
};

export const processData = (data: PaperUsageRecord[]): DashboardStats => {
  const totalRequests = data.length;
  const totalSheetsUsed = data.reduce((acc, curr) => acc + curr.sheet_used, 0);

  // Environmental Impact Calculation
  const environmentalStats = {
    trees: parseFloat((totalSheetsUsed / SHEETS_PER_TREE).toFixed(2)),
    co2: parseFloat((totalSheetsUsed * CO2_PER_SHEET_KG).toFixed(2)),
    water: parseFloat((totalSheetsUsed * WATER_PER_SHEET_LITER).toFixed(0)),
    cost: parseFloat((totalSheetsUsed * COST_PER_SHEET).toFixed(0))
  };

  // Department Analysis
  const deptMap: Record<string, number> = {};
  data.forEach(item => {
    const dept = item.department || 'Unknown';
    deptMap[dept] = (deptMap[dept] || 0) + item.sheet_used;
  });
  const departmentData = Object.keys(deptMap)
    .map(key => ({ name: key, value: deptMap[key] }))
    .sort((a, b) => b.value - a.value); // Sort descending

  // Pages Per Sheet Analysis (Eco-efficiency)
  const ppsMap: Record<string, number> = {};
  data.forEach(item => {
    // strict check for number 2 or string "2"
    const isEco = item.pages_per_sheet == 2; 
    const label = isEco ? '2 Pages/Sheet (Eco)' : '1 Page/Sheet';
    ppsMap[label] = (ppsMap[label] || 0) + 1; 
  });
  const pagesPerSheetData = Object.keys(ppsMap).map(key => ({ name: key, value: ppsMap[key] }));

  // Trend Analysis (Annual Usage)
  const yearMap: Record<string, number> = {};
  
  data.forEach(item => {
    let year = 'Unknown';
    const dateStr = item.date;

    // Handle different date formats: DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD
    if (dateStr.includes('/')) {
      const parts = dateStr.split('/');
      // Assumption: if split has 3 parts, the year is usually the last part (YYYY)
      if (parts.length === 3) {
        year = parts[2];
      }
    } else if (dateStr.includes('-')) {
      const parts = dateStr.split('-');
      // Assumption: ISO format YYYY-MM-DD, year is first
      if (parts.length === 3) {
        year = parts[0].length === 4 ? parts[0] : parts[2]; // Robust check for year position
      }
    }

    if (year !== 'Unknown') {
        // Simple 4 digit validation
        if (year.length === 4 && !isNaN(Number(year))) {
             yearMap[year] = (yearMap[year] || 0) + item.sheet_used;
        }
    }
  });
  
  const trendData = Object.keys(yearMap)
    .sort()
    .map(year => ({ date: year, sheets: yearMap[year] }));

  return {
    totalSheetsUsed,
    totalRequests,
    departmentData,
    pagesPerSheetData,
    trendData,
    environmentalStats
  };
};