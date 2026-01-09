
import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart as PieChartIcon, 
  Download, 
  Zap, 
  Settings2, 
  ShieldCheck, 
  ChevronRight,
  RefreshCw,
  Info,
  Plus,
  Trash2,
  History,
  Share2,
  Maximize2,
  Layers,
  Activity,
  Printer,
  BookOpen,
  CheckCircle2,
  Target,
  Rocket,
  ArrowRight
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, AreaChart, Area
} from 'recharts';
import { ROIData, ROIResult, AIAnalysis, SavedCalculation, ExpenseCategory } from './types';
import { INDUSTRIES, CURRENCIES, PERIODS } from './constants';
import { calculateROI } from './utils/calculations';
import { getAIAnalysis } from './services/geminiService';

// Utility for safe UUID generation
const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// Utility for UTF-8 safe Base64 encoding/decoding for URLs
const safeBtoa = (str: string) => btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => String.fromCharCode(parseInt(p1, 16))));
const safeAtob = (str: string) => decodeURIComponent(atob(str).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));

const App: React.FC = () => {
  // View state: 'app' or 'docs'
  const [view, setView] = useState<'app' | 'docs'>('app');

  // Feature 1: URL Persistence (Deep Linking)
  const loadStateFromUrl = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const encodedData = params.get('d');
      if (encodedData) {
        const decoded = safeAtob(encodedData);
        return JSON.parse(decoded);
      }
    } catch (e) {
      console.error("URL load failed", e);
    }
    return null;
  };

  const [data, setData] = useState<ROIData>(loadStateFromUrl() || {
    id: generateUUID(),
    investment: 10000,
    expenses: [
      { id: '1', name: 'Marketing', amount: 2000 },
      { id: '2', name: 'Software', amount: 500 }
    ],
    revenue: 25000,
    context: 'New Product Launch',
    period: 'Yearly',
    currency: 'USD',
    taxRate: 20,
    recurringCost: 1200,
    inflationRate: 2,
    opportunityCost: 1000,
    scenario: 'realistic',
    industry: 'SaaS / Technology',
    riskFactor: 5
  });

  const [history, setHistory] = useState<SavedCalculation[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'inputs' | 'analysis' | 'history'>('inputs');
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);

  // Real-time calculation
  const result = useMemo(() => calculateROI(data), [data]);

  // Sync with LocalStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('roi_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  // Sync with URL
  useEffect(() => {
    try {
      const json = JSON.stringify(data);
      const encoded = safeBtoa(json);
      const url = new URL(window.location.href);
      url.searchParams.set('d', encoded);
      window.history.replaceState({}, '', url);
    } catch (e) {
      console.error("Failed to sync URL", e);
    }
  }, [data]);

  // Save to History
  const saveToHistory = () => {
    const newItem: SavedCalculation = {
      id: generateUUID(),
      name: data.context || `Calc ${new Date().toLocaleTimeString()}`,
      timestamp: Date.now(),
      data,
      result
    };
    const newHistory = [newItem, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('roi_history', JSON.stringify(newHistory));
    alert("Project saved to local history.");
  };

  const runDeepAnalysis = async () => {
    setLoading(true);
    setProgress(0);
    const interval = setInterval(() => setProgress(p => p < 90 ? p + 10 : p), 200);
    try {
      const res = await getAIAnalysis(data, result);
      setAnalysis(res);
      setProgress(100);
      setActiveTab('analysis');
    } catch (e) {
      console.error("Analysis Error:", e);
      alert("Analysis failed. Please try again.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const addExpense = () => {
    setData({ ...data, expenses: [...data.expenses, { id: generateUUID(), name: '', amount: 0 }] });
  };

  const updateExpense = (id: string, updates: Partial<ExpenseCategory>) => {
    setData({
      ...data,
      expenses: data.expenses.map(e => e.id === id ? { ...e, ...updates } : e)
    });
  };

  const removeExpense = (id: string) => {
    setData({ ...data, expenses: data.expenses.filter(e => e.id !== id) });
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      alert("Shareable URL copied to clipboard!");
    }).catch(() => {
      alert("Failed to copy link.");
    });
  };

  const currencySymbol = CURRENCIES.find(c => c.code === data.currency)?.symbol || '$';

  // DOCUMENTATION COMPONENT
  const DocumentationView = () => (
    <div className="max-w-4xl mx-auto py-12 px-6 animate-in fade-in duration-500">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-black text-gray-900 mb-4">Documentation & User Guide</h2>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto">Master the ROI Calculator Pro and unlock the full potential of your financial data with our comprehensive guide.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
            <Rocket className="text-blue-600 w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-4">Getting Started</h3>
          <ul className="space-y-3 text-gray-600">
            <li className="flex gap-2"><ArrowRight className="w-4 h-4 text-blue-600 shrink-0 mt-1" /> Enter your <strong>Initial Investment</strong> as the core capital.</li>
            <li className="flex gap-2"><ArrowRight className="w-4 h-4 text-blue-600 shrink-0 mt-1" /> Use the <strong>Expense Breakdown</strong> to list granular costs.</li>
            <li className="flex gap-2"><ArrowRight className="w-4 h-4 text-blue-600 shrink-0 mt-1" /> Input your <strong>Expected Revenue</strong> to calculate potential gains.</li>
            <li className="flex gap-2"><ArrowRight className="w-4 h-4 text-blue-600 shrink-0 mt-1" /> Select your <strong>Industry</strong> for contextual AI analysis.</li>
          </ul>
        </div>
        
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6">
            <Zap className="text-indigo-600 w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-4">Advanced Analytics</h3>
          <ul className="space-y-3 text-gray-600">
            <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-1" /> <strong>Risk Buffer:</strong> Adjust capital exposure percentages.</li>
            <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-1" /> <strong>Tax Jurisdiction:</strong> Factor in net earnings post-tax.</li>
            <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-1" /> <strong>Deep AI Analysis:</strong> Get Gemini-powered strategic insights.</li>
            <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-1" /> <strong>Cash Flow Burn:</strong> Track monthly recovery for 24 months.</li>
          </ul>
        </div>
      </div>

      <div className="space-y-12">
        <section>
          <h3 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3">
            <Target className="text-blue-600" /> Core Benefits
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: "Precision", text: "Multi-variable engine accounts for risks, taxes, and recurring costs." },
              { title: "Visualization", text: "Interactive charts for cash flow, growth, and capital allocation." },
              { title: "Intelligence", text: "Real-time AI logic provides verdicts on project viability." }
            ].map((item, i) => (
              <div key={i} className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                <h4 className="font-bold text-gray-800 mb-2">{item.title}</h4>
                <p className="text-sm text-gray-500 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-blue-600 rounded-[2.5rem] p-10 text-white relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <h3 className="text-3xl font-black mb-4">Why use the Pro version?</h3>
            <p className="text-blue-100 mb-8 font-medium">Unlike basic calculators, ROI Pro factors in 25+ unique variables including opportunity costs, inflation impact, and risk-adjusted premiums to ensure you're making data-driven decisions.</p>
            <button onClick={() => setView('app')} className="bg-white text-blue-600 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-50 transition-all active:scale-95 shadow-xl">
              Launch Calculator Now
            </button>
          </div>
          <Maximize2 className="absolute top-0 right-0 w-64 h-64 text-white/5 -rotate-12 translate-x-12 -translate-y-12" />
        </section>

        <section>
          <h3 className="text-2xl font-black text-gray-900 mb-6">Key Features List</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              "Deep Link Sharing", "Export to PDF", "Local Project History", "Multi-Currency Support",
              "Expense Categorization", "Risk Sensitivity", "Tax Factor Modeling", "24-Month Cash Flow",
              "5-Year Forecasts", "Gemini AI Strategy", "Industry Benchmarking", "Break-Even Tracking",
              "Annualized Metrics", "Opportunity Cost", "Recurring Cost Tracking", "Scenario Modeling"
            ].map(f => (
              <div key={f} className="flex items-center gap-2 text-sm font-semibold text-gray-600">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-600" /> {f}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] pb-24 font-sans selection:bg-blue-100">
      {/* Header */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4">
        <div className="max-w-[1400px] mx-auto flex flex-wrap gap-4 justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('app')}>
            <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-200">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">ROI Calculator Pro</h1>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Enterprise Edition</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 bg-gray-100/50 p-1.5 rounded-2xl">
            <button 
              onClick={() => setView('app')} 
              className={`px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${view === 'app' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Activity className="w-4 h-4" /> Calculator
            </button>
            <button 
              onClick={() => setView('docs')} 
              className={`px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${view === 'docs' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <BookOpen className="w-4 h-4" /> Documentation
            </button>
          </div>

          <div className="flex items-center gap-2">
            {view === 'app' && (
              <>
                <button onClick={copyShareLink} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors" title="Share link">
                  <Share2 className="w-5 h-5" />
                </button>
                <button onClick={() => window.print()} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors" title="Print report">
                  <Printer className="w-5 h-5" />
                </button>
                <button onClick={saveToHistory} className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:border-blue-300 transition-all">
                  <History className="w-4 h-4 text-blue-600" /> Save Project
                </button>
                <button 
                  onClick={runDeepAnalysis}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-xl shadow-blue-100 flex items-center gap-2 disabled:opacity-50 transition-all active:scale-95"
                >
                  <Zap className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} /> {loading ? 'Analyzing...' : 'Deep AI Analysis'}
                </button>
              </>
            )}
          </div>
        </div>
        {loading && <div className="absolute bottom-0 left-0 h-1 bg-blue-600 transition-all duration-300" style={{ width: `${progress}%` }} />}
      </nav>

      {view === 'docs' ? (
        <DocumentationView />
      ) : (
        <main className="max-w-[1400px] mx-auto px-6 mt-8 grid grid-cols-1 xl:grid-cols-12 gap-8 animate-in fade-in duration-300">
          {/* Left Column: Inputs */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <Settings2 className="w-5 h-5 text-blue-600" /> Project Config
                </h2>
                <div className="flex bg-gray-100 p-1 rounded-xl">
                  {(['inputs', 'history'] as const).map(t => (
                    <button 
                      key={t}
                      onClick={() => setActiveTab(t)}
                      className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all capitalize ${activeTab === t ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === 'history' ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-left-4">
                  {history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center py-12">
                      <History className="w-12 h-12 text-gray-200 mb-4" />
                      <p className="text-sm text-gray-400">No saved projects yet.</p>
                    </div>
                  ) : (
                    history.map(item => (
                      <div 
                        key={item.id} 
                        onClick={() => setData(item.data)}
                        className="p-4 rounded-2xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 cursor-pointer transition-all flex justify-between items-center group"
                      >
                        <div>
                          <h4 className="font-bold text-sm text-gray-800">{item.name}</h4>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">{item.data.industry} • {new Date(item.timestamp).toLocaleDateString()}</p>
                        </div>
                        <span className="text-xs font-black text-blue-600 opacity-0 group-hover:opacity-100 transition-all">Load →</span>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Context & Metadata */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="text-[11px] font-black text-gray-400 uppercase mb-2 block">Project Context</label>
                      <input 
                        type="text" 
                        value={data.context}
                        onChange={e => setData({...data, context: e.target.value})}
                        className="w-full bg-gray-50 border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="e.g. Q4 Cloud Migration"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-black text-gray-400 uppercase mb-2 block">Currency</label>
                      <select value={data.currency} onChange={e => setData({...data, currency: e.target.value})} className="w-full bg-gray-50 border-gray-200 rounded-xl px-3 py-3 text-sm outline-none">
                        {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-black text-gray-400 uppercase mb-2 block">Industry</label>
                      <select value={data.industry} onChange={e => setData({...data, industry: e.target.value})} className="w-full bg-gray-50 border-gray-200 rounded-xl px-3 py-3 text-sm outline-none">
                        {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Expense Breakdown */}
                  <div className="pt-4 border-t border-gray-50">
                    <div className="flex justify-between items-center mb-4">
                      <label className="text-[11px] font-black text-gray-400 uppercase">Expense Breakdown</label>
                      <button onClick={addExpense} className="text-blue-600 hover:text-blue-700 font-bold text-xs flex items-center gap-1">
                        <Plus className="w-3 h-3" /> Add Item
                      </button>
                    </div>
                    <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold mb-1 block">Primary Capital</label>
                        <input 
                          type="number" 
                          value={data.investment} 
                          onChange={e => setData({...data, investment: Number(e.target.value)})}
                          className="w-full bg-gray-50 border-gray-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      {data.expenses.map(exp => (
                        <div key={exp.id} className="flex gap-2 group">
                          <input 
                            type="text" 
                            placeholder="Name" 
                            value={exp.name} 
                            onChange={e => updateExpense(exp.id, { name: e.target.value })}
                            className="flex-1 bg-gray-50 border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <input 
                            type="number" 
                            placeholder="Amount" 
                            value={exp.amount} 
                            onChange={e => updateExpense(exp.id, { amount: Number(e.target.value) })}
                            className="w-24 bg-gray-50 border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <button onClick={() => removeExpense(exp.id)} className="p-2 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Risks & Taxes */}
                  <div className="pt-4 border-t border-gray-50 space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <label className="text-[11px] font-black text-gray-400 uppercase">Risk Premium: {data.riskFactor}%</label>
                        <span className="text-[10px] font-bold text-blue-600">Buffer</span>
                      </div>
                      <input 
                        type="range" min="0" max="50" step="1" 
                        value={data.riskFactor} 
                        onChange={e => setData({...data, riskFactor: Number(e.target.value)})}
                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-black text-gray-400 uppercase mb-2 block">Tax Rate (%)</label>
                        <input 
                          type="number" value={data.taxRate} 
                          onChange={e => setData({...data, taxRate: Number(e.target.value)})}
                          className="w-full bg-gray-50 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-black text-gray-400 uppercase mb-2 block">Period</label>
                        <select value={data.period} onChange={e => setData({...data, period: e.target.value})} className="w-full bg-gray-50 border-gray-200 rounded-xl px-3 py-3 text-sm outline-none">
                          {PERIODS.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-50">
                    <label className="text-[11px] font-black text-gray-400 uppercase mb-2 block">Expected Revenue</label>
                    <input 
                      type="number" value={data.revenue} 
                      onChange={e => setData({...data, revenue: Number(e.target.value)})}
                      className="w-full bg-blue-50 border-blue-100 rounded-xl px-4 py-4 text-xl font-black text-blue-700 outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Dashboard */}
          <div className="xl:col-span-8 space-y-8">
            {/* Scorecards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="md:col-span-2 bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-700 p-8 rounded-[2.5rem] shadow-2xl shadow-blue-200 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                  <Maximize2 className="w-24 h-24" />
                </div>
                <span className="text-blue-100 text-sm font-bold tracking-wider uppercase">Project Net ROI</span>
                <div className="mt-4 flex items-baseline gap-2">
                  <h3 className="text-6xl font-black tracking-tighter">{result.netRoi.toFixed(1)}%</h3>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${result.netRoi > 0 ? 'bg-green-400/20 text-green-100' : 'bg-red-400/20 text-red-100'}`}>
                    {result.netRoi > 0 ? '↑ Profitable' : '↓ Risk'}
                  </span>
                </div>
                <p className="mt-6 text-sm text-blue-100/70 font-medium">Net profit of {currencySymbol}{result.netProfit.toLocaleString()} after taxes and risk adjustments.</p>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col justify-between">
                <span className="text-gray-400 text-xs font-black uppercase tracking-widest">Break-Even</span>
                <div className="mt-4">
                  <h4 className="text-4xl font-black text-gray-800">
                    {result.breakEvenMonths === Infinity ? '∞' : result.breakEvenMonths.toFixed(1)}
                  </h4>
                  <p className="text-sm font-bold text-gray-400 mt-1">Months to Payback</p>
                </div>
                <div className="mt-4 w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full" style={{ width: result.breakEvenMonths < 24 ? `${(result.breakEvenMonths / 24) * 100}%` : '100%' }} />
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col justify-between">
                <span className="text-gray-400 text-xs font-black uppercase tracking-widest">Total Risk</span>
                <div className="mt-4">
                  <h4 className="text-4xl font-black text-gray-800">{currencySymbol}{(result.totalInitialCost * (data.riskFactor / 100)).toLocaleString()}</h4>
                  <p className="text-sm font-bold text-gray-400 mt-1">Capital Exposure</p>
                </div>
                <div className="flex gap-1 mt-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className={`h-1.5 flex-1 rounded-full ${i < (data.riskFactor / 10) ? 'bg-red-500' : 'bg-gray-100'}`} />
                  ))}
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                <h3 className="font-extrabold text-gray-800 mb-8 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" /> Cash Flow Burn (24m)
                </h3>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.cashFlow}>
                      <defs>
                        <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `${currencySymbol}${Math.abs(v) >= 1000 ? (v/1000).toFixed(0) + 'k' : v}`} />
                      <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                      <Area type="monotone" dataKey="balance" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                <h3 className="font-extrabold text-gray-800 mb-8 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-600" /> 5-Year Growth Forecast
                </h3>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.projections}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="year" fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `Year ${v}`} />
                      <YAxis fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{ fill: '#f8fafc' }} />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                        {result.projections.map((entry, index) => (
                          <Cell key={index} fill={entry.value > 0 ? '#10b981' : '#f43f5e'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* AI Analysis Tabbed Panel */}
            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden min-h-[400px]">
              <div className="border-b border-gray-100 bg-gray-50/50 p-6 flex justify-between items-center">
                <div className="flex gap-6">
                  {(['Summary', 'Insights', 'Strategies'] as const).map(t => (
                    <button 
                      key={t}
                      onClick={() => setActiveTab('analysis')}
                      className={`text-sm font-bold uppercase tracking-widest pb-1 transition-all border-b-2 ${activeTab === 'analysis' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-10">
                {!analysis && !loading ? (
                  <div className="flex flex-col items-center justify-center text-center py-20">
                    <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mb-6">
                      <RefreshCw className="w-10 h-10 text-gray-200" />
                    </div>
                    <h4 className="text-2xl font-black text-gray-800">Intelligence Awaiting</h4>
                    <p className="text-gray-400 max-w-sm mt-2 font-medium">Run the deep analysis to get an expert review of your investment model, risk profile, and growth potential.</p>
                  </div>
                ) : loading ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-20 h-20 border-4 border-blue-50 border-t-blue-600 rounded-full animate-spin mb-6" />
                    <p className="font-black text-gray-400 uppercase tracking-widest text-sm animate-pulse">Scanning Market Variables... {progress}%</p>
                  </div>
                ) : (
                  <div className="space-y-12 animate-in fade-in duration-700">
                    <div className="max-w-3xl">
                      <h3 className="text-3xl font-black text-gray-900 leading-tight mb-4">Strategic Overview</h3>
                      <p className="text-xl text-gray-600 leading-relaxed italic">"{analysis?.summary}"</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-gray-50">
                      <div>
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Expert Insights</h4>
                        <div className="space-y-4">
                          {analysis?.keyInsights.map((insight, i) => (
                            <div key={i} className="flex gap-4 group">
                              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 group-hover:bg-blue-600 transition-colors">
                                <span className="text-[10px] font-black text-blue-600 group-hover:text-white">{i + 1}</span>
                              </div>
                              <p className="text-gray-700 font-medium leading-snug">{insight}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Improvement Roadmaps</h4>
                        <div className="space-y-4">
                           {analysis?.improvementStrategies.map((strat, i) => (
                            <div key={i} className="flex gap-4 group">
                              <div className="w-2 h-2 rounded-full bg-indigo-200 mt-2.5 shrink-0 group-hover:bg-indigo-600 transition-colors" />
                              <p className="text-gray-700 font-medium leading-snug">{strat}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-indigo-900 p-8 rounded-[1.5rem] text-white flex flex-col md:flex-row gap-6 items-center">
                      <div className="bg-white/10 p-4 rounded-xl">
                        <BarChart3 className="w-10 h-10 text-indigo-200" />
                      </div>
                      <div>
                        <h5 className="text-xs font-black text-indigo-300 uppercase tracking-widest mb-1">Industry Benchmarking</h5>
                        <p className="text-lg font-medium text-white/90">{analysis?.benchmarking}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Floating Action Bar Mobile */}
      {view === 'app' && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] md:hidden bg-white/90 backdrop-blur-xl border border-gray-200 p-4 rounded-3xl shadow-2xl flex gap-4 z-[100]">
          <button 
            onClick={runDeepAnalysis}
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" /> {loading ? 'Analyzing...' : 'Analyze'}
          </button>
          <button onClick={saveToHistory} className="w-16 bg-white border border-gray-200 rounded-2xl flex items-center justify-center text-gray-500">
            <History className="w-5 h-5" />
          </button>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
        @media print {
          nav, aside, .floating-action-bar, button { display: none !important; }
          main { grid-template-columns: 1fr !important; }
          .xl\\:col-span-8 { grid-column: span 12 / span 12 !important; }
          body { background: white; }
        }
      `}</style>
    </div>
  );
};

export default App;
