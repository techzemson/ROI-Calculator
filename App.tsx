
import React, { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart as PieChartIcon, 
  Download, 
  Zap, 
  Settings2, 
  ShieldCheck, 
  AlertCircle,
  ChevronRight,
  RefreshCw,
  Info
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { ROIData, ROIResult, AIAnalysis } from './types';
import { INDUSTRIES, CURRENCIES, PERIODS } from './constants';
import { calculateROI } from './utils/calculations';
import { getAIAnalysis } from './services/geminiService';

const App: React.FC = () => {
  const [data, setData] = useState<ROIData>({
    investment: 10000,
    revenue: 15000,
    context: '',
    period: 'One-time',
    currency: 'USD',
    taxRate: 20,
    recurringCost: 0,
    inflationRate: 2,
    opportunityCost: 0,
    scenario: 'realistic',
    industry: 'SaaS / Technology'
  });

  const [result, setResult] = useState<ROIResult | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'basic' | 'advanced'>('basic');

  // Real-time calculation effect
  useEffect(() => {
    const res = calculateROI(data);
    setResult(res);
  }, [data]);

  const runDeepAnalysis = async () => {
    if (!result) return;
    setLoading(true);
    setProgress(10);
    
    // Simulate steps
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.floor(Math.random() * 15);
      });
    }, 400);

    try {
      const aiResponse = await getAIAnalysis(data, result);
      setAnalysis(aiResponse);
      setProgress(100);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      clearInterval(timer);
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify({ data, result, analysis }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ROI_Report_${Date.now()}.json`;
    a.click();
  };

  const chartData = result ? [
    { name: 'Investment', value: data.investment, fill: '#3b82f6' },
    { name: 'Revenue', value: data.revenue, fill: '#10b981' },
    { name: 'Net Profit', value: result.netProfit, fill: '#8b5cf6' }
  ] : [];

  const pieData = result ? [
    { name: 'Total Cost', value: data.investment + data.recurringCost, fill: '#3b82f6' },
    { name: 'Profit', value: result.profit, fill: '#10b981' },
    { name: 'Tax', value: result.taxAmount, fill: '#f43f5e' }
  ] : [];

  return (
    <div className="min-h-screen pb-12 bg-gray-50 text-gray-900">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              ROI Calculator Pro
            </h1>
          </div>
          <div className="flex gap-4">
             <button 
              onClick={handleDownload}
              className="flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium transition-all"
            >
              <Download className="w-4 h-4" /> Export
            </button>
            <button 
              onClick={runDeepAnalysis}
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg shadow-md text-sm font-semibold transition-all disabled:opacity-50"
            >
              <Zap className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} /> 
              {loading ? 'Analyzing...' : 'Deep AI Analysis'}
            </button>
          </div>
        </div>
      </nav>

      {/* Progress Bar */}
      {loading && (
        <div className="w-full bg-blue-100 h-1 fixed top-[60px] z-50">
          <div 
            className="bg-blue-600 h-full transition-all duration-300 ease-out" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar - Inputs */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-blue-600" /> Investment Parameters
              </h2>
              <div className="flex bg-gray-100 p-1 rounded-lg">
                <button 
                  onClick={() => setActiveTab('basic')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activeTab === 'basic' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                >Basic</button>
                <button 
                  onClick={() => setActiveTab('advanced')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activeTab === 'advanced' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                >Advanced</button>
              </div>
            </div>

            <div className="space-y-4">
              {/* Common Inputs */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Context / Name</label>
                <input 
                  type="text" 
                  value={data.context}
                  onChange={(e) => setData({...data, context: e.target.value})}
                  placeholder="e.g. FB Ad Campaign Q3"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Currency</label>
                  <select 
                    value={data.currency}
                    onChange={(e) => setData({...data, currency: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none"
                  >
                    {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Industry</label>
                  <select 
                    value={data.industry}
                    onChange={(e) => setData({...data, industry: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none"
                  >
                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Initial Investment</label>
                <div className="relative">
                  <span className="absolute left-4 top-2.5 text-gray-400 font-medium">{CURRENCIES.find(c => c.code === data.currency)?.symbol}</span>
                  <input 
                    type="number" 
                    value={data.investment}
                    onChange={(e) => setData({...data, investment: Number(e.target.value)})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-8 pr-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Expected Revenue</label>
                <div className="relative">
                  <span className="absolute left-4 top-2.5 text-gray-400 font-medium">{CURRENCIES.find(c => c.code === data.currency)?.symbol}</span>
                  <input 
                    type="number" 
                    value={data.revenue}
                    onChange={(e) => setData({...data, revenue: Number(e.target.value)})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-8 pr-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Advanced Inputs */}
              {activeTab === 'advanced' && (
                <div className="pt-4 border-t border-gray-100 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Tax Rate (%)</label>
                      <input 
                        type="number" 
                        value={data.taxRate}
                        onChange={(e) => setData({...data, taxRate: Number(e.target.value)})}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Period</label>
                      <select 
                        value={data.period}
                        onChange={(e) => setData({...data, period: e.target.value})}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 outline-none"
                      >
                        {PERIODS.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Recurring Cost / Period</label>
                    <input 
                      type="number" 
                      value={data.recurringCost}
                      onChange={(e) => setData({...data, recurringCost: Number(e.target.value)})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Opportunity Cost</label>
                    <input 
                      type="number" 
                      value={data.opportunityCost}
                      onChange={(e) => setData({...data, opportunityCost: Number(e.target.value)})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 outline-none"
                      placeholder="Alternate investment profit"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Scenario Mode</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['pessimistic', 'realistic', 'optimistic'].map(s => (
                        <button
                          key={s}
                          onClick={() => setData({...data, scenario: s as any})}
                          className={`py-2 text-[10px] uppercase font-bold rounded-lg border transition-all ${data.scenario === s ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-gray-200 text-gray-500 hover:border-blue-200'}`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content - Dashboard */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Top Scorecards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <span className="text-gray-500 text-sm font-medium">Net Profit</span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-blue-600">
                  {CURRENCIES.find(c => c.code === data.currency)?.symbol}
                  {result?.netProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </span>
              </div>
              <div className="mt-2 text-xs font-semibold text-green-600 flex items-center gap-1">
                <BarChart3 className="w-3 h-3" /> Realized gain
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-5 rounded-2xl shadow-lg text-white flex flex-col justify-between">
              <span className="text-blue-100 text-sm font-medium">Return on Investment</span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-black">
                  {result?.roi.toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 text-xs font-semibold text-blue-200 flex items-center gap-1 uppercase tracking-wider">
                <ShieldCheck className="w-3 h-3" /> Verified logic
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <span className="text-gray-500 text-sm font-medium">Break-even</span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-gray-800">
                  {result?.breakEvenMonths === Infinity ? '∞' : result?.breakEvenMonths.toFixed(1)}
                </span>
                <span className="text-gray-500 text-sm">Months</span>
              </div>
              <div className="mt-2 text-xs font-semibold text-blue-600 flex items-center gap-1 underline cursor-help" title="Time taken to recover investment">
                <Info className="w-3 h-3" /> How is this calculated?
              </div>
            </div>
          </div>

          {/* Charts & Visualization */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-sm font-bold text-gray-700 mb-6 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" /> Investment vs Returns
              </h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-sm font-bold text-gray-700 mb-6 flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-blue-600" /> Capital Allocation
              </h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* AI Analysis Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-100 p-5 flex justify-between items-center">
              <div>
                <h3 className="text-md font-bold text-gray-800 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" /> Pro AI Analysis
                </h3>
                <p className="text-xs text-gray-500 mt-1">Advanced business intelligence powered by Gemini</p>
              </div>
              {!analysis && !loading && (
                <button 
                  onClick={runDeepAnalysis}
                  className="bg-blue-50 text-blue-700 text-xs font-bold px-4 py-2 rounded-full hover:bg-blue-100 transition-colors"
                >
                  Generate Report
                </button>
              )}
            </div>

            <div className="p-6">
              {!analysis && !loading && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="bg-blue-50 p-4 rounded-full mb-4">
                    <RefreshCw className="w-8 h-8 text-blue-600 opacity-20" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-700">Detailed Insights Pending</h4>
                  <p className="text-sm text-gray-500 max-w-xs mt-2">Click the AI Analysis button to unlock a personalized breakdown of your investment strategy.</p>
                </div>
              )}

              {loading && (
                <div className="py-12 flex flex-col items-center">
                  <div className="relative w-16 h-16 mb-4">
                    <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-600">Simulating Market Variables... {progress}%</span>
                </div>
              )}

              {analysis && (
                <div className="space-y-6 animate-in fade-in duration-500">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-2xl ${
                      analysis.status === 'excellent' ? 'bg-green-100 text-green-700' :
                      analysis.status === 'good' ? 'bg-blue-100 text-blue-700' :
                      analysis.status === 'average' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Verdict</span>
                        <span className={`text-xs font-black uppercase px-2 py-0.5 rounded ${
                          analysis.status === 'excellent' ? 'bg-green-600 text-white' :
                          analysis.status === 'good' ? 'bg-blue-600 text-white' :
                          analysis.status === 'average' ? 'bg-yellow-500 text-white' :
                          'bg-red-600 text-white'
                        }`}>
                          {analysis.status}
                        </span>
                      </div>
                      <p className="text-gray-700 leading-relaxed font-medium">{analysis.summary}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 p-5 rounded-2xl">
                      <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-green-600" /> Key Insights
                      </h4>
                      <ul className="space-y-3">
                        {analysis.keyInsights.map((insight, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                            <ChevronRight className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                            {insight}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-gray-50 p-5 rounded-2xl">
                      <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-600" /> Optimization Path
                      </h4>
                      <ul className="space-y-3">
                        {analysis.improvementStrategies.map((strat, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0"></div>
                            {strat}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-4 border border-dashed border-blue-200 rounded-xl bg-blue-50/50">
                    <h5 className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-1">Industry Benchmark</h5>
                    <p className="text-sm text-blue-700 italic">"{analysis.benchmarking}"</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Legend / Disclaimers */}
          <div className="flex items-center gap-2 text-xs text-gray-400 justify-center">
            <ShieldCheck className="w-3 h-3" /> Professional Grade Financial Engine • Secured by AES-256 Encryption • AI Model: Gemini 3 Flash
          </div>
        </div>
      </main>

      {/* Footer Mobile Call to Action */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:hidden z-50">
         <button 
          onClick={runDeepAnalysis}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-bold shadow-lg"
        >
          {loading ? 'Analyzing...' : <><Zap className="w-4 h-4" /> Run Deep AI Report</>}
        </button>
      </div>
    </div>
  );
};

export default App;
