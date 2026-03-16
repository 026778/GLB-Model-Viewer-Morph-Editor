import React from 'react';
import { Bug, Download, X } from 'lucide-react';
import { UI_TEXT } from '../content';
import type { DebugLogEntry, ViewerDebugSnapshot } from '../types';

interface DebugPanelProps {
  isOpen: boolean;
  logs: DebugLogEntry[];
  snapshot: ViewerDebugSnapshot | null;
  onToggle: () => void;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({
  isOpen,
  logs,
  snapshot,
  onToggle,
}) => {
  const handleDownload = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      logs,
      snapshot,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${UI_TEXT.debugPanel.downloadFilePrefix}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <div className="w-[min(92vw,30rem)] rounded-2xl border border-white/10 bg-[#0f0f0f]/95 p-4 text-white shadow-2xl backdrop-blur-md">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                {UI_TEXT.debugPanel.title}
              </h3>
              <p className="mt-1 text-xs text-white/40">
                {UI_TEXT.debugPanel.subtitle}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownload}
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                title={UI_TEXT.debugPanel.downloadTitle}
              >
                <Download className="h-4 w-4" />
              </button>
              <button
                onClick={onToggle}
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                title={UI_TEXT.debugPanel.closeTitle}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <section className="rounded-xl border border-white/8 bg-black/20 p-3">
              <div className="mb-2 text-xs uppercase tracking-[0.18em] text-white/40">
                {UI_TEXT.debugPanel.snapshotHeading}
              </div>
              <pre className="max-h-48 overflow-auto text-xs leading-relaxed text-emerald-100/90 whitespace-pre-wrap">
                {JSON.stringify(snapshot, null, 2) || 'null'}
              </pre>
            </section>

            <section className="rounded-xl border border-white/8 bg-black/20 p-3">
              <div className="mb-2 text-xs uppercase tracking-[0.18em] text-white/40">
                {UI_TEXT.debugPanel.eventLogHeading}
              </div>
              <div className="max-h-64 overflow-auto space-y-3">
                {logs.length === 0 ? (
                  <p className="text-xs text-white/35">{UI_TEXT.debugPanel.noEntries}</p>
                ) : (
                  logs.map((entry, index) => (
                    <div key={`${entry.timestamp}-${index}`} className="rounded-lg border border-white/6 bg-white/[0.03] p-2">
                      <div className="text-[11px] uppercase tracking-[0.14em] text-white/35">
                        {entry.timestamp}
                      </div>
                      <div className="mt-1 text-sm text-white/85">{entry.message}</div>
                      {entry.data !== undefined && (
                        <pre className="mt-2 overflow-auto text-xs leading-relaxed text-emerald-100/90 whitespace-pre-wrap">
                          {JSON.stringify(entry.data, null, 2)}
                        </pre>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      <button
        onClick={onToggle}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-[#111111]/90 px-4 py-2 text-sm text-white/85 shadow-lg backdrop-blur-md transition-colors hover:bg-[#1b1b1b]"
      >
        <Bug className="h-4 w-4 text-emerald-400" />
        {isOpen ? UI_TEXT.debugPanel.hideButton : UI_TEXT.debugPanel.showButton}
      </button>
    </div>
  );
};
