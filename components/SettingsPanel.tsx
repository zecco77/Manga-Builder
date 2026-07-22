import React from 'react';
import { DraggablePanel } from './DraggablePanel';
import { Monitor, Grid, Type, Image as ImageIcon, ToggleLeft, ToggleRight } from 'lucide-react';

interface SettingsPanelProps {
  onClose: () => void;
  initialPosition?: { x: number; y: number };
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ onClose, initialPosition }) => {
  return (
    <DraggablePanel title="Actions" onClose={onClose} initialPosition={initialPosition}>
      <div className="min-h-[300px] flex flex-col gap-1">
        
        <div className="flex gap-4 border-b border-white/5 pb-4 mb-2 overflow-x-auto no-scrollbar">
            <TabItem icon={Monitor} label="Prefs" active />
            <TabItem icon={Grid} label="Canvas" />
            <TabItem icon={ImageIcon} label="Image" />
            <TabItem icon={Type} label="Video" />
        </div>

        <div className="flex-1 space-y-1">
             <SettingsRow label="Light Interface" toggle={false} />
             <SettingsRow label="Right-hand interface" toggle={true} />
             <SettingsRow label="Brush Cursor" toggle={true} />
             <SettingsRow label="Project Canvas" toggle={false} />
             <SettingsRow label="Connect third-party stylus" toggle={false} />
             
             <div className="my-4 h-px bg-white/5" />
             
             <button className="w-full text-left px-3 py-3 rounded-xl text-white/70 hover:bg-white/10 text-sm transition-colors">
                 Edit Pressure Curve
             </button>
             <button className="w-full text-left px-3 py-3 rounded-xl text-white/70 hover:bg-white/10 text-sm transition-colors">
                 Gesture Controls
             </button>
        </div>

      </div>
    </DraggablePanel>
  );
};

const TabItem = ({ icon: Icon, label, active }: any) => (
    <button className={`flex flex-col items-center gap-1 min-w-[50px] ${active ? 'text-white' : 'text-white/40 hover:text-white/60'}`}>
        <Icon size={20} className={active ? 'stroke-current' : ''} strokeWidth={active ? 2.5 : 2} />
        <span className="text-[10px] font-medium">{label}</span>
    </button>
);

const SettingsRow = ({ label, toggle }: any) => (
    <div className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-white/5 group transition-colors">
        <span className="text-sm text-white/70 group-hover:text-white transition-colors">{label}</span>
        <button className={`text-white/30 ${toggle ? 'text-green-400' : ''}`}>
            {toggle ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
        </button>
    </div>
);