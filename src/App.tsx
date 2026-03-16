/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useState } from 'react';
import { GLBViewer } from './components/GLBViewer';
import { ControlPanel } from './components/ControlPanel';
import { DebugPanel } from './components/DebugPanel';
import { useResizable } from './hooks/useResizable';
import { GripVertical } from 'lucide-react';
import { DEFAULT_HUMAN_MODEL_URL, DEFAULT_MODEL_URL, UI_TEXT } from './content';
import type { DebugLogEntry, MorphTargetControl, ViewerDebugSnapshot } from './types';

export default function App() {
  const [file, setFile] = useState<File | string | null>(DEFAULT_MODEL_URL);
  const [morphTargets, setMorphTargets] = useState<MorphTargetControl[]>([]);
  const [morphWeights, setMorphWeights] = useState<{ [key: string]: number }>({});
  const [debugLogs, setDebugLogs] = useState<DebugLogEntry[]>([]);
  const [debugSnapshot, setDebugSnapshot] = useState<ViewerDebugSnapshot | null>(null);
  const [isDebugOpen, setIsDebugOpen] = useState(false);
  const { width, isResizing, startResizing } = useResizable(75);

  const appendDebugLog = useCallback((message: string, data?: unknown) => {
    const timestamp = new Date().toISOString();
    setDebugLogs((prev) => [...prev.slice(-199), { timestamp, message, data }]);
  }, []);

  const handleMorphTargetsFound = useCallback((targets: MorphTargetControl[]) => {
    setMorphTargets(targets);
    const initialWeights: { [key: string]: number } = {};
    targets.forEach((t) => {
      initialWeights[t.name] = t.defaultValue;
    });
    setMorphWeights(initialWeights);
    appendDebugLog(UI_TEXT.logs.detectedMorphTargets(targets.length), targets);
  }, [appendDebugLog]);

  const handleWeightChange = (name: string, value: number) => {
    setMorphWeights(prev => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (newFile: File) => {
    setFile(newFile);
    appendDebugLog(UI_TEXT.logs.selectedLocalFile, {
      name: newFile.name,
      size: newFile.size,
      type: newFile.type,
    });
  };

  const handleLoadDefault = () => {
    setFile(DEFAULT_MODEL_URL);
    appendDebugLog(UI_TEXT.logs.loadedDefaultModel, { path: DEFAULT_MODEL_URL });
  };

  const handleLoadDefaultHumanBody = () => {
    setFile(DEFAULT_HUMAN_MODEL_URL);
    appendDebugLog(UI_TEXT.logs.loadedDefaultHumanModel, { path: DEFAULT_HUMAN_MODEL_URL });
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0a0a0a] font-sans selection:bg-emerald-500/30">
      {/* Viewer Section */}
      <div 
        style={{ width: `${width}%` }} 
        className="relative h-full min-w-0 bg-[#1a1a1a]"
      >
        <GLBViewer 
          file={file} 
          morphWeights={morphWeights}
          onMorphTargetsFound={handleMorphTargetsFound}
          onDebugLog={appendDebugLog}
          onDebugSnapshotChange={setDebugSnapshot}
        />
        
        {/* Overlay Labels */}
        <div className="absolute top-6 left-6 pointer-events-none">
          <h1 className="text-2xl font-light tracking-tighter text-white/90 uppercase">
            {UI_TEXT.app.titlePrefix}{' '}
            <span className="font-bold text-emerald-500">{UI_TEXT.app.titleAccent}</span>{' '}
            {UI_TEXT.app.titleSuffix}
          </h1>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] mt-1">
            {UI_TEXT.app.subtitle}
          </p>
        </div>

        {file instanceof File && (
          <div className="absolute bottom-6 left-6 px-3 py-1 bg-black/50 backdrop-blur-md border border-white/10 rounded-full text-[10px] text-white/60 uppercase tracking-wider">
            {UI_TEXT.app.activeModelPrefix} {file.name}
          </div>
        )}
      </div>

      {/* Draggable Divider */}
      <div
        onMouseDown={startResizing}
        className={`w-1 cursor-col-resize flex items-center justify-center transition-colors hover:bg-emerald-500/50 ${
          isResizing ? 'bg-emerald-500' : 'bg-white/5'
        }`}
      >
        <div className="absolute z-10 p-1 bg-[#121212] border border-white/10 rounded-md text-white/40">
          <GripVertical className="w-3 h-3" />
        </div>
      </div>

      {/* Controls Section */}
      <div 
        style={{ width: `${100 - width}%` }} 
        className="h-full min-w-[250px]"
      >
        <ControlPanel
          morphTargets={morphTargets}
          morphWeights={morphWeights}
          onWeightChange={handleWeightChange}
          onFileSelect={handleFileSelect}
          onLoadDefault={handleLoadDefault}
          onLoadDefaultHumanBody={handleLoadDefaultHumanBody}
        />
      </div>

      <DebugPanel
        isOpen={isDebugOpen}
        logs={debugLogs}
        snapshot={debugSnapshot}
        onToggle={() => setIsDebugOpen((prev) => !prev)}
      />
    </div>
  );
}
