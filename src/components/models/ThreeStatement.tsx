import React, { useState, useMemo, useEffect } from 'react';
import { SectionCard, InputField } from '../ui/Shared';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { useProject } from '../../context/ProjectContext';

export default function ThreeStatement() {
  const [baseRev, setBaseRev] = useState(100);
  const [revGrowth, setRevGrowth] = useState(10);
  const [cogsMargin, setCogsMargin] = useState(40);
  const [opexMargin, setOpexMargin] = useState(30);
  const [taxRate, setTaxRate] = useState(21);
  const { registerModel, recordState } = useProject();

  const forecast = useMemo(() => {
    let rev = baseRev;
    let data = [];
    
    for (let yr = 0; yr <= 5; yr++) {
      if (yr > 0) rev = rev * (1 + (revGrowth / 100));
      
      const cogs = rev * (cogsMargin / 100);
      const grossProfit = rev - cogs;
      const opex = rev * (opexMargin / 100);
      const ebitda = grossProfit - opex;
      const da = rev * 0.05; // 5% D&A assumption
      const ebit = ebitda - da;
      const taxes = Math.max(0, ebit * (taxRate / 100));
      const netIncome = ebit - taxes;

      data.push({
        year: yr === 0 ? 'Current' : `Year ${yr}`,
        revenue: rev,
        grossProfit,
        ebitda,
        netIncome
      });
    }
    return data;
  }, [baseRev, revGrowth, cogsMargin, opexMargin, taxRate]);

  useEffect(() => {
    registerModel('three-statement', {
      getState: () => ({ baseRev, revGrowth, cogsMargin, opexMargin, taxRate }),
      setState: (state) => {
        setBaseRev(state.baseRev);
        setRevGrowth(state.revGrowth);
        setCogsMargin(state.cogsMargin);
        setOpexMargin(state.opexMargin);
        setTaxRate(state.taxRate);
      },
      getCsv: () => {
        const header = "Year,Revenue,GrossProfit,EBITDA,NetIncome\n";
        const rows = forecast.map(f => `${f.year},${f.revenue.toFixed(2)},${f.grossProfit.toFixed(2)},${f.ebitda.toFixed(2)},${f.netIncome.toFixed(2)}`).join('\n');
        return header + rows;
      }
    });
  }, [baseRev, revGrowth, cogsMargin, opexMargin, taxRate, forecast, registerModel]);

  return (
    <div className="flex flex-col h-full bg-[#E4E3E0]">
      <div className="px-6 py-8 md:p-10 flex flex-col md:flex-row justify-between md:items-end border-b-2 border-[#141414] shrink-0">
        <div>
          <h2 className="text-[50px] md:text-[80px] leading-[0.8] font-black uppercase tracking-[-2px] md:tracking-[-4px] text-[#141414]">3-STATEMENT</h2>
          <p className="text-[12px] md:text-[14px] mt-4 tracking-[1px] font-medium uppercase text-black/70">INTEGRATED FORECAST</p>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row flex-1 min-h-0">
        <div className="w-full xl:w-[340px] p-6 border-r-0 xl:border-r-2 border-b-2 xl:border-b-0 border-[#141414] bg-[#D6D5D1] shrink-0 overflow-y-auto">
          <SectionCard title="Key Drivers">
            <InputField label="Base Revenue" prefix="$" value={baseRev} min={0} onChange={setBaseRev} onBlur={recordState} />
            <InputField label="Revenue CAGR" suffix="%" value={revGrowth} min={-100} max={100} onChange={setRevGrowth} onBlur={recordState} />
            <InputField label="COGS Margin" suffix="%" value={cogsMargin} min={0} max={100} onChange={setCogsMargin} onBlur={recordState} />
            <InputField label="OpEx Margin" suffix="%" value={opexMargin} min={0} max={100} onChange={setOpexMargin} onBlur={recordState} />
            <InputField label="Tax Rate" suffix="%" value={taxRate} min={0} max={100} onChange={setTaxRate} onBlur={recordState} />
          </SectionCard>
        </div>

        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          <SectionCard title="Income Statement Forecast" noPad>
            <div className="h-[250px] w-full border-[2px] border-[#141414] bg-white pt-5 pr-5 pb-0 pl-2 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={forecast}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" vertical={false} />
                  <XAxis dataKey="year" stroke="#141414" fontSize={10} tickLine={false} axisLine={false} fontFamily="Courier New" />
                  <YAxis stroke="#141414" fontSize={10} tickLine={false} axisLine={false} fontFamily="Courier New" tickFormatter={(v) => `$${v.toFixed(0)}`} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ backgroundColor: '#141414', borderColor: '#141414', borderRadius: '0', color: '#E4E3E0', fontFamily: 'Courier New' }} />
                  <Legend iconType="square" wrapperStyle={{ fontSize: '11px', fontFamily: 'Helvetica Neue', fontWeight: 'bold' }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#141414" />
                  <Bar dataKey="grossProfit" name="Gross Profit" fill="#555" />
                  <Bar dataKey="ebitda" name="EBITDA" fill="#888" />
                  <Bar dataKey="netIncome" name="Net Income" fill="#BBB" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="overflow-x-auto border-[2px] border-[#141414]">
              <table className="w-full text-right border-collapse">
                <thead className="bg-[#141414] text-white">
                  <tr>
                    <th className="p-3 font-serif italic text-left text-[11px] font-normal border-[1px] border-[#141414]">Metric</th>
                    {forecast.map(f => <th key={f.year} className="p-3 font-serif italic text-[11px] font-normal border-[1px] border-[#141414] whitespace-nowrap">{f.year}</th>)}
                  </tr>
                </thead>
                <tbody className="font-mono text-[13px] bg-white font-bold text-[#141414]">
                  <tr className="hover:bg-black/5 transition-colors">
                    <td className="p-3 text-left font-sans text-[#141414] border-[1px] border-[#141414]">Revenue</td>
                    {forecast.map(f => <td key={f.year} className="p-3 border-[1px] border-[#141414]">${f.revenue.toFixed(1)}</td>)}
                  </tr>
                  <tr className="hover:bg-black/5 transition-colors">
                    <td className="p-3 text-left font-sans text-[#141414] border-[1px] border-[#141414]">Gross Profit</td>
                    {forecast.map(f => <td key={f.year} className="p-3 border-[1px] border-[#141414]">${f.grossProfit.toFixed(1)}</td>)}
                  </tr>
                  <tr className="hover:bg-black/5 transition-colors">
                    <td className="p-3 text-left font-sans text-[#141414] border-[1px] border-[#141414]">EBITDA</td>
                    {forecast.map(f => <td key={f.year} className="p-3 border-[1px] border-[#141414]">${f.ebitda.toFixed(1)}</td>)}
                  </tr>
                  <tr className="hover:bg-black/5 transition-colors bg-black/5">
                    <td className="p-3 text-left font-sans border-[1px] border-[#141414]">Net Income</td>
                    {forecast.map(f => <td key={f.year} className="p-3 border-[1px] border-[#141414]">${f.netIncome.toFixed(1)}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
