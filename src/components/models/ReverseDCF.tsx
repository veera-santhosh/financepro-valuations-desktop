import React, { useState, useMemo, useEffect } from 'react';
import { SectionCard, InputField, ResultBox } from '../ui/Shared';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useProject } from '../../context/ProjectContext';

export default function ReverseDCF() {
  const [currentValue, setCurrentValue] = useState(150);
  const [sharesOut, setSharesOut] = useState(100);
  const [wacc, setWacc] = useState(9.5);
  const [terminalGrowth, setTerminalGrowth] = useState(2.5);
  const [fcfMargin, setFcfMargin] = useState(15);
  
  const { registerModel, recordState } = useProject();

  const analysis = useMemo(() => {
    const marketCap = currentValue * sharesOut;
    const discountFactor = wacc / 100 - terminalGrowth / 100;
    const impliedNextYearFCF = marketCap * discountFactor;
    
    const impliedRevenue = impliedNextYearFCF / (fcfMargin / 100);
    
    const data = [];
    let currentRev = impliedRevenue;
    for(let i=0; i<=10; i++) {
        data.push({
            year: `Year ${i}`,
            impliedFCF: currentRev * (fcfMargin/100),
            impliedRev: currentRev
        });
        currentRev *= (1 + (terminalGrowth/100) + 0.05); // Simulated required growth curve
    }

    return { marketCap, impliedNextYearFCF, impliedRevenue, data };
  }, [currentValue, sharesOut, wacc, terminalGrowth, fcfMargin]);

  useEffect(() => {
    registerModel('reverse-dcf', {
      getState: () => ({ currentValue, sharesOut, wacc, terminalGrowth, fcfMargin }),
      setState: (state) => {
        setCurrentValue(state.currentValue);
        setSharesOut(state.sharesOut);
        setWacc(state.wacc);
        setTerminalGrowth(state.terminalGrowth);
        setFcfMargin(state.fcfMargin);
      },
      getCsv: () => {
        const header = "Year,Implied_FCF_Millions,Implied_Rev_Millions\n";
        const rows = analysis.data.map(d => `${d.year},${d.impliedFCF.toFixed(2)},${d.impliedRev.toFixed(2)}`).join('\n');
        return header + rows;
      }
    });
  }, [currentValue, sharesOut, wacc, terminalGrowth, fcfMargin, analysis, registerModel]);

  const sensitivityBlock = useMemo(() => {
    const waccs = [wacc - 2, wacc - 1, wacc, wacc + 1, wacc + 2];
    const tgs = [terminalGrowth - 1, terminalGrowth - 0.5, terminalGrowth, terminalGrowth + 0.5, terminalGrowth + 1];
    
    // Hold Implied Rev constant, recalculate PV to get Share Price
    // Or simpler: Implied Rev is fixed. Calculate theoretical Market Cap based on these new WACC/TGs and divide by shares
    const nextYearFCF = analysis.impliedNextYearFCF;
    const table: React.ReactNode[] = [];
    
    // Header row
    const headers = [<th key="tg-h" className="p-2 border border-[#333] bg-[#E4E3E0] text-[10px]">WACC \ TG</th>];
    tgs.forEach(g => {
        headers.push(<th key={`tg-${g}`} className="p-2 border border-[#333] bg-[#E4E3E0] text-[10px]">{g.toFixed(1)}%</th>);
    });
    table.push(<tr key="header">{headers}</tr>);
    
    // Rows
    waccs.forEach(w => {
       const row = [<td key={`wacc-h-${w}`} className="p-2 border border-[#333] font-bold bg-[#E4E3E0] text-[10px] text-center">{w.toFixed(1)}%</td>];
       tgs.forEach(g => {
           // Valuation given constant next year FCF: TV = FCF / (W - G)
           // So Market Cap = FCF / (W - G)
           const discountFactor = (w / 100) - (g / 100);
           const impliedCap = nextYearFCF / discountFactor;
           const impliedPrice = impliedCap / sharesOut;
           
           row.push(<td key={`cell-${w}-${g}`} className="p-2 border border-[#333] font-mono text-[11px] text-center bg-white text-[#141414]">${impliedPrice.toFixed(2)}</td>);
       });
       table.push(<tr key={`wacc-${w}`}>{row}</tr>);
    });
    
    return (
       <div className="mt-8 border-[2px] border-[#141414] p-4 bg-white/40 overflow-x-auto">
         <div className="text-[10px] uppercase tracking-[1px] mb-4 font-bold text-[#141414]">Sensitivity Table: Implied Share Price</div>
         <table className="w-full border-collapse">
            <tbody>
              {table}
            </tbody>
         </table>
       </div>
    );
  }, [wacc, terminalGrowth, sharesOut, analysis.impliedNextYearFCF]);

  return (
    <div className="flex flex-col h-full bg-[#E4E3E0]">
      <div className="px-6 py-8 md:p-10 flex flex-col md:flex-row justify-between md:items-end border-b-2 border-[#141414] shrink-0">
        <div>
          <h2 className="text-[50px] md:text-[80px] leading-[0.8] font-black uppercase tracking-[-2px] md:tracking-[-4px] text-[#141414]">REVERSE DCF</h2>
          <p className="text-[12px] md:text-[14px] mt-4 tracking-[1px] font-medium uppercase text-black/70">MARKET EXPECTATIONS & IMPLIED GROWTH</p>
        </div>
        <div className="mt-6 md:mt-0 md:text-right">
          <div className="font-serif italic text-[14px] mb-2 text-[#141414]">Current Market Value</div>
          <div className="font-mono text-[24px] font-bold text-[#141414]">${(analysis.marketCap).toLocaleString()}M</div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row flex-1 min-h-0">
        <div className="w-full md:w-[340px] p-6 border-r-0 md:border-r-2 border-b-2 md:border-b-0 border-[#141414] bg-[#D6D5D1] shrink-0 overflow-y-auto">
          <SectionCard title="Model Drivers">
            <InputField label="Share Price" prefix="$" value={currentValue} min={0} onChange={setCurrentValue} onBlur={recordState} />
            <InputField label="Shares Out" suffix="M" value={sharesOut} min={0} onChange={setSharesOut} onBlur={recordState} />
            <InputField label="WACC (%)" suffix="%" value={wacc} min={0} max={100} onChange={setWacc} onBlur={recordState} />
            <InputField label="Term. Growth" suffix="%" value={terminalGrowth} min={-100} max={100} onChange={setTerminalGrowth} onBlur={recordState} />
            <InputField label="FCF Margin" suffix="%" value={fcfMargin} min={-1000} max={100} onChange={setFcfMargin} onBlur={recordState} />
            <div className="mt-8">
               <div className="font-serif italic text-[12px] opacity-60 text-[#141414]">Ensure margin assumptions reflect realistic long-term operating targets.</div>
            </div>
          </SectionCard>
        </div>

        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          <SectionCard title="Implied Output" noPad>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              <ResultBox label="Req. Year 1 FCF" value={`$${(analysis.impliedNextYearFCF).toFixed(1)}M`} />
              <ResultBox label="Req. Year 1 Rev" value={`$${(analysis.impliedRevenue).toFixed(1)}M`} />
            </div>

            <div className="h-[300px] w-full border-[2px] border-[#141414] p-4 bg-white/40 mb-6">
              <div className="text-[10px] uppercase tracking-[1px] mb-2 font-bold text-[#141414]">Implied FCF Trajectory</div>
              <ResponsiveContainer width="100%" height="90%">
                <LineChart data={analysis.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" vertical={false} />
                  <XAxis dataKey="year" stroke="#141414" fontSize={10} tickLine={false} axisLine={false} fontFamily="Courier New" />
                  <YAxis stroke="#141414" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v.toFixed(0)}M`} fontFamily="Courier New" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#141414', borderColor: '#141414', borderRadius: '0', color: '#E4E3E0' }}
                    itemStyle={{ color: '#E4E3E0', fontFamily: 'Courier New', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="impliedFCF" name="Required FCF" stroke="#141414" strokeWidth={3} dot={{ fill: '#141414', strokeWidth: 0, r: 4 }} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            <div className="mt-auto border-l-[4px] border-[#141414] pl-5 py-1">
              <div className="font-serif italic text-[14px] text-[#141414]">Analysis Summary</div>
              <p className="text-[13px] leading-[1.5] mt-2 font-medium text-[#141414]">
                At a current valuation of ${(analysis.marketCap / 1000).toFixed(2)}B and a discount rate of {wacc}%, 
                the market is pricing in exactly ${analysis.impliedNextYearFCF.toFixed(1)}M in Free Cash Flow for the next twelve months.
                With a {fcfMargin}% margin, the company must generate ${analysis.impliedRevenue.toFixed(1)}M in revenue.
              </p>
            </div>
            
            {sensitivityBlock}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
