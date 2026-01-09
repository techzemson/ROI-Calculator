
import { ROIData, ROIResult } from "../types";

export const calculateROI = (data: ROIData): ROIResult => {
  const { investment, revenue, taxRate, recurringCost, period, opportunityCost } = data;
  
  // Total Cost Adjustment
  const totalCost = investment + (period === 'Monthly' ? recurringCost * 12 : (period === 'Yearly' ? recurringCost : 0));
  const effectiveCost = totalCost + opportunityCost;
  
  const profit = revenue - totalCost;
  const taxAmount = profit > 0 ? profit * (taxRate / 100) : 0;
  const netProfit = profit - taxAmount;
  
  const roi = (profit / totalCost) * 100;
  const netRoi = (netProfit / totalCost) * 100;
  
  // Break-even (Estimated months)
  const monthlyRevenue = period === 'Monthly' ? revenue / 12 : (period === 'Yearly' ? revenue / 12 : revenue);
  const breakEvenMonths = monthlyRevenue > 0 ? totalCost / monthlyRevenue : Infinity;
  
  // Annualized ROI (simple estimation)
  const annualizedRoi = period === 'Monthly' ? roi * 12 : roi;

  return {
    profit,
    netProfit,
    roi,
    netRoi,
    breakEvenMonths,
    taxAmount,
    annualizedRoi
  };
};
