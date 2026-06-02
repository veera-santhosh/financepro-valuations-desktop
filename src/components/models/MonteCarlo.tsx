import React, { useState, useMemo, useEffect } from 'react';
import { SectionCard, InputField, ResultBox } from '../ui/Shared';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useProject } from '../../context/ProjectContext';

const SIMULATIONS = 20; // Kept small for browser performance, real would be 1000+
const DAYS = 252; // Trade days in a year

export default function MonteCarlo() {
  const [startPrice, setStartPrice] = useState(100);
  const [drift, setDrift] = useState(8); // annual %
  const [volatility, setVolatility] = useState(20); // annual %
  const { registerModel, recordState } = useProject();

  const simulationData = useMemo(() => {
    const dailyDrift = (drift / 100) / DAYS;
    const dailyVol = (volatility / 100) / Math.sqrt(DAYS);
    
    // Normal distribution box-muller transform
    const randn = () => {
      let u = 0, v = 0;
      while(u === 0) u = Math.random();
      while(v === 0) v = Math.random();
      return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    };

    const paths: any[] = [];
    const finalPrices: number[] = [];

    for (let day = 0; day <= DAYS; day++) {
      paths.push({ day });
    }

    for (let sim = 0; sim < SIMULATIONS; sim++) {
      let currentPrice = Number(startPrice);
      paths[0][`sim${sim}`] = currentPrice;
      
      for (let day = 1; day <= DAYS; day++) {
        const shock = dailyVol * randn();
        currentPrice = currentPrice * Math.exp(dailyDrift - (0.5 * dailyVol * dailyVol) + shock);
        paths[day][`sim${sim}`] = currentPrice;
      }
      finalPrices.push(currentPrice);
    }
    
    // Stats
    finalPrices.sort((a,b) => a - b);
    const mean = finalPrices.reduce((a,b)=>a+b, 0) / SIMULATIONS;
    const p5 = finalPrices[Math.floor(SIMULATIONS * 0.05)];
    const p95 = finalPrices[Math.floor(SIMULATIONS * 0.95)];

    return { paths, mean, p5, p95 };
  }, [startPrice, drift, volatility]);

  useEffect(() => {
    registerModel('monte-carlo', {
      getState: () => ({ startPrice, drift, volatility }),
      setState: (state) => {
        setStartPrice(state.startPrice);
        setDrift(state.drift);
        setVolatility(state.volatility);
      },
      getCsv: () => {
        const header = "Day," + Array.from({length: SIMULATIONS}).map((_, i) => `Sim_${i}`).join(',') + "\n";
        const rows = simulationData.paths.map(p => {
            let row = [p.day];
            for(let i=0; i<SIMULATIONS; i++) {
                row.push(p[`sim${i}`].toFixed(2));
            }
            return row.join(',');
        }).join('\n');
        return header + rows;
      }
    });
  }, [startPrice, drift, volatility, simulationData, registerModel]);

  return (
    <div className="flex flex-col h-full bg-[#E4E3E0]">
      <div className="px-6 py-8 md:p-10 flex flex-col md:flex-row justify-between md:items-end border-b-2 border-[#141414] shrink-0">
        <div>
          <h2 className="text-[50px] md:text-[80px] leading-[0.8] font-black uppercase tracking-[-2px] md:tracking-[-4px] text-[#141414]">MONTE CARLO</h2>
          <p className="text-[12px] md:text-[14px] mt-4 tracking-[1px] font-medium uppercase text-black/70">SCENARIO PROBABILITIES</p>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row flex-1 min-h-0">
        <div className="w-full xl:w-[340px] p-6 border-r-0 xl:border-r-2 border-b-2 xl:border-b-0 border-[#141414] bg-[#D6D5D1] shrink-0 overflow-y-auto">
          <SectionCard title="GBM Parameters">
            <InputField label="Start Price" prefix="$" value={startPrice} min={0} onChange={setStartPrice} onBlur={recordState} />
            <InputField label="Drift (μ)" suffix="%" value={drift} min={-100} max={100} onChange={setDrift} onBlur={recordState} />
            <InputField label="Volatility (σ)" suffix="%" value={volatility} min={0} max={1000} onChange={setVolatility} onBlur={recordState} />
            <div className="mt-8 font-serif italic text-[12px] opacity-60 text-[#141414]">
               N={SIMULATIONS} paths over 252d simulation.
            </div>
          </SectionCard>
          
          <div className="space-y-4">
            <ResultBox label="Mean Outcome" value={`$${simulationData.mean.toFixed(2)}`} />
            <ResultBox label="p95 (Upside)" value={`$${simulationData.p95.toFixed(2)}`} isPositive={true} />
            <ResultBox label="p5 (Downside)" value={`$${simulationData.p5.toFixed(2)}`} isPositive={false} />
          </div>
        </div>

        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          <SectionCard title="Simulated Price Trajectories" className="flex-1 flex flex-col" noPad>
            <div className="flex-1 w-full border-[2px] border-[#141414] p-4 bg-white/40 h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={simulationData.paths} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" vertical={false} />
                  <XAxis dataKey="day" stroke="#141414" fontSize={10} tickLine={false} tickFormatter={(v)=>`${v}d`} fontFamily="Courier New" />
                  <YAxis stroke="#141414" fontSize={10} tickLine={false} domain={['auto', 'auto']} tickFormatter={(v)=>`$${v.toFixed(0)}`} fontFamily="Courier New" width={40} />
                  {Array.from({length: SIMULATIONS}).map((_, i) => (
                    <Line 
                      key={i} 
                      type="monotone" 
                      dataKey={`sim${i}`} 
                      stroke="#141414" 
                      strokeWidth={1}
                      strokeOpacity={0.15}
                      dot={false} 
                      isAnimationActive={true}
                      animationDuration={1500}
                    />
                  ))}
                  <Line 
                    type="monotone" 
                    dataKey={`sim0`} 
                    stroke="#141414" 
                    strokeWidth={2}
                    dot={false} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
