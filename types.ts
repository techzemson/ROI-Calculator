
export interface ROIData {
  investment: number;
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
}

export interface ROIResult {
  profit: number;
  netProfit: number;
  roi: number;
  netRoi: number;
  breakEvenMonths: number;
  taxAmount: number;
  annualizedRoi: number;
}

export interface AIAnalysis {
  status: 'excellent' | 'good' | 'average' | 'poor';
  summary: string;
  keyInsights: string[];
  improvementStrategies: string[];
  benchmarking: string;
}
