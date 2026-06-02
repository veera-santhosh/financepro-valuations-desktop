import React, { useState, useEffect } from 'react';
import { SectionCard, ResultBox } from '../ui/Shared';
import { useProject } from '../../context/ProjectContext';

const INITIAL_PEERS = [
  { id: 1, ticker: 'AAPL', price: 175.50, shares: 15500, eps: 6.42, revenue: 383000, ebitda: 125000, netDebt: 45000 },
  { id: 2, ticker: 'MSFT', price: 330.20, shares: 7400, eps: 10.30, revenue: 211000, ebitda: 102000, netDebt: -25000 },
  { id: 3, ticker: 'GOOGL', price: 140.80, shares: 12600, eps: 5.20, revenue: 297000, ebitda: 90000, netDebt: -105000 },
];

export default function ComparableAnalysis() {
  const [peers, setPeers] = useState(INITIAL_PEERS);
  const { registerModel } = useProject();

  // Computed metrics
  const analysis = peers.map(p => {
    const marketCap = p.price * p.shares;
    const ev = marketCap + p.netDebt;
    return {
      ...p,
      marketCap,
      ev,
      pe: p.price / p.eps,
      evRev: ev / p.revenue,
      evEbitda: ev / p.ebitda
    };
  });

  const getMedian = (arr: number[]) => {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };

  const medians = {
    pe: getMedian(analysis.map(a => a.pe)),
    evRev: getMedian(analysis.map(a => a.evRev)),
    evEbitda: getMedian(analysis.map(a => a.evEbitda))
  };

  useEffect(() => {
    registerModel('comparables', {
      getState: () => ({ peers }),
      setState: (state) => {
        if(state.peers) setPeers(state.peers);
      },
      getCsv: () => {
        const header = "Ticker,Price,Mkt_Cap,EV,PE,EV_Rev,EV_EBITDA\n";
        const rows = analysis.map(p => `${p.ticker},${p.price.toFixed(2)},${p.marketCap.toFixed(1)},${p.ev.toFixed(1)},${p.pe.toFixed(2)},${p.evRev.toFixed(2)},${p.evEbitda.toFixed(2)}`).join('\n');
        return header + rows;
      }
    });
  }, [peers, analysis, registerModel]);

  return (
    <div className="flex flex-col h-full bg-[#E4E3E0]">
      <div className="px-6 py-8 md:p-10 flex flex-col md:flex-row justify-between md:items-end border-b-2 border-[#141414] shrink-0">
        <div>
          <h2 className="text-[50px] md:text-[80px] leading-[0.8] font-black uppercase tracking-[-2px] md:tracking-[-4px] text-[#141414]">COMPARABLES</h2>
          <p className="text-[12px] md:text-[14px] mt-4 tracking-[1px] font-medium uppercase text-black/70">PEER GROUP BENCHMARKING</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row flex-1 min-h-0">
        <div className="w-full md:w-[340px] p-6 border-r-0 md:border-r-2 border-b-2 md:border-b-0 border-[#141414] bg-[#D6D5D1] shrink-0 overflow-y-auto">
          <SectionCard title="Medians">
             <div className="space-y-4">
               <ResultBox label="Median P/E" value={`${medians.pe.toFixed(2)}x`} />
               <ResultBox label="Median EV/Revenue" value={`${medians.evRev.toFixed(2)}x`} />
               <ResultBox label="Median EV/EBITDA" value={`${medians.evEbitda.toFixed(2)}x`} />
             </div>
          </SectionCard>
        </div>

        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          <SectionCard title="Peer Group" noPad className="overflow-x-auto">
             <table className="w-full text-left border-collapse mt-2">
              <thead>
                <tr>
                  <th className="font-serif italic font-normal text-[12px] p-3 border-[2px] border-[#141414] bg-[#141414] text-white">Ticker</th>
                  <th className="font-serif italic font-normal text-[12px] p-3 border-[2px] border-[#141414] bg-[#141414] text-white text-right">Price</th>
                  <th className="font-serif italic font-normal text-[12px] p-3 border-[2px] border-[#141414] bg-[#141414] text-white text-right">Mkt Cap</th>
                  <th className="font-serif italic font-normal text-[12px] p-3 border-[2px] border-[#141414] bg-[#141414] text-white text-right hidden lg:table-cell">EV</th>
                  <th className="font-serif italic font-normal text-[12px] p-3 border-[2px] border-[#141414] bg-[#141414] text-white text-right">P/E</th>
                  <th className="font-serif italic font-normal text-[12px] p-3 border-[2px] border-[#141414] bg-[#141414] text-white text-right hidden md:table-cell">EV/Rev</th>
                  <th className="font-serif italic font-normal text-[12px] p-3 border-[2px] border-[#141414] bg-[#141414] text-white text-right">EV/EBITDA</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {analysis.map((peer) => (
                  <tr key={peer.id} className="transition-colors hover:bg-black/5">
                    <td className="p-3 border-[2px] border-[#141414] font-bold text-[13px]">{peer.ticker}</td>
                    <td className="p-3 border-[2px] border-[#141414] text-right font-mono text-[13px] font-bold">${peer.price.toFixed(2)}</td>
                    <td className="p-3 border-[2px] border-[#141414] text-right font-mono text-[13px] font-bold">${(peer.marketCap/1000).toFixed(1)}B</td>
                    <td className="p-3 border-[2px] border-[#141414] text-right font-mono text-[13px] font-bold hidden lg:table-cell">${(peer.ev/1000).toFixed(1)}B</td>
                    <td className="p-3 border-[2px] border-[#141414] text-right font-mono text-[13px] font-bold">{peer.pe.toFixed(1)}x</td>
                    <td className="p-3 border-[2px] border-[#141414] text-right font-mono text-[13px] font-bold hidden md:table-cell">{peer.evRev.toFixed(1)}x</td>
                    <td className="p-3 border-[2px] border-[#141414] text-right font-mono text-[13px] font-bold">{peer.evEbitda.toFixed(1)}x</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
