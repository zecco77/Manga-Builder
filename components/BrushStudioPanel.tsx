import React, { useState, useRef, useEffect } from 'react';
import { DraggablePanel } from './DraggablePanel';
import { Sparkles, PenTool, Paintbrush, Edit3, Grid, CircleDashed, Droplet, Hash } from 'lucide-react';
import { BrushType } from '../types';

interface BrushStudioPanelProps {
  onClose: () => void;
  initialPosition?: { x: number; y: number };
  brushSize: number;
  setBrushSize: (size: number) => void;
  brushOpacity: number;
  setBrushOpacity: (opacity: number) => void;
  brushType: BrushType;
  setBrushType: (type: BrushType) => void;
}

const MANGA_BRUSHES = [
  { id: BrushType.G_PEN, name: 'G-Pen (Gペン)', desc: 'Dynamic line weight, standard for manga', icon: PenTool },
  { id: BrushType.MARU_PEN, name: 'Maru-Pen (丸ペン)', desc: 'Thin, precise lines for details', icon: Edit3 },
  { id: BrushType.KABURA_PEN, name: 'Kabura-Pen (カブラペン)', desc: 'Smooth, consistent lines', icon: PenTool },
  { id: BrushType.FUDE_BRUSH, name: 'Fude (筆)', desc: 'Traditional ink brush', icon: Paintbrush },
  { id: BrushType.BETA_BRUSH, name: 'Beta (ベタ)', desc: 'Solid black fill brush', icon: Droplet },
  { id: BrushType.PENCIL, name: 'Pencil (鉛筆)', desc: 'Sketching and drafting', icon: Edit3 },
  { id: BrushType.MARKER, name: 'Marker (マーカー)', desc: 'Broad strokes', icon: PenTool },
  { id: BrushType.AIRBRUSH, name: 'Airbrush (エアブラシ)', desc: 'Soft shading', icon: CircleDashed },
  { id: BrushType.TONE_DOTS, name: 'Tone Dots (網点)', desc: 'Screen tone dots', icon: Grid },
  { id: BrushType.TONE_LINES, name: 'Tone Lines (万線)', desc: 'Screen tone lines', icon: Hash },
  { id: BrushType.TONE_NOISE, name: 'Tone Noise (砂目)', desc: 'Screen tone noise', icon: Sparkles },
];

export const BrushStudioPanel: React.FC<BrushStudioPanelProps> = ({
  onClose,
  initialPosition,
  brushSize,
  setBrushSize,
  brushOpacity,
  setBrushOpacity,
  brushType,
  setBrushType
}) => {
  const padRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // Map brushSize (1-50) to X (0-100)
  // Map brushOpacity (0.1-1) to Y (0-100)
  const [pos, setPos] = useState({ 
    x: ((brushSize - 1) / 49) * 100, 
    y: ((1 - brushOpacity) / 0.9) * 100 // Invert Y so top is high opacity (crisp)
  });

  // Sync pos when brushSize or brushOpacity change externally
  useEffect(() => {
    if (!isDragging) {
      setPos({
        x: ((brushSize - 1) / 49) * 100,
        y: ((1 - brushOpacity) / 0.9) * 100
      });
    }
  }, [brushSize, brushOpacity, isDragging]);

  const updatePosition = (clientX: number, clientY: number) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    let x = ((clientX - rect.left) / rect.width) * 100;
    let y = ((clientY - rect.top) / rect.height) * 100;
    
    // Clamp to circle
    const dx = x - 50;
    const dy = y - 50;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist > 50) {
      x = 50 + (dx / dist) * 50;
      y = 50 + (dy / dist) * 50;
    }
    
    setPos({ x, y });
    
    // Update actual brush settings
    const newSize = 1 + (x / 100) * 49;
    const newOpacity = 1 - (y / 100) * 0.9; // Top (y=0) is opacity 1, Bottom (y=100) is opacity 0.1
    
    setBrushSize(newSize);
    setBrushOpacity(newOpacity);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    updatePosition(e.clientX, e.clientY);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging) {
      updatePosition(e.clientX, e.clientY);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  return (
    <DraggablePanel
      title="BRUSH STUDIO"
      onClose={onClose}
      initialPosition={initialPosition}
      className="w-64 bg-[#0a0f14] text-white border-gray-800"
    >
      <div className="p-3 flex flex-col gap-4">
        {/* Info Section */}
        <div className="bg-[#686de0] rounded-2xl p-3 shadow-lg shadow-[#686de0]/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <Sparkles size={12} />
              <span className="text-[10px] font-bold tracking-wider uppercase truncate max-w-[120px]">
                {MANGA_BRUSHES.find(b => b.id === brushType)?.name || 'Custom'}
              </span>
            </div>
            <div className="text-[10px] font-mono text-white/80 tracking-wider font-semibold">
              S:{Math.round(brushSize)} O:{Math.round(brushOpacity * 100)}%
            </div>
          </div>
        </div>

        {/* Brush Selector */}
        <div className="bg-[#121a23] rounded-2xl p-2 border border-gray-800/50">
          <div className="grid grid-cols-4 gap-2">
            {MANGA_BRUSHES.map(brush => {
              const Icon = brush.icon;
              const isActive = brushType === brush.id;
              return (
                <button
                  key={brush.id}
                  onClick={() => setBrushType(brush.id)}
                  title={brush.name}
                  className={`flex items-center justify-center aspect-square rounded-xl transition-colors ${
                    isActive ? 'bg-[#4facfe]/20 text-[#4facfe] shadow-inner shadow-[#4facfe]/10' : 'bg-white/5 hover:bg-white/10 text-white/70'
                  }`}
                >
                  <Icon size={14} />
                </button>
              );
            })}
          </div>
        </div>

        {/* 2D Pad for Size & Opacity */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-[9px] text-white/40 font-medium uppercase tracking-wider">Fine-tune Size & Opacity</div>
          <div 
            ref={padRef}
            className="relative w-48 h-48 bg-[#0d141b] rounded-full border border-gray-800 overflow-hidden cursor-crosshair touch-none shadow-inner shadow-black/50"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            {/* Grid Lines */}
            <div className="absolute top-0 bottom-0 left-1/2 w-px bg-white/5" />
            <div className="absolute left-0 right-0 top-1/2 h-px bg-white/5" />
            
            {/* Labels */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[8px] font-bold tracking-widest text-white/20">CRISP</div>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] font-bold tracking-widest text-white/20">ORGANIC</div>
            <div className="absolute left-2 top-1/2 -translate-y-1/2 text-[8px] font-bold tracking-widest text-white/20 -rotate-90 origin-center">FINE</div>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] font-bold tracking-widest text-white/20 rotate-90 origin-center">BROAD</div>

            {/* Crosshair at center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 pointer-events-none rounded-full border border-white/5" />

            {/* Glowing Dot */}
            <div 
              className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full bg-[#4facfe] pointer-events-none flex items-center justify-center transition-transform duration-75"
              style={{ 
                left: `${pos.x}%`, 
                top: `${pos.y}%`,
                boxShadow: '0 0 15px 3px rgba(79, 172, 254, 0.4), inset 0 0 8px rgba(255,255,255,0.8)'
              }}
            >
              <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_8px_white]" />
            </div>
          </div>
        </div>
      </div>
    </DraggablePanel>
  );
};
