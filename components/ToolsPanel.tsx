import React from 'react';
import { DraggablePanel } from './DraggablePanel';
import { ToolType, BrushType } from '../types';
import { Paintbrush, Eraser, PenTool, Highlighter, SprayCan, Pencil, Sparkles, MousePointer2 } from 'lucide-react';

interface ToolsPanelProps {
  currentTool: ToolType;
  currentSize: number;
  currentBrushType: BrushType;
  onToolChange: (tool: ToolType) => void;
  onSizeChange: (size: number) => void;
  onBrushTypeChange: (type: BrushType) => void;
  onClose: () => void;
  initialPosition?: { x: number; y: number };
}

export const ToolsPanel: React.FC<ToolsPanelProps> = ({
  currentTool,
  currentSize,
  currentBrushType,
  onToolChange,
  onSizeChange,
  onBrushTypeChange,
  onClose,
  initialPosition
}) => {
  
  const presets = [
    { id: 'move', name: 'Move (移動)', icon: MousePointer2, tool: ToolType.MOVE, brushType: BrushType.G_PEN, size: 4 },
    { id: 'g_pen', name: 'G-Pen (Gペン)', icon: PenTool, tool: ToolType.BRUSH, brushType: BrushType.G_PEN, size: 4 },
    { id: 'maru_pen', name: 'Maru-Pen (丸ペン)', icon: PenTool, tool: ToolType.BRUSH, brushType: BrushType.MARU_PEN, size: 2 },
    { id: 'fude', name: 'Fude (筆)', icon: Paintbrush, tool: ToolType.BRUSH, brushType: BrushType.FUDE_BRUSH, size: 12 },
    { id: 'beta', name: 'Beta (ベタ)', icon: Paintbrush, tool: ToolType.BRUSH, brushType: BrushType.BETA_BRUSH, size: 24 },
    { id: 'pencil', name: 'Pencil (鉛筆)', icon: Pencil, tool: ToolType.BRUSH, brushType: BrushType.PENCIL, size: 2 },
    { id: 'marker', name: 'Marker', icon: Highlighter, tool: ToolType.BRUSH, brushType: BrushType.MARKER, size: 12 },
    { id: 'airbrush', name: 'Airbrush', icon: SprayCan, tool: ToolType.BRUSH, brushType: BrushType.AIRBRUSH, size: 24 },
    { id: 'tone_dots', name: 'Tone (Dots)', icon: Sparkles, tool: ToolType.BRUSH, brushType: BrushType.TONE_DOTS, size: 30 },
    { id: 'tone_lines', name: 'Tone (Lines)', icon: Sparkles, tool: ToolType.BRUSH, brushType: BrushType.TONE_LINES, size: 30 },
    { id: 'eraser', name: 'Eraser', icon: Eraser, tool: ToolType.ERASER, brushType: BrushType.G_PEN, size: 16 }, // Eraser doesn't really use brushType but we need a placeholder
  ];

  return (
    <DraggablePanel title="Toolbox" onClose={onClose} initialPosition={initialPosition}>
      <div className="flex flex-col gap-5 min-w-[280px]">
        
        <div className="grid grid-cols-2 gap-2">
            {presets.map((p) => {
               const isActive = p.tool === ToolType.ERASER 
                    ? currentTool === ToolType.ERASER 
                    : p.tool === ToolType.MOVE
                    ? currentTool === ToolType.MOVE
                    : currentTool === ToolType.BRUSH && currentBrushType === p.brushType;

               return (
                <button
                    key={p.id}
                    onClick={() => {
                        onToolChange(p.tool);
                        onSizeChange(p.size);
                        if (p.tool === ToolType.BRUSH) {
                            onBrushTypeChange(p.brushType);
                        }
                    }}
                    className={`
                        flex items-center gap-3 p-3 rounded-xl border transition-all text-left
                        ${isActive 
                            ? 'bg-[#686de0] border-[#686de0] text-white shadow-lg shadow-[#686de0]/30' 
                            : 'bg-white/5 border-transparent text-white/50 hover:bg-white/10 hover:text-white'
                        }
                    `}
                >
                    <p.icon size={20} />
                    <div>
                        <div className="text-xs font-bold">{p.name}</div>
                        <div className={`text-[10px] ${isActive ? 'text-white/80' : 'text-white/30'}`}>
                            {p.tool === ToolType.ERASER ? 'Eraser' : p.tool === ToolType.MOVE ? 'Move' : 'Brush'}
                        </div>
                    </div>
                </button>
               );
            })}
        </div>

        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
            <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-white/40 uppercase">Size</span>
                <span className="text-xs font-mono text-white/60">{currentSize}px</span>
            </div>
            
            <input 
                type="range"
                min="1"
                max="100"
                value={currentSize}
                onChange={(e) => onSizeChange(Number(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
            />
            
            <div className="flex justify-between mt-4 px-1">
                {[4, 12, 24, 48, 64].map(s => (
                    <button 
                        key={s}
                        onClick={() => onSizeChange(s)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${currentSize === s ? 'bg-white text-black scale-110' : 'bg-white/10 text-white/50 hover:bg-white/20'}`}
                    >
                        <span className="text-[9px] font-bold">{s}</span>
                    </button>
                ))}
            </div>
        </div>

      </div>
    </DraggablePanel>
  );
};