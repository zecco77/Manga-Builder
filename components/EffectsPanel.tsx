import React from 'react';
import { DraggablePanel } from './DraggablePanel';
import { FilterType } from '../types';
import { Wand2, Droplets, Sun, Moon, Grid } from 'lucide-react';

interface EffectsPanelProps {
  onApplyEffect: (type: FilterType) => void;
  onClose: () => void;
  initialPosition?: { x: number; y: number };
}

export const EffectsPanel: React.FC<EffectsPanelProps> = ({
  onApplyEffect,
  onClose,
  initialPosition
}) => {
  const effects = [
    { id: FilterType.GRAYSCALE, name: 'Grayscale', icon: Moon },
    { id: FilterType.INVERT, name: 'Invert', icon: Sun },
    { id: FilterType.BLUR, name: 'Blur', icon: Droplets },
    { id: FilterType.HALFTONE, name: 'Halftone', icon: Grid },
  ];

  return (
    <DraggablePanel title="Effects" onClose={onClose} initialPosition={initialPosition}>
      <div className="grid grid-cols-2 gap-2 min-w-[200px]">
        {effects.map(effect => (
          <button
            key={effect.id}
            onClick={() => onApplyEffect(effect.id)}
            className="flex flex-col items-center justify-center p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-colors gap-2"
          >
            <effect.icon size={24} className="text-white/80" />
            <span className="text-xs font-medium text-white/80">{effect.name}</span>
          </button>
        ))}
      </div>
    </DraggablePanel>
  );
};
