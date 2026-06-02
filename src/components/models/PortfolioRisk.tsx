import React, { useState, useEffect } from 'react';
import { SectionCard, InputField, ResultBox } from '../ui/Shared';
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { useProject } from '../../context/ProjectContext';

const generateFrontier = (assetA: number, assetB: number, volA: number, volB: number, corr: number) => {
  const points = [];
  for(let w = 0; w <= 1; w += 0.05) {
    const wB = 1 - w;
    const expRet = (w * assetA) + (wB * assetB);
    const wAval = w * (volA/100);
    const wBval = wB * (volB/100);
    const variance = (wAval * wAval) + (wBval * wBval) + (2 * w * wB * wAval * wBval * corr);
    const stdDev = Math.sqrt(variance) * 100;
    const sharpe = (expRet - 2) / stdDev; 
    
    points.push({ wA: w, return: expRet, risk: stdDev, sharpe });
  }
  return points;
};

export default function PortfolioRisk() {
  const [retA, setRetA] = useState(10);
  const [volA, setVolA] = useState(15);
  const [retB, setRetB] = useState(6);
  const [volB, setVolB] = useState(8);
  const [correlation, setCorrelation] = useState(0.2); 
  const { registerModel, recordState } = useProject();
  
  const frontier = generateFrontier(retA, retB, volA, volB, correlation);
  const optimal = frontier.reduce((prev, current) => (prev.sharpe > current.sharpe) ? prev : current);

  useEffect(() => {
    registerModel('portfolio-risk', {
      getState: () => ({ retA, volA, retB, volB, correlation }),
      setState: (state) => {
        setRetA(state.retA);
        setVolA(state.volA);
        setRetB(state.retB);
        setVolB(state.volB);
        setCorrelation(state.correlation);
      },
      getCsv: () => {
        const header = "Weight_A_Pct,Expected_Return_Pct,Risk_StdDev_Pct,Sharpe_Ratio\n";
        const rows = frontier.map(p => `${(p.wA*100).toFixed(0)},${p.return.toFixed(2)},${p.risk.toFixed(2)},${p.sharpe.toFixed(2)}`).join('\n');
        return header + rows;
      }
    });
  }, [retA, volA, retB, volB, correlation, frontier, registerModel]);

  return (
    <div className="flex flex-col h-full bg-[#E4E3E0]">
      <div className="px-6 py-8 md:p-10 flex flex-col md:flex-row justify-between md:items-end border-b-2 border-[#141414] shrink-0">
        <div>
          <h2 className="text-[50px] md:text-[80px] leading-[0.8] font-black uppercase tracking-[-2px] md:tracking-[-4px] text-[#141414]">PORTFOLIO RISK</h2>
          <p className="text-[12px] md:text-[14px] mt-4 tracking-[1px] font-medium uppercase text-black/70">EFFICIENT FRONTIER</p>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row flex-1 min-h-0">
        <div className="w-full xl:w-[340px] p-6 border-r-0 xl:border-r-2 border-b-2 xl:border-b-0 border-[#141414] bg-[#D6D5D1] shrink-0 overflow-y-auto">
          <SectionCard title="Asset A (Equities)">
            <InputField label="Exp. Return" suffix="%" value={retA} onChange={setRetA} onBlur={recordState} />
            <InputField label="Volatility" suffix="%" value={volA} min={0} onChange={setVolA} onBlur={recordState} />
          </SectionCard>
          
          <SectionCard title="Asset B (Bonds)">
            <InputField label="Exp. Return" suffix="%" value={retB} onChange={setRetB} onBlur={recordState} />
            <InputField label="Volatility" suffix="%" value={volB} min={0} onChange={setVolB} onBlur={recordState} />
          </SectionCard>
          
          <SectionCard title="Market Params">
            <InputField label="Correlation" value={correlation} min={-1} max={1} onChange={setCorrelation} step="0.1" onBlur={recordState} />
          </SectionCard>
        </div>

        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <ResultBox label="Max Sharpe Ratio" value={optimal.sharpe.toFixed(2)} />
            <ResultBox label="Optimal Return" value={`${optimal.return.toFixed(2)}%`} />
            <ResultBox label="Optimal Risk" value={`${optimal.risk.toFixed(2)}%`} isPositive={false} />
          </div>

          <SectionCard title="Efficient Frontier" className="flex-1 flex flex-col" noPad>
            <div className="h-[400px] w-full border-[2px] border-[#141414] p-4 bg-white/40">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                  <XAxis type="number" dataKey="risk" name="Risk (Std Dev %)" stroke="#141414" domain={['auto', 'auto']} tickFormatter={(v) => `${v.toFixed(1)}%`} fontFamily="Courier New" />
                  <YAxis type="number" dataKey="return" name="Return %" stroke="#141414" domain={['auto', 'auto']} tickFormatter={(v) => `${v.toFixed(1)}%`} fontFamily="Courier New" width={40} />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }} 
                    contentStyle={{ backgroundColor: '#141414', borderColor: '#141414', borderRadius: '0', color: '#E4E3E0', fontFamily: 'Courier New' }}
                    formatter={(value: any, name: string) => [`${value.toFixed(2)}%`, name]}
                  />
                  <Scatter name="Portfolios" data={frontier}>
                    {frontier.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.sharpe === optimal.sharpe ? '#141414' : '#888'} 
                        r={entry.sharpe === optimal.sharpe ? 8 : 4} 
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
