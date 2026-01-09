
export interface ExpenseCategory {
  id: string;
  name: string;
  amount: number;
}

export interface ROIData {
  id: string;
  investment: number;
  expenses: ExpenseCategory[];
  revenue: number;
  context: string;
  period: string;
  currency: string;
  taxRate: number;
  recurringCost: number;
  inflationRate: number;
  opportunityCost: number;
  scenario: 'realistic' | 'optimistic' | 'pessimistic';
  industry: string;
  riskFactor: number;
  clv?: number; // Customer Lifetime Value for specific industries
  cac?: number; // Customer Acquisition Cost
}

export interface ROIResult {
  totalInitialCost: number;
  profit: number;
  netProfit: number;
  roi: number;
  netRoi: number;
  breakEvenMonths: number;
  taxAmount: number;
  annualizedRoi: number;
  projections: { year: number; value: number }[];
  cashFlow: { month: number; balance: number }[];
}

export interface AIAnalysis {
  status: 'excellent' | 'good' | 'average' | 'poor';
  summary: string;
  keyInsights: string[];
  improvementStrategies: string[];
  benchmarking: string;
}

export interface SavedCalculation {
  id: string;
  name: string;
  timestamp: number;
  data: ROIData;
  result: ROIResult;
}
