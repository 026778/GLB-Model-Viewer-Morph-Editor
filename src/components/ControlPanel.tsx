import React, { useRef, useState } from 'react';
import { Upload, Sliders, Box } from 'lucide-react';
import { UI_TEXT } from '../content';
import type { MorphTargetControl } from '../types';

interface ControlPanelProps {
  morphTargets: MorphTargetControl[];
  morphWeights: { [key: string]: number };
  onWeightChange: (name: string, value: number) => void;
  onFileSelect: (file: File) => void;
  onLoadDefault: () => void;
  onLoadDefaultHumanBody: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  morphTargets,
  morphWeights,
  onWeightChange,
  onFileSelect,
  onLoadDefault,
  onLoadDefaultHumanBody,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) return;

    onFileSelect(droppedFile);

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-[#121212] text-white border-l border-white/10">
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Box className="w-5 h-5 text-emerald-500" />
          {UI_TEXT.controlPanel.heading}
        </h2>
        
        <div className="flex flex-col gap-3">
          <button
            onClick={onLoadDefault}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors text-sm"
          >
            {UI_TEXT.controlPanel.loadDefault}
          </button>

          <button
            onClick={onLoadDefaultHumanBody}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors text-sm"
          >
            {UI_TEXT.controlPanel.loadDefaultHumanBody}
          </button>
          
          <label
            onDragOver={handleDragOver}
            onDragEnter={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center gap-2 px-4 py-5 rounded-xl cursor-pointer border text-sm transition-colors ${
              isDragging
                ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                : 'border-emerald-500/30 bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            <Upload className="w-5 h-5" />
            <span className="font-medium">{UI_TEXT.controlPanel.uploadTitle}</span>
            <span className="text-[11px] uppercase tracking-[0.18em] text-white/70">
              {UI_TEXT.controlPanel.uploadHint}
            </span>
            <input
              ref={inputRef}
              type="file"
              accept=".glb,.gltf"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-4 flex items-center gap-2">
          <Sliders className="w-4 h-4" />
          {UI_TEXT.controlPanel.morphTargetsHeading}
        </h3>
        
        {morphTargets.length === 0 ? (
          <div className="text-sm text-white/30 italic py-4 border border-dashed border-white/10 rounded-lg text-center">
            {UI_TEXT.controlPanel.noMorphTargets}
          </div>
        ) : (
          <div className="space-y-6">
            {morphTargets.map((target) => (
              <div key={target.name} className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-white/70">{target.name}</span>
                  <span className="text-emerald-400">{(morphWeights[target.name] || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-[0.14em] text-white/35">
                  <span>
                    {target.min.toFixed(2)} to {target.max.toFixed(2)}
                  </span>
                  <span>{target.rangeSource || UI_TEXT.controlPanel.defaultRangeLabel}</span>
                </div>
                <input
                  type="range"
                  min={target.min}
                  max={target.max}
                  step="0.01"
                  value={morphWeights[target.name] || 0}
                  onChange={(e) => onWeightChange(target.name, parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-12 pt-8 border-t border-white/5">
        <div className="text-[10px] text-white/20 uppercase tracking-widest leading-relaxed">
          {UI_TEXT.controlPanel.footerLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
};
