export interface PaperUsageRecord {
  date: string;
  user_type: string;
  department: string;
  pages_per_sheet: string | number;
  total_pages: number;
  copies: number;
  sheet_used: number;
}

export interface EnvironmentalStats {
  trees: number;
  co2: number; // kg
  water: number; // liters
  cost: number; // currency
}

export interface DashboardStats {
  totalSheetsUsed: number;
  totalRequests: number;
  departmentData: { name: string; value: number }[];
  pagesPerSheetData: { name: string; value: number }[];
  trendData: { date: string; sheets: number }[];
  environmentalStats: EnvironmentalStats;
}

export interface AIAnalysisResult {
  executiveSummary: string;
  keyTrends: string[];
  sustainabilityRecommendations: string[];
}

export interface ChartDataPoint {
  name: string;
  value: number;
}

export interface TrendDataPoint {
  date: string;
  sheets: number;
}