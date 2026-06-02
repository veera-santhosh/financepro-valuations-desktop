import React, { useState, useMemo, useEffect } from 'react';
import { SectionCard, InputField, ResultBox } from '../ui/Shared';
import { useProject } from '../../context/ProjectContext';

export default function MAAccretionDilution() {
  const [acqEps, setAcqEps] = useState(5.00);
  const [acqShares, setAcqShares] = useState(1000);
  const [acqPrice, setAcqPrice] = useState(100);
  
  const [tgtEps, setTgtEps] = useState(2.00);
  const [tgtShares, setTgtShares] = useState(200);
  const [tgtPrice, setTgtPrice] = useState(30);
  
  const [premium, setPremium] = useState(20);
  const [cashMix, setCashMix] = useState(50);
  const [debtMix, setDebtMix] = useState(0); 
  const [interestYield, setInterestYield] = useState(3);
  const [costOfDebt, setCostOfDebt] = useState(6);
  const [taxRate, setTaxRate] = useState(21);
  const [synergies, setSynergies] = useState(20);

  const { registerModel, recordState } = useProject();

  const analysis = useMemo(() => {
    const acqNetIncome = acqEps * acqShares;
    const tgtNetIncome = tgtEps * tgtShares;
    
    const offerPrice = tgtPrice * (1 + premium/100);
    const dealSize = offerPrice * tgtShares;
    
    const stockMix = 100 - cashMix - debtMix;
    const cashUsed = dealSize * (cashMix/100);
    const debtIssued = dealSize * (debtMix/100);
    const stockIssuedVal = dealSize * (stockMix/100);
    const newShares = stockIssuedVal / acqPrice;
    
    const foregoneInterest = (cashUsed * (interestYield/100)) * (1 - taxRate/100);
    const newInterestExp = (debtIssued * (costOfDebt/100)) * (1 - taxRate/100);
    const afterTaxSynergies = synergies * (1 - taxRate/100);
    
    const pfNetIncome = acqNetIncome + tgtNetIncome - foregoneInterest - newInterestExp + afterTaxSynergies;
    const pfShares = Number(acqShares) + newShares;
    
    const pfEps = pfNetIncome / pfShares;
    const epsDiff = pfEps - acqEps;
    const epsDiffPct = (epsDiff / acqEps) * 100;
    
    return {
      dealSize,
      offerPrice,
      pfNetIncome,
      pfShares,
      pfEps,
      epsDiff,
      epsDiffPct,
      isAccretive: epsDiff > 0
    };
  }, [acqEps, acqShares, acqPrice, tgtEps, tgtShares, tgtPrice, premium, cashMix, debtMix, interestYield, costOfDebt, taxRate, synergies]);

  useEffect(() => {
    registerModel('mna', {
      getState: () => ({ acqEps, acqShares, acqPrice, tgtEps, tgtShares, tgtPrice, premium, cashMix, debtMix, interestYield, costOfDebt, taxRate, synergies }),
      setState: (state) => {
        setAcqEps(state.acqEps);
        setAcqShares(state.acqShares);
        setAcqPrice(state.acqPrice);
        setTgtEps(state.tgtEps);
        setTgtShares(state.tgtShares);
        setTgtPrice(state.tgtPrice);
        setPremium(state.premium);
        setCashMix(state.cashMix);
        setDebtMix(state.debtMix);
        setInterestYield(state.interestYield);
        setCostOfDebt(state.costOfDebt);
        setTaxRate(state.taxRate);
        setSynergies(state.synergies);
      },
      getCsv: () => {
        const header = "Metric,Value\n";
        const rows = [
          `Standalone_Acquirer_EPS,${acqEps}`,
          `Pro_Forma_EPS,${analysis.pfEps.toFixed(2)}`,
          `EPS_Impact_Pct,${analysis.epsDiffPct.toFixed(2)}`,
          `Offer_Price_Per_Share,${analysis.offerPrice.toFixed(2)}`,
          `Deal_Size_Millions,${analysis.dealSize.toFixed(2)}`
        ].join('\n');
        return header + rows;
      }
    });
  }, [acqEps, acqShares, acqPrice, tgtEps, tgtShares, tgtPrice, premium, cashMix, debtMix, interestYield, costOfDebt, taxRate, synergies, analysis, registerModel]);

  return (
    <div className="flex flex-col h-full bg-[#E4E3E0]">
      <div className="px-6 py-8 md:p-10 flex flex-col md:flex-row justify-between md:items-end border-b-2 border-[#141414] shrink-0">
        <div>
          <h2 className="text-[50px] md:text-[80px] leading-[0.8] font-black uppercase tracking-[-2px] md:tracking-[-4px] text-[#141414]">M&amp;A ACCRETION</h2>
          <p className="text-[12px] md:text-[14px] mt-4 tracking-[1px] font-medium uppercase text-black/70">EARNINGS IMPACT ANALYSIS</p>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row flex-1 min-h-0">
        <div className="w-full xl:w-[420px] p-6 border-r-0 xl:border-r-2 border-b-2 xl:border-b-0 border-[#141414] bg-[#D6D5D1] shrink-0 overflow-y-auto">
          <SectionCard title="Acquirer (A)">
            <InputField label="EPS" prefix="$" value={acqEps} onChange={setAcqEps} onBlur={recordState} />
            <InputField label="Shares" suffix="M" value={acqShares} min={0} onChange={setAcqShares} onBlur={recordState} />
            <InputField label="Share Price" prefix="$" value={acqPrice} min={0} onChange={setAcqPrice} onBlur={recordState} />
          </SectionCard>
          
          <SectionCard title="Target (T)">
            <InputField label="EPS" prefix="$" value={tgtEps} onChange={setTgtEps} onBlur={recordState} />
            <InputField label="Shares" suffix="M" value={tgtShares} min={0} onChange={setTgtShares} onBlur={recordState} />
            <InputField label="Share Price" prefix="$" value={tgtPrice} min={0} onChange={setTgtPrice} onBlur={recordState} />
          </SectionCard>

          <SectionCard title="Deal Strategy">
            <InputField label="Premium" suffix="%" value={premium} min={0} onChange={setPremium} onBlur={recordState} />
            <InputField label="Cash Mix" suffix="%" value={cashMix} min={0} max={100} onChange={setCashMix} onBlur={recordState} />
            <InputField label="Debt Mix" suffix="%" value={debtMix} min={0} max={100} onChange={setDebtMix} onBlur={recordState} />
            <InputField label="Synergies" prefix="$" value={synergies} onChange={setSynergies} onBlur={recordState} />
          </SectionCard>
        </div>

        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ResultBox 
              label="Pro Forma EPS" 
              value={`$${analysis.pfEps.toFixed(2)}`} 
            />
            <ResultBox 
              label={analysis.isAccretive ? "Accretion" : "Dilution"} 
              value={`${analysis.epsDiff > 0 ? '+' : ''}${analysis.epsDiffPct.toFixed(1)}%`} 
              isPositive={analysis.isAccretive} 
            />
          </div>

          <SectionCard title="Deal Anatomy" noPad>
            <div className="bg-white border-[2px] border-[#141414] p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-[10px] uppercase font-bold text-[#141414] mb-4 border-b border-black/10 pb-2">Acquisition Math</h4>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[13px] font-semibold">Offer per Share</span>
                  <span className="font-mono font-bold">${analysis.offerPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-t-[2px] border-[#141414] mt-2 pt-2">
                  <span className="text-[13px] font-black">Total Deal Size</span>
                  <span className="font-mono font-black">${analysis.dealSize.toFixed(1)}M</span>
                </div>
              </div>
              
              <div>
                <h4 className="text-[10px] uppercase font-bold text-[#141414] mb-4 border-b border-black/10 pb-2">PF Integration</h4>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[13px] font-semibold">PF Net Income</span>
                  <span className="font-mono font-bold">${analysis.pfNetIncome.toFixed(1)}M</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[13px] font-semibold">PF Shares Out.</span>
                  <span className="font-mono font-bold">{analysis.pfShares.toFixed(1)}M</span>
                </div>
                <div className="flex justify-between items-center py-2 border-t-[2px] border-[#141414] mt-2 pt-2 bg-black/5 px-2">
                  <span className="text-[13px] font-black">Standalone EPS</span>
                  <span className="font-mono font-black line-through text-black/50">${Number(acqEps).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
