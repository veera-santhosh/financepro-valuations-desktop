import React, { useState } from 'react';
import { Menu, Save, FolderOpen, Download, Info, Printer, Undo2, Redo2 } from 'lucide-react';
import { ModelView, SidebarItem } from '../types';
import { useProject } from '../context/ProjectContext';

interface SidebarProps {
  currentView: ModelView;
  onViewChange: (view: ModelView) => void;
}

const ITEMS: (SidebarItem & { code: string })[] = [
  { id: 'reverse-dcf', label: 'Reverse DCF', description: 'Market Expectations', icon: null, code: 'MODL_01' },
  { id: 'comparables', label: 'Comparable Analysis', description: 'Peer Benchmarking', icon: null, code: 'MODL_02' },
  { id: 'three-statement', label: '3-Statement Model', description: 'Integrated Forecast', icon: null, code: 'MODL_03' },
  { id: 'lbo', label: 'LBO Model', description: 'Debt Returns', icon: null, code: 'MODL_04' },
  { id: 'mna', label: 'M&A Accretion', description: 'Earnings Impact', icon: null, code: 'MODL_05' },
  { id: 'portfolio-risk', label: 'Portfolio Risk', description: 'Volatility Metrics', icon: null, code: 'MODL_06' },
  { id: 'monte-carlo', label: 'Monte Carlo', description: 'Scenario Probabilities', icon: null, code: 'MODL_07' },
];

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { saveProject, openProject, exportCsv, setInfoOpen, undo, redo, canUndo, canRedo } = useProject();

  return (
    <>
      <div className="lg:hidden p-4 border-b border-[#333] flex items-center justify-between bg-[#1F1F1F]">
        <div className="font-bold text-lg tracking-tight uppercase text-[#888]">Quantum Fin.</div>
        <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="p-2 text-[#888] hover:text-white transition-colors">
          <Menu size={24} />
        </button>
      </div>
      
      <div className={`${isMobileOpen ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-[260px] bg-[#1F1F1F] border-r border-[#333] h-full flex-shrink-0 absolute lg:relative z-50 overflow-y-auto`} style={{ top: isMobileOpen ? '65px' : 0 }}>
        <div className="hidden lg:flex p-6 border-b border-[#333]">
          <h1 className="text-[14px] tracking-[4px] uppercase text-[#888] font-bold">Quantum Fin.</h1>
        </div>
        
        <div className="flex-1 overflow-y-auto pt-5">
          {ITEMS.map(item => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { onViewChange(item.id); setIsMobileOpen(false); }}
                className={`w-full text-left px-6 py-4 border-b border-[#2A2A2A] cursor-pointer transition-colors duration-200 ${
                  isActive 
                  ? 'bg-white text-[#141414]' 
                  : 'hover:bg-[#2A2A2A] text-[#E4E3E0]'
                }`}
              >
                <span className={`text-[10px] mb-1 block font-mono ${isActive ? 'opacity-60' : 'opacity-60'}`}>{item.code}</span>
                <span className="text-[13px] font-bold uppercase block">{item.label}</span>
              </button>
            )
          })}
        </div>

        <div className="p-4 border-t border-[#333] mt-auto flex flex-col gap-2">
          <div className="flex items-center gap-2 mb-2">
            <button disabled={!canUndo} onClick={undo} className="flex-1 flex justify-center text-[#E4E3E0] hover:bg-[#2A2A2A] disabled:opacity-30 disabled:hover:bg-transparent p-2 transition-colors duration-200 border border-[#333]">
              <Undo2 size={16} />
            </button>
            <button disabled={!canRedo} onClick={redo} className="flex-1 flex justify-center text-[#E4E3E0] hover:bg-[#2A2A2A] disabled:opacity-30 disabled:hover:bg-transparent p-2 transition-colors duration-200 border border-[#333]">
              <Redo2 size={16} />
            </button>
          </div>
          <div className="text-[10px] text-[#888] uppercase tracking-[2px] font-bold mb-1">Actions</div>
          <button onClick={() => setInfoOpen(true)} className="flex items-center text-[12px] uppercase text-indigo-400 font-bold hover:bg-[#2A2A2A] p-2 transition-colors duration-200">
            <Info size={14} className="mr-3" /> Model Info
          </button>
          <button onClick={() => window.print()} className="flex items-center text-[12px] uppercase text-[#E4E3E0] hover:bg-[#2A2A2A] p-2 transition-colors duration-200">
            <Printer size={14} className="mr-3" /> Print PDF
          </button>
          <div className="border-t border-[#333] my-1"></div>
          <div className="text-[10px] text-[#888] uppercase tracking-[2px] font-bold mb-1 mt-1">Workspace</div>
          <button onClick={openProject} className="flex items-center text-[12px] uppercase text-[#E4E3E0] hover:bg-[#2A2A2A] p-2 transition-colors duration-200">
            <FolderOpen size={14} className="mr-3" /> Open Project
          </button>
          <button onClick={saveProject} className="flex items-center text-[12px] uppercase text-[#E4E3E0] hover:bg-[#2A2A2A] p-2 transition-colors duration-200">
            <Save size={14} className="mr-3" /> Save JSON
          </button>
          <button onClick={exportCsv} className="flex items-center text-[12px] uppercase text-[#E4E3E0] hover:bg-[#2A2A2A] p-2 transition-colors duration-200">
            <Download size={14} className="mr-3" /> Export CSV
          </button>
        </div>
      </div>
    </>
  );
};
