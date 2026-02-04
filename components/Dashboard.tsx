import React, { useEffect, useState, useMemo } from 'react';
import { fetchPaperUsageData, processData } from '../services/dataService';
import { generateDashboardInsights } from '../services/aiService';
import { DashboardStats, PaperUsageRecord, AIAnalysisResult } from '../types';
import { StatsCard } from './StatsCard';
import { UsagePieChart, DepartmentBarChart, TrendLineChart } from './Charts';
import { InsightsModal } from './InsightsModal';
import { 
  FileText, Printer, Leaf, BarChart3, PieChart, TrendingUp, RefreshCw, 
  Filter, SlidersHorizontal, X, Trees, CloudFog, Droplets, Coins, Download, Sparkles 
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const [rawData, setRawData] = useState<PaperUsageRecord[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // AI Insights State
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [aiInsights, setAiInsights] = useState<AIAnalysisResult | null>(null);

  // Filters State
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedUserType, setSelectedUserType] = useState<string>('All');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { rawData: fetchedData, stats: initialStats } = await fetchPaperUsageData();
      setRawData(fetchedData);
      setStats(initialStats);
    } catch (err) {
      setError("Failed to load data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter Logic (Memoized for reuse in export)
  const filteredData = useMemo(() => {
    if (rawData.length === 0) return [];

    let filtered = rawData;

    if (selectedYear !== 'All') {
      filtered = filtered.filter(item => {
        const parts = item.date.split(/[-/]/);
        let year = 'Unknown';
        if (item.date.includes('/')) year = parts[2];
        else if (item.date.includes('-')) year = parts[0].length === 4 ? parts[0] : parts[2];
        return year === selectedYear;
      });
    }

    if (selectedDept !== 'All') {
      filtered = filtered.filter(item => item.department === selectedDept);
    }

    if (selectedUserType !== 'All') {
      filtered = filtered.filter(item => item.user_type === selectedUserType);
    }
    return filtered;
  }, [rawData, selectedYear, selectedDept, selectedUserType]);

  // Update Stats when filtered data changes
  useEffect(() => {
    if (rawData.length > 0) {
        const newStats = processData(filteredData);
        setStats(newStats);
        // Clear previous insights when data changes
        setAiInsights(null);
    }
  }, [filteredData, rawData]);

  // Derived Unique Values for Dropdowns
  const uniqueYears = useMemo(() => {
    const years = new Set<string>();
    rawData.forEach(item => {
        const parts = item.date.split(/[-/]/);
        let year = '';
        if (item.date.includes('/')) year = parts[2];
        else if (item.date.includes('-')) year = parts[0].length === 4 ? parts[0] : parts[2];
        if (year && year.length === 4) years.add(year);
    });
    return Array.from(years).sort().reverse();
  }, [rawData]);

  const uniqueDepts = useMemo(() => {
    const depts = new Set<string>();
    rawData.forEach(item => { if(item.department) depts.add(item.department) });
    return Array.from(depts).sort();
  }, [rawData]);

  const uniqueUserTypes = useMemo(() => {
    const types = new Set<string>();
    rawData.forEach(item => { if(item.user_type) types.add(item.user_type) });
    return Array.from(types).sort();
  }, [rawData]);

  const resetFilters = () => {
    setSelectedYear('All');
    setSelectedDept('All');
    setSelectedUserType('All');
  };

  const handleExportCSV = () => {
    if (filteredData.length === 0) return;
    
    // Define headers
    const headers = ['Date', 'User Type', 'Department', 'Pages Per Sheet', 'Total Pages', 'Copies', 'Sheet Used'];
    
    // Map data to CSV rows
    const csvRows = filteredData.map(row => {
        return [
            row.date,
            `"${row.user_type}"`, // Quote strings to handle commas safely
            `"${row.department}"`,
            row.pages_per_sheet,
            row.total_pages,
            row.copies,
            row.sheet_used
        ].join(',');
    });
    
    // Combine headers and rows
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ecoprint_data_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerateInsights = async () => {
    if (!stats) return;
    
    setIsInsightsOpen(true);
    
    // If we already have insights for this data state, don't regenerate to save API calls
    if (aiInsights) return;

    setIsGeneratingInsights(true);
    try {
      const results = await generateDashboardInsights(stats);
      setAiInsights(results);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  const hasActiveFilters = selectedYear !== 'All' || selectedDept !== 'All' || selectedUserType !== 'All';

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-emerald-800">
        <RefreshCw className="animate-spin mb-4" size={48} />
        <p className="text-lg font-medium tracking-wide">Analysing Ecosystem...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-red-600">
        <div className="text-center p-8 bg-white rounded-2xl shadow-xl border border-red-50">
            <p className="text-lg mb-4 font-medium">{error || "No data available"}</p>
            <button onClick={loadData} className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition shadow-lg shadow-emerald-600/20">
                Retry Connection
            </button>
        </div>
      </div>
    );
  }

  const twoPageCount = stats.pagesPerSheetData.find(d => d.name.includes('2'))?.value || 0;
  const totalCount = stats.pagesPerSheetData.reduce((a, b) => a + b.value, 0);
  const ecoRate = totalCount > 0 ? ((twoPageCount / totalCount) * 100).toFixed(1) : '0';

  return (
    <div className="min-h-screen bg-slate-50 font-inter text-slate-800 pb-12">
      
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm bg-opacity-80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
             <div className="flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                  <Leaf size={20} fill="currentColor" />
                </div>
                <div>
                   <h1 className="text-xl font-bold text-slate-900 leading-tight">EcoPrint</h1>
                </div>
             </div>
             <div className="hidden md:flex text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full">
                Database Updated: {new Date().toLocaleDateString()}
             </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-8">
        
        {/* Title & Filter Section */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
          <div>
             <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Analytics Dashboard</h2>
             <p className="text-slate-500 mt-2 max-w-2xl">
               Track paper consumption metrics, visualize department usage trends, and monitor eco-friendly printing habits to reduce environmental impact.
             </p>
          </div>
          
          {/* Filters Container */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3 items-center w-full xl:w-auto">
             <div className="flex items-center gap-2 text-slate-400 text-sm font-semibold mr-2 w-full sm:w-auto">
                <SlidersHorizontal size={16} />
                <span>Filters:</span>
             </div>
             
             <div className="grid grid-cols-2 sm:flex gap-3 w-full sm:w-auto">
                {/* Year Filter */}
                <div className="relative group min-w-[120px]">
                  <select 
                    value={selectedYear} 
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-2.5 pr-8 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 hover:border-emerald-300 transition cursor-pointer"
                  >
                    <option value="All">All Years</option>
                    {uniqueYears.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                  <Filter size={14} className="absolute right-3 top-3 text-slate-400 pointer-events-none group-hover:text-emerald-500 transition-colors"/>
                </div>

                {/* Dept Filter */}
                <div className="relative group min-w-[160px]">
                  <select 
                    value={selectedDept} 
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-2.5 pr-8 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 hover:border-emerald-300 transition cursor-pointer"
                  >
                    <option value="All">All Departments</option>
                    {uniqueDepts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <Filter size={14} className="absolute right-3 top-3 text-slate-400 pointer-events-none group-hover:text-emerald-500 transition-colors"/>
                </div>

                {/* User Type Filter */}
                <div className="relative group min-w-[140px] col-span-2 sm:col-span-1">
                  <select 
                    value={selectedUserType} 
                    onChange={(e) => setSelectedUserType(e.target.value)}
                    className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-2.5 pr-8 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 hover:border-emerald-300 transition cursor-pointer"
                  >
                    <option value="All">All User Types</option>
                    {uniqueUserTypes.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                  <Filter size={14} className="absolute right-3 top-3 text-slate-400 pointer-events-none group-hover:text-emerald-500 transition-colors"/>
                </div>
             </div>

             <div className="flex items-center gap-3 ml-auto sm:ml-0">
               {/* AI Insights Button */}
               <button
                  onClick={handleGenerateInsights}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5 whitespace-nowrap"
                  title="Generate AI Insights"
               >
                  <Sparkles size={18} className="text-yellow-300 fill-yellow-300" />
                  <span className="hidden md:inline">AI Insights</span>
               </button>

               {/* Export CSV Button */}
               <button
                  onClick={handleExportCSV}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors whitespace-nowrap"
                  title="Export Filtered Data as CSV"
               >
                  <Download size={18} />
                  <span className="hidden md:inline">Export CSV</span>
               </button>

               {/* Clear Button */}
               <button 
                 onClick={resetFilters}
                 disabled={!hasActiveFilters}
                 className={`flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl transition-all whitespace-nowrap ${
                   hasActiveFilters 
                     ? 'text-white bg-red-500 hover:bg-red-600 shadow-md hover:shadow-lg hover:-translate-y-0.5 cursor-pointer' 
                     : 'text-slate-300 bg-slate-100 cursor-not-allowed border border-slate-200'
                 }`}
                 title="Clear All Filters"
               >
                 <X size={18} strokeWidth={hasActiveFilters ? 2.5 : 2} />
                 Clear Filters
               </button>
             </div>
          </div>
        </div>

        {/* Primary Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard 
            title="Total Sheets" 
            value={stats.totalSheetsUsed.toLocaleString()} 
            icon={FileText} 
            colorClass="text-blue-600"
            subtext="Sheets of paper consumed"
          />
          <StatsCard 
            title="Print Jobs" 
            value={stats.totalRequests.toLocaleString()} 
            icon={Printer}
            colorClass="text-violet-600"
            subtext="Total print commands" 
          />
          <StatsCard 
            title="Eco Efficiency" 
            value={`${ecoRate}%`} 
            icon={Leaf} 
            colorClass="text-emerald-600"
            subtext="2-Sided printing rate"
          />
        </div>

        {/* Environmental Impact Section */}
        <div className="bg-emerald-50/50 rounded-3xl p-6 border border-emerald-100">
           <div className="flex items-center gap-2 mb-4">
              <Trees className="text-emerald-700" size={20} />
              <h3 className="text-lg font-bold text-emerald-900">Environmental Impact</h3>
           </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard 
                title="Trees Consumed" 
                value={stats.environmentalStats.trees} 
                icon={Trees} 
                colorClass="text-green-600"
                subtext="~8,333 sheets = 1 tree"
              />
              <StatsCard 
                title="CO2 Emissions" 
                value={`${stats.environmentalStats.co2} kg`} 
                icon={CloudFog} 
                colorClass="text-slate-600"
                subtext="Carbon footprint"
              />
              <StatsCard 
                title="Water Usage" 
                value={`${stats.environmentalStats.water.toLocaleString()} L`} 
                icon={Droplets} 
                colorClass="text-cyan-600"
                subtext="Production water footprint"
              />
              <StatsCard 
                title="Est. Cost" 
                value={`฿${stats.environmentalStats.cost.toLocaleString()}`} 
                icon={Coins} 
                colorClass="text-amber-500"
                subtext="Approx. paper cost"
              />
           </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Chart: Annual Trend */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-50">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <TrendingUp size={20} className="text-emerald-500"/>
                    Usage Trends
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">Volume of paper used over time (Annual)</p>
                </div>
             </div>
             <TrendLineChart data={stats.trendData} />
          </div>

          {/* Side Chart: Eco Ratio */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
             <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <PieChart size={20} className="text-emerald-500"/>
                  Resource Efficiency
                </h3>
                <p className="text-sm text-slate-400 mt-1">Single vs Double sided</p>
             </div>
             <div className="flex-1 flex items-center justify-center min-h-[300px]">
                <UsagePieChart data={stats.pagesPerSheetData} />
             </div>
          </div>
          
          {/* Bottom Chart: Departments */}
          <div className="lg:col-span-12 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-50">
                <div>
                   <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <BarChart3 size={20} className="text-emerald-500"/>
                      Departmental Consumption
                   </h3>
                   <p className="text-sm text-slate-400 mt-1">Ranking of paper usage by department</p>
                </div>
             </div>
             <DepartmentBarChart data={stats.departmentData} />
          </div>

        </div>

        <footer className="border-t border-slate-200 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-400">
           <p>&copy; {new Date().getFullYear()} EcoPrint Analytics.</p>
           <p>Designed for a sustainable future.</p>
        </footer>

        {/* AI Insights Modal */}
        <InsightsModal 
          isOpen={isInsightsOpen}
          onClose={() => setIsInsightsOpen(false)}
          isLoading={isGeneratingInsights}
          data={aiInsights}
        />

      </main>
    </div>
  );
};

export default Dashboard;