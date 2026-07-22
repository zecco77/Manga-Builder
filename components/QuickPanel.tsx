import React from 'react';
import { DraggablePanel } from './DraggablePanel';
import { Undo, Trash2, Download, ZoomIn, ZoomOut, Maximize, Save } from 'lucide-react';

interface QuickPanelProps {
  onClose: () => void;
  onUndo: () => void;
  onClear: () => void;
  onSave: () => void;
  initialPosition?: { x: number; y: number };
}

export const QuickPanel: React.FC<QuickPanelProps> = ({ 
  onClose, 
  onUndo, 
  onClear, 
  onSave, 
  initialPosition 
}) => {
  return (
    <DraggablePanel title="Quick Actions" onClose={onClose} initialPosition={initialPosition}>
      <div className="grid grid-cols-3 gap-3 min-w-[240px]">
        
        <QuickAction icon={Undo} label="Undo" onClick={onUndo} color="text-yellow-400" />
        <QuickAction icon={Trash2} label="Clear" onClick={onClear} color="text-red-400" />
        <QuickAction icon={Save} label="Save" onClick={onSave} color="text-green-400" />
        
        <div className="col-span-3 h-px bg-white/10 my-1" />

        <QuickAction icon={ZoomIn} label="Zoom In" onClick={() => {}} disabled />
        <QuickAction icon={ZoomOut} label="Zoom Out" onClick={() => {}} disabled />
        <QuickAction icon={Maximize} label="Fit" onClick={() => {}} disabled />

      </div>
    </DraggablePanel>
  );
};

const QuickAction = ({ icon: Icon, label, onClick, color = "text-white/80", disabled }: any) => (
  <button 
    onClick={onClick}
    disabled={disabled}
    className={`
      flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-white/5 
      bg-white/5 transition-all duration-200
      ${disabled ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/10 hover:scale-105 active:scale-95'}
    `}
  >
    <Icon size={20} className={color} strokeWidth={2.5} />
    <span className="text-[10px] font-medium text-white/50 uppercase tracking-wide">{label}</span>
  </button>
);