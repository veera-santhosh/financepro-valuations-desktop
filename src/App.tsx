/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sidebar } from './components/Sidebar';
import { ProjectProvider, useProject } from './context/ProjectContext';

// Placeholders for models - will import later
import ReverseDCF from './components/models/ReverseDCF';
import ComparableAnalysis from './components/models/ComparableAnalysis';
import ThreeStatement from './components/models/ThreeStatement';
import LBOModel from './components/models/LBOModel';
import MAAccretionDilution from './components/models/MAAccretionDilution';
import PortfolioRisk from './components/models/PortfolioRisk';
import MonteCarlo from './components/models/MonteCarlo';
import { InfoModal } from './components/ui/InfoModal';

const MainStage = () => {
  const { activeModelId, setActiveModelId, filePath } = useProject();

  const renderView = () => {
    switch (activeModelId) {
      case 'reverse-dcf': return <ReverseDCF />;
      case 'comparables': return <ComparableAnalysis />;
      case 'three-statement': return <ThreeStatement />;
      case 'lbo': return <LBOModel />;
      case 'mna': return <MAAccretionDilution />;
      case 'portfolio-risk': return <PortfolioRisk />;
      case 'monte-carlo': return <MonteCarlo />;
      default: return <div className="p-8 text-[#141414]">Select a model</div>;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#141414] md:p-2 lg:p-4">
      <InfoModal />
      <div className="flex flex-col lg:flex-row h-full w-full border-0 lg:border-[4px] border-[#141414] bg-[#1F1F1F] overflow-hidden">
        <Sidebar currentView={activeModelId as any} onViewChange={setActiveModelId as any} />
        
        <main className="flex-1 flex flex-col h-full bg-[#E4E3E0] text-[#141414] relative border-l-0 lg:border-l-[1px] border-[#333] overflow-hidden">
          <div className="flex-1 overflow-y-auto w-full relative z-10">
            {renderView()}
          </div>
          <footer className="mt-auto bg-[#141414] text-white flex items-center justify-between px-6 py-2 text-[10px] tracking-[1px] uppercase z-20 shrink-0">
            <span>Project: {filePath ? filePath : 'Unsaved Local Project'}</span>
            <span>Keyboard: Ctrl+S / Ctrl+O</span>
            <span>System: Optimized</span>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ProjectProvider>
      <MainStage />
    </ProjectProvider>
  );
}
