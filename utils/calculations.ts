
import { ROIData, ROIResult } from "../types";

export const calculateROI = (data: ROIData): ROIResult => {
  const { investment, revenue, taxRate, recurringCost, period, opportunityCost, expenses, riskFactor } = data;
  
  // Sum up categorized expenses
  const additionalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalInitialCost = (investment + additionalExpenses) * (1 + riskFactor / 100);
  
  // Operating Costs (Annualized)
  const annualOperatingCost = period === 'Monthly' ? recurringCost * 12 : (period === 'Yearly' ? recurringCost : 0);
  const totalCostFirstYear = totalInitialCost + annualOperatingCost;
  
  const profit = revenue - totalCostFirstYear;
  const taxAmount = profit > 0 ? profit * (taxRate / 100) : 0;
  const netProfit = profit - taxAmount - (opportunityCost || 0);
  
  const roi = (profit / totalCostFirstYear) * 100;
  const netRoi = (netProfit / totalCostFirstYear) * 100;
  
  // Projections (5 Years)
  const projections = [];
  let currentVal = -totalInitialCost;
  const annualRevenue = period === 'Monthly' ? revenue * 12 : (period === 'Yearly' ? revenue : revenue);
  
  for (let i = 1; i <= 5; i++) {
    const yearProfit = annualRevenue - annualOperatingCost;
    const yearNet = yearProfit * (1 - taxRate / 100);
    currentVal += yearNet;
    projections.push({ year: i, value: currentVal });
  }

  // Cash Flow (Monthly for 24 months)
  const cashFlow = [];
  const monthlyRev = period === 'Monthly' ? revenue : (period === 'Yearly' ? revenue / 12 : revenue / 12);
  const monthlyCost = recurringCost;
  let runningBalance = -totalInitialCost;
  
  for (let m = 0; m <= 24; m++) {
    cashFlow.push({ month: m, balance: runningBalance });
    runningBalance += (monthlyRev - monthlyCost) * (1 - taxRate / 100);
  }

  // Break-even
  const monthlyNetMargin = (monthlyRev - monthlyCost) * (1 - taxRate / 100);
  const breakEvenMonths = monthlyNetMargin > 0 ? totalInitialCost / monthlyNetMargin : Infinity;
  
  const annualizedRoi = period === 'Monthly' ? roi * 12 : roi;

  return {
    totalInitialCost,
    profit,
    netProfit,
    roi,
    netRoi,
    breakEvenMonths,
    taxAmount,
    annualizedRoi,
    projections,
    cashFlow
  };
};
