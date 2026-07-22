import React from 'react';
import { DraggablePanel } from './DraggablePanel';
import { LayoutType } from '../types';
import { LayoutTemplate, Square, Rows, Grid2X2, Columns } from 'lucide-react';

interface LayoutsPanelProps {
  currentLayout: LayoutType;
  onLayoutSelect: (layout: LayoutType) => void;
  layoutPadding: number;
  layoutGap: number;
  onPaddingChange: (padding: number) => void;
  onGapChange: (gap: number) => void;
  onClose: () => void;
  initialPosition?: { x: number; y: number };
}

export const LayoutsPanel: React.FC<LayoutsPanelProps> = ({ 
  currentLayout, 
  onLayoutSelect, 
  layoutPadding,
  layoutGap,
  onPaddingChange,
  onGapChange,
  onClose, 
  initialPosition 
}) => {
  
  const templates: { id: LayoutType; label: string; icon: React.ReactNode }[] = [
    { 
        id: 'plain', 
        label: 'Blank Page', 
        icon: <div className="w-8 h-10 border-2 border-current rounded-sm"></div> 
    },
    { 
        id: '1x1', 
        label: 'Single Panel', 
        icon: (
            <div className="w-8 h-10 border-2 border-current rounded-sm p-1">
                <div className="w-full h-full border border-current"></div>
            </div>
        )
    },
    { 
        id: '1x2', 
        label: 'Split Top/Bot', 
        icon: (
            <div className="w-8 h-10 border-2 border-current rounded-sm p-1 flex flex-col gap-0.5">
                <div className="w-full h-1/2 border border-current"></div>
                <div className="w-full h-1/2 border border-current"></div>
            </div>
        )
    },
    { 
        id: '1x3', 
        label: 'Cinematic', 
        icon: (
            <div className="w-8 h-10 border-2 border-current rounded-sm p-1 flex flex-col gap-0.5">
                <div className="w-full h-1/3 border border-current"></div>
                <div className="w-full h-1/3 border border-current"></div>
                <div className="w-full h-1/3 border border-current"></div>
            </div>
        )
    },
    { 
        id: '2x2', 
        label: 'Four Grid', 
        icon: (
            <div className="w-8 h-10 border-2 border-current rounded-sm p-1 grid grid-cols-2 gap-0.5">
                <div className="border border-current"></div>
                <div className="border border-current"></div>
                <div className="border border-current"></div>
                <div className="border border-current"></div>
            </div>
        )
    },
    { 
        id: '4koma', 
        label: '4-Koma Strip', 
        icon: (
            <div className="w-8 h-10 border-2 border-current rounded-sm p-1 flex flex-col gap-px">
                <div className="w-full h-1/4 border border-current"></div>
                <div className="w-full h-1/4 border border-current"></div>
                <div className="w-full h-1/4 border border-current"></div>
                <div className="w-full h-1/4 border border-current"></div>
            </div>
        )
    },
    { 
        id: 'dynamic-1', 
        label: 'Dynamic Top', 
        icon: (
            <div className="w-8 h-10 border-2 border-current rounded-sm p-1 flex flex-col gap-0.5">
                <div className="w-full h-1/2 border border-current"></div>
                <div className="w-full h-1/2 grid grid-cols-2 gap-0.5">
                    <div className="border border-current"></div>
                    <div className="border border-current"></div>
                </div>
            </div>
        )
    },
    { 
        id: 'dynamic-2', 
        label: 'Dynamic Bot', 
        icon: (
            <div className="w-8 h-10 border-2 border-current rounded-sm p-1 flex flex-col gap-0.5">
                <div className="w-full h-1/2 grid grid-cols-2 gap-0.5">
                    <div className="border border-current"></div>
                    <div className="border border-current"></div>
                </div>
                <div className="w-full h-1/2 border border-current"></div>
            </div>
        )
    },
    { 
        id: 'action-1', 
        label: 'Action Split', 
        icon: (
            <div className="w-8 h-10 border-2 border-current rounded-sm p-1 flex flex-col gap-0.5 overflow-hidden">
                <div className="w-full h-2/3 border border-current relative overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 w-[150%] h-px bg-current transform -translate-x-1/2 -translate-y-1/2 -rotate-12"></div>
                </div>
                <div className="w-full h-1/3 border border-current"></div>
            </div>
        )
    },
    { 
        id: 'action-2', 
        label: 'Action Side', 
        icon: (
            <div className="w-8 h-10 border-2 border-current rounded-sm p-1 flex gap-0.5">
                <div className="w-1/2 h-full border border-current"></div>
                <div className="w-1/2 h-full flex flex-col gap-0.5">
                    <div className="w-full h-1/2 border border-current"></div>
                    <div className="w-full h-1/2 border border-current"></div>
                </div>
            </div>
        )
    },
  ];

  return (
    <DraggablePanel title="Page Layouts" onClose={onClose} initialPosition={initialPosition}>
      <div className="min-w-[260px]">
        
        <div className="mb-4">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">Manga Templates</span>
            <p className="text-[11px] text-white/50 leading-tight">
                Select a grid template for your current page. This will draw guidelines for panels.
            </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
            {templates.map((t) => {
                const isActive = currentLayout === t.id;
                return (
                    <button
                        key={t.id}
                        onClick={() => onLayoutSelect(t.id)}
                        className={`
                            flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-200
                            ${isActive 
                                ? 'bg-[#686de0] border-[#686de0] text-white shadow-lg shadow-[#686de0]/30' 
                                : 'bg-white/5 border-transparent text-white/30 hover:bg-white/10 hover:text-white'
                            }
                        `}
                    >
                        <div className={`${isActive ? 'opacity-100' : 'opacity-60'}`}>
                            {t.icon}
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-wide">{t.label}</span>
                    </button>
                );
            })}
        </div>

        <div className="mt-6 space-y-4">
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-white/70">Padding</span>
                    <span className="text-xs text-white/40">{layoutPadding}px</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={layoutPadding}
                    onChange={(e) => onPaddingChange(parseInt(e.target.value))}
                    className="w-full accent-[#686de0]"
                />
            </div>
            
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-white/70">Gap</span>
                    <span className="text-xs text-white/40">{layoutGap}px</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={layoutGap}
                    onChange={(e) => onGapChange(parseInt(e.target.value))}
                    className="w-full accent-[#686de0]"
                />
            </div>
        </div>

      </div>
    </DraggablePanel>
  );
};