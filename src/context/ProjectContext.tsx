import React, { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react';

type Callbacks = {
  getState: () => any;
  setState: (state: any) => void;
  getCsv: () => string;
};

interface ProjectContextType {
  filePath: string | null;
  setFilePath: (path: string | null) => void;
  registerModel: (id: string, callbacks: Callbacks) => void;
  saveProject: () => void;
  openProject: () => void;
  exportCsv: () => void;
  activeModelId: string;
  setActiveModelId: (id: string) => void;
  isInfoOpen: boolean;
  setInfoOpen: (open: boolean) => void;
  undo: () => void;
  redo: () => void;
  recordState: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const ProjectContext = createContext<ProjectContextType>(null as any);

export const ProjectProvider = ({ children }: { children: React.ReactNode }) => {
  const [filePath, setFilePath] = useState<string | null>(null);
  const [activeModelId, setActiveModelId] = useState<string>('reverse-dcf');
  const [isInfoOpen, setInfoOpen] = useState(false);
  const modelCallbacks = useRef<Record<string, Callbacks>>({});
  
  // Undo/Redo State
  const [historyPointer, setHistoryPointer] = useState<Record<string, number>>({});
  const historyRef = useRef<Record<string, any[]>>({});
  const isUndoRedoActive = useRef(false);

  const registerModel = useCallback((id: string, callbacks: Callbacks) => {
    modelCallbacks.current[id] = callbacks;
    if (!historyRef.current[id]) {
      historyRef.current[id] = [];
      setHistoryPointer(prev => ({ ...prev, [id]: -1 }));
    }
  }, []);

  const recordState = useCallback(() => {
    if (isUndoRedoActive.current) {
        isUndoRedoActive.current = false;
        return;
    }
    const cb = modelCallbacks.current[activeModelId];
    if (cb && historyRef.current[activeModelId] !== undefined) {
      const state = JSON.stringify(cb.getState()); // deep copy
      const hist = historyRef.current[activeModelId];
      const pointer = historyPointer[activeModelId] ?? -1;
      
      // Don't record if it's the exact same state as current pointer
      if (pointer >= 0 && pointer < hist.length && hist[pointer] === state) return;

      const newHist = hist.slice(0, pointer + 1);
      newHist.push(state);
      historyRef.current[activeModelId] = newHist;
      setHistoryPointer(prev => ({ ...prev, [activeModelId]: newHist.length - 1 }));
    }
  }, [activeModelId, historyPointer]);

  const undo = useCallback(() => {
    const pointer = historyPointer[activeModelId] ?? -1;
    if (pointer > 0) {
      isUndoRedoActive.current = true;
      const newPointer = pointer - 1;
      setHistoryPointer(prev => ({ ...prev, [activeModelId]: newPointer }));
      const state = JSON.parse(historyRef.current[activeModelId][newPointer]);
      modelCallbacks.current[activeModelId]?.setState(state);
    }
  }, [activeModelId, historyPointer]);

  const redo = useCallback(() => {
    const hist = historyRef.current[activeModelId] || [];
    const pointer = historyPointer[activeModelId] ?? -1;
    if (pointer >= 0 && pointer < hist.length - 1) {
      isUndoRedoActive.current = true;
      const newPointer = pointer + 1;
      setHistoryPointer(prev => ({ ...prev, [activeModelId]: newPointer }));
      const state = JSON.parse(historyRef.current[activeModelId][newPointer]);
      modelCallbacks.current[activeModelId]?.setState(state);
    }
  }, [activeModelId, historyPointer]);

  const canUndo = (historyPointer[activeModelId] ?? -1) > 0;
  const canRedo = (historyPointer[activeModelId] ?? -1) >= 0 && (historyPointer[activeModelId] ?? -1) < (historyRef.current[activeModelId]?.length - 1 || 0);

  const saveProject = async () => {
    const cb = modelCallbacks.current[activeModelId];
    if (!cb) return;
    const state = cb.getState();
    const data = {
      modelId: activeModelId,
      state
    };
    
    try {
      const isElectron = typeof window !== 'undefined' && window['require'];
      if (isElectron) {
        const fs = window['require']('fs');
        const { ipcRenderer } = window['require']('electron');
        const path = await ipcRenderer.invoke('show-save-dialog', [{ name: 'JSON Project', extensions: ['json'] }]);
        if (path) {
          fs.writeFileSync(path, JSON.stringify(data, null, 2));
          setFilePath(path);
        }
      } else {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeModelId}-project.json`;
        a.click();
        setFilePath('Browser Download (Unsaved locally)');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openProject = async () => {
    try {
      const isElectron = typeof window !== 'undefined' && window['require'];
      if (isElectron) {
        const fs = window['require']('fs');
        const { ipcRenderer } = window['require']('electron');
        const path = await ipcRenderer.invoke('show-open-dialog', [{ name: 'JSON Project', extensions: ['json'] }]);
        if (path) {
          const content = fs.readFileSync(path, 'utf-8');
          const data = JSON.parse(content);
          if (data.modelId && data.state) {
            setActiveModelId(data.modelId);
            setTimeout(() => {
              const cb = modelCallbacks.current[data.modelId];
              if (cb) cb.setState(data.state);
            }, 100);
            setFilePath(path);
          }
        }
      } else {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e: any) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (evt) => {
            try {
              const data = JSON.parse(evt.target?.result as string);
              if (data.modelId && data.state) {
                setActiveModelId(data.modelId);
                setTimeout(() => {
                  const cb = modelCallbacks.current[data.modelId];
                  if (cb) cb.setState(data.state);
                  setFilePath(file.name);
                }, 100);
              }
            } catch (err) { }
          };
          reader.readAsText(file);
        };
        input.click();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const exportCsv = async () => {
    const cb = modelCallbacks.current[activeModelId];
    if (!cb) return;
    const csvContent = cb.getCsv();
    try {
      const isElectron = typeof window !== 'undefined' && window['require'];
      if (isElectron) {
        const fs = window['require']('fs');
        const { ipcRenderer } = window['require']('electron');
        const path = await ipcRenderer.invoke('show-save-dialog', [{ name: 'CSV File', extensions: ['csv'] }]);
        if (path) {
          fs.writeFileSync(path, csvContent);
        }
      } else {
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeModelId}-export.csv`;
        a.click();
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input field
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
          return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveProject();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
        e.preventDefault();
        openProject();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModelId, saveProject, openProject]);

  return (
    <ProjectContext.Provider value={{
      filePath, setFilePath, registerModel, saveProject, openProject, exportCsv, activeModelId, setActiveModelId,
      isInfoOpen, setInfoOpen, undo, redo, recordState, canUndo, canRedo
    }}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => useContext(ProjectContext);
