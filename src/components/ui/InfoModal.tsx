import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { X } from 'lucide-react';

const INFO_CONTENT: Record<string, { title: string, content: React.ReactNode }> = {
  'reverse-dcf': {
    title: 'Reverse DCF',
    content: (
       <div className="space-y-4">
         <p>The Reverse DCF model works backward from the current share price to determine the implied growth rates or future cash flows required to justify that price.</p>
         <h4 className="font-bold border-b border-[#333] pb-1 uppercase text-xs">Formulas</h4>
         <ul className="text-sm space-y-2 font-mono">
           <li>Market Cap = Current Value * Shares Outstanding</li>
           <li>Discount Factor = 1 / (1 + WACC)^n</li>
           <li>Terminal Value = (FCFn * (1 + TG)) / (WACC - TG)</li>
           <li>Present Value = PV(FCFs) + PV(Terminal Value)</li>
         </ul>
       </div>
    )
  },
  'comparables': {
    title: 'Comparable Analysis',
    content: (
       <div className="space-y-4">
         <p>Comparable Company Analysis evaluates a company's value using the metrics of other businesses of similar size in the same industry.</p>
         <h4 className="font-bold border-b border-[#333] pb-1 uppercase text-xs">Formulas</h4>
         <ul className="text-sm space-y-2 font-mono">
           <li>Market Cap = Price * Shares</li>
           <li>Enterprise Value (EV) = Market Cap + Net Debt</li>
           <li>P/E Ratio = Price / EPS</li>
           <li>EV / Revenue = EV / Revenue</li>
           <li>EV / EBITDA = EV / EBITDA</li>
         </ul>
       </div>
    )
  },
  'three-statement': {
    title: 'Three Statement Forecast',
    content: (
       <div className="space-y-4">
         <p>Links the income statement, balance sheet, and cash flow statement into one connected dynamic financial model.</p>
         <h4 className="font-bold border-b border-[#333] pb-1 uppercase text-xs">Formulas</h4>
         <ul className="text-sm space-y-2 font-mono">
           <li>Revenue = Prev Revenue * (1 + Growth Rate)</li>
           <li>Gross Profit = Revenue * (1 - COGS Margin)</li>
           <li>EBITDA = Gross Profit - (Revenue * OPEX Margin)</li>
           <li>Net Income = EBITDA * (1 - Tax Rate)</li>
         </ul>
       </div>
    )
  },
  'lbo': {
    title: 'LBO Outline',
    content: (
       <div className="space-y-4">
         <p>Evaluates the returns of acquiring a company using a significant amount of borrowed money (bonds or loans) to meet the cost of acquisition.</p>
         <h4 className="font-bold border-b border-[#333] pb-1 uppercase text-xs">Formulas</h4>
         <ul className="text-sm space-y-2 font-mono">
           <li>Purchase Price = EBITDA * Entry Multiple</li>
           <li>Initial Debt = Purchase Price * Debt Ratio</li>
           <li>Exit EV = (EBITDA * Growth) * Exit Multiple</li>
           <li>MOIC = Exit Equity / Initial Equity</li>
           <li>IRR = (MOIC ^ (1 / Hold Period)) - 1</li>
         </ul>
       </div>
    )
  },
  'mna': {
    title: 'M&A Accretion/Dilution',
    content: (
       <div className="space-y-4">
         <p>Assesses the impact of an acquisition on the acquirer's Earnings Per Share (EPS), determining if the deal is accretive (increases EPS) or dilutive (decreases EPS).</p>
         <h4 className="font-bold border-b border-[#333] pb-1 uppercase text-xs">Formulas</h4>
         <ul className="text-sm space-y-2 font-mono">
           <li>Deal Size = Target Shares * Target Price * (1 + Premium)</li>
           <li>Acquired Net Income = Target Net Income + Synergies - Interest Exp + Interest Inc</li>
           <li>Pro Forma EPS = Pro Forma Net Income / Pro Forma Shares</li>
         </ul>
       </div>
    )
  },
  'portfolio-risk': {
    title: 'Portfolio Return vs Risk',
    content: (
       <div className="space-y-4">
         <p>Maps the efficient frontier of a 2-asset portfolio, plotting expected returns against standard deviation (risk) at different weight distributions.</p>
         <h4 className="font-bold border-b border-[#333] pb-1 uppercase text-xs">Formulas</h4>
         <ul className="text-sm space-y-2 font-mono">
           <li>Port Return = (wA * E(A)) + (wB * E(B))</li>
           <li>Port Variance = (wA^2 * VarA) + (wB^2 * VarB) + (2*wA*wB * Corr * SD_A * SD_B)</li>
           <li>Sharpe Ratio = Port Return / Port SD (assuming 0% risk-free rate)</li>
         </ul>
       </div>
    )
  },
  'monte-carlo': {
    title: 'Monte Carlo Options',
    content: (
       <div className="space-y-4">
         <p>Simulates possible future price paths of a financial asset using a random walk concept based on Brownian motion.</p>
         <h4 className="font-bold border-b border-[#333] pb-1 uppercase text-xs">Formulas</h4>
         <ul className="text-sm space-y-2 font-mono">
           <li>Daily Drift = (Annual Drift / 100) / 252</li>
           <li>Daily Volatility = (Annual Vol / 100) / sqrt(252)</li>
           <li>dPrice = Price * ((Drift - 0.5 * Vol^2) + Vol * Z)</li>
           <li><i>Where Z is a standard normal random variable.</i></li>
         </ul>
       </div>
    )
  }
};

export const InfoModal = () => {
  const { isInfoOpen, setInfoOpen, activeModelId } = useProject();

  if (!isInfoOpen) return null;

  const content = INFO_CONTENT[activeModelId] || { title: 'Information', content: <p>No specific formulas found for this module.</p> };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 print:hidden backdrop-blur-sm p-4">
      <div className="bg-[#1F1F1F] text-[#E4E3E0] w-full max-w-lg border-[2px] border-[#333] shadow-2xl relative">
        <button 
          onClick={() => setInfoOpen(false)}
          className="absolute top-4 right-4 text-[#888] hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
        <div className="p-6">
          <h2 className="text-xl font-bold uppercase tracking-tight mb-6 flex items-center">
             <span className="text-indigo-400 mr-3">ℹ</span>
             {content.title}
          </h2>
          <div className="text-[#CCC] leading-relaxed">
            {content.content}
          </div>
        </div>
      </div>
    </div>
  );
};
