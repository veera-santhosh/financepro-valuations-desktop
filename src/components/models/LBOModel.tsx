import React, { useState, useMemo, useEffect } from 'react';
import { SectionCard, InputField, ResultBox } from '../ui/Shared';
import { useProject } from '../../context/ProjectContext';

export default function LBOModel() {
  const [ebitda, setEbitda] = useState(100);
  const [entryMultiple, setEntryMultiple] = useState(10);
  const [debtRatio, setDebtRatio] = useState(60);
  const [interestRate, setInterestRate] = useState(8);
  const [holdPeriod, setHoldPeriod] = useState(5);
  const [exitMultiple, setExitMultiple] = useState(10);
  const { registerModel, recordState } = useProject();
  
  const analysis = useMemo(() => {
    const purchasePrice = ebitda * entryMultiple;
    const initialDebt = purchasePrice * (debtRatio / 100);
    const initialEquity = purchasePrice - initialDebt;
    
    let currentDebt = initialDebt;
    let currentEbitda = Number(ebitda);
    
    for(let yr = 1; yr <= holdPeriod; yr++) {
      const interest = currentDebt * (interestRate / 100);
      const fcf = currentEbitda - interest;
      currentDebt = Math.max(0, currentDebt - (fcf * 0.75));
      currentEbitda *= 1.05;
    }
    
    const exitEV = currentEbitda * exitMultiple;
    const exitEquity = exitEV - currentDebt;
    
    const moic = exitEquity / initialEquity;
    const irr = (Math.pow(exitEquity / initialEquity, 1 / holdPeriod) - 1) * 100;
    
    return {
      purchasePrice,
      initialEquity,
      initialDebt,
      exitEV,
      exitEquity,
      moic,
      irr
    };
  }, [ebitda, entryMultiple, debtRatio, interestRate, holdPeriod, exitMultiple]);

  useEffect(() => {
    registerModel('lbo', {
      getState: () => ({ ebitda, entryMultiple, debtRatio, interestRate, holdPeriod, exitMultiple }),
      setState: (state) => {
        setEbitda(state.ebitda);
        setEntryMultiple(state.entryMultiple);
        setDebtRatio(state.debtRatio);
        setInterestRate(state.interestRate);
        setHoldPeriod(state.holdPeriod);
        setExitMultiple(state.exitMultiple);
      },
      getCsv: () => {
        const header = "Metric,Value\n";
        const rows = [
          `Target_EBITDA,${ebitda}`,
          `Entry_Multiple,${entryMultiple}`,
          `Purchase_Price,${analysis.purchasePrice.toFixed(2)}`,
          `Initial_Debt,${analysis.initialDebt.toFixed(2)}`,
          `Initial_Equity,${analysis.initialEquity.toFixed(2)}`,
          `Exit_EV,${analysis.exitEV.toFixed(2)}`,
          `Exit_Equity,${analysis.exitEquity.toFixed(2)}`,
          `MOIC,${analysis.moic.toFixed(2)}`,
          `IRR_Pct,${analysis.irr.toFixed(2)}`
        ].join('\n');
        return header + rows;
      }
    });
  }, [ebitda, entryMultiple, debtRatio, interestRate, holdPeriod, exitMultiple, analysis, registerModel]);

  return (
    <div className="flex flex-col h-full bg-[#E4E3E0]">
      <div className="px-6 py-8 md:p-10 flex flex-col md:flex-row justify-between md:items-end border-b-2 border-[#141414] shrink-0">
        <div>
          <h2 className="text-[50px] md:text-[80px] leading-[0.8] font-black uppercase tracking-[-2px] md:tracking-[-4px] text-[#141414]">LBO BUYOUT</h2>
          <p className="text-[12px] md:text-[14px] mt-4 tracking-[1px] font-medium uppercase text-black/70">LEVERAGED RETURNS ANALYSIS</p>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row flex-1 min-h-0">
        <div className="w-full xl:w-[340px] p-6 border-r-0 xl:border-r-2 border-b-2 xl:border-b-0 border-[#141414] bg-[#D6D5D1] shrink-0 overflow-y-auto">
          <SectionCard title="Sources & Uses">
            <InputField label="Target EBITDA" prefix="$" value={ebitda} min={0} onChange={setEbitda} onBlur={recordState} />
            <InputField label="Entry Multiple" suffix="x" value={entryMultiple} min={0} onChange={setEntryMultiple} onBlur={recordState} />
            <InputField label="Debt Funding" suffix="%" value={debtRatio} min={0} max={100} onChange={setDebtRatio} onBlur={recordState} />
            <InputField label="Cost of Debt" suffix="%" value={interestRate} min={0} max={100} onChange={setInterestRate} onBlur={recordState} />
            <InputField label="Hold Period" suffix="Yrs" value={holdPeriod} min={0} onChange={setHoldPeriod} onBlur={recordState} />
            <InputField label="Exit Multiple" suffix="x" value={exitMultiple} min={0} onChange={setExitMultiple} onBlur={recordState} />
          </SectionCard>
        </div>

        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ResultBox label="Target IRR" value={`${analysis.irr.toFixed(1)}%`} isPositive={analysis.irr > 0} />
            <ResultBox label="Target MOIC" value={`${analysis.moic.toFixed(2)}x`} isPositive={analysis.moic > 1} />
          </div>

          <SectionCard title="Transaction Summary" noPad>
            <div className="bg-white border-[2px] border-[#141414] p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-[10px] uppercase font-bold text-[#141414] mb-4 border-b border-black/10 pb-2">Entry (Year 0)</h4>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[13px] font-semibold">Enterprise Value</span>
                  <span className="font-mono font-bold">${analysis.purchasePrice.toFixed(1)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[13px] font-semibold text-red-700">Initial Debt</span>
                  <span className="font-mono font-bold text-red-700">${analysis.initialDebt.toFixed(1)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-t-[2px] border-[#141414] mt-2 pt-2">
                  <span className="text-[13px] font-black">Sponsor Equity</span>
                  <span className="font-mono font-black">${analysis.initialEquity.toFixed(1)}</span>
                </div>
              </div>
              
              <div>
                <h4 className="text-[10px] uppercase font-bold text-[#141414] mb-4 border-b border-black/10 pb-2">Exit (Year {holdPeriod})</h4>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[13px] font-semibold">Exit EV</span>
                  <span className="font-mono font-bold">${analysis.exitEV.toFixed(1)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[13px] font-semibold text-red-700">Remaining Debt</span>
                  <span className="font-mono font-bold text-red-700">${(analysis.exitEV - analysis.exitEquity).toFixed(1)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-t-[2px] border-[#141414] mt-2 pt-2">
                  <span className="text-[13px] font-black">Exit Equity</span>
                  <span className="font-mono font-black">${analysis.exitEquity.toFixed(1)}</span>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
