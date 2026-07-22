import React, { useState, useEffect } from 'react';
import { DraggablePanel } from './DraggablePanel';
import { Sliders, Grid, Hash, Copy } from 'lucide-react';

const hexToHsb = (hex: string) => {
  hex = hex.replace(/^#/, '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, v = max;
  const d = max - min;
  s = max === 0 ? 0 : d / max;

  if (max !== min) {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), b: Math.round(v * 100) };
};

const hsbToHex = (h: number, s: number, b: number) => {
  s /= 100;
  b /= 100;
  const k = (n: number) => (n + h / 60) % 6;
  const f = (n: number) => b * (1 - s * Math.max(0, Math.min(k(n), 4 - k(n), 1)));
  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(f(5))}${toHex(f(3))}${toHex(f(1))}`;
};

const hexToRgb = (hex: string) => {
  hex = hex.replace(/^#/, '');
  return {
    r: parseInt(hex.substring(0, 2), 16),
    g: parseInt(hex.substring(2, 4), 16),
    b: parseInt(hex.substring(4, 6), 16)
  };
};

const rgbToHex = (r: number, g: number, b: number) => {
  const toHex = (c: number) => {
    const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

interface ColorPanelProps {
  color: string;
  onChange: (color: string) => void;
  onClose: () => void;
  initialPosition?: { x: number; y: number };
}

export const ColorPanel: React.FC<ColorPanelProps> = ({ color, onChange, onClose, initialPosition }) => {
  const [activeView, setActiveView] = useState<'CLASSIC' | 'PALETTES'>('CLASSIC');
  const [colorMode, setColorMode] = useState<'HSB' | 'RGB'>('HSB');
  
  const [hsb, setHsb] = useState(() => hexToHsb(color));
  const [rgb, setRgb] = useState(() => hexToRgb(color));
  const [hexInput, setHexInput] = useState(color);

  useEffect(() => {
    if (color.toLowerCase() !== hsbToHex(hsb.h, hsb.s, hsb.b).toLowerCase()) {
      const newHsb = hexToHsb(color);
      const newRgb = hexToRgb(color);
      setHsb(newHsb);
      setRgb(newRgb);
      setHexInput(color);
    }
  }, [color]);

  const handleHsbChange = (h: number, s: number, b: number) => {
    setHsb({ h, s, b });
    const newHex = hsbToHex(h, s, b);
    setRgb(hexToRgb(newHex));
    setHexInput(newHex);
    onChange(newHex);
  };

  const handleRgbChange = (r: number, g: number, b: number) => {
    setRgb({ r, g, b });
    const newHex = rgbToHex(r, g, b);
    setHsb(hexToHsb(newHex));
    setHexInput(newHex);
    onChange(newHex);
  };

  const handleHexSubmit = (e: React.FocusEvent<HTMLInputElement> | React.FormEvent) => {
    let val = hexInput;
    if (!val.startsWith('#')) val = '#' + val;
    if (/^#[0-9A-F]{6}$/i.test(val)) {
       const newHsb = hexToHsb(val);
       setHsb(newHsb);
       setRgb(hexToRgb(val));
       onChange(val);
    } else {
       setHexInput(color);
    }
  };

  return (
    <DraggablePanel title="Colors" onClose={onClose} initialPosition={initialPosition}>
      
      <div className="min-h-[320px]">
        {activeView === 'CLASSIC' && (
            <>
                <div className="flex bg-black/20 p-1 rounded-xl mb-6 border border-white/5">
                    <button 
                    onClick={() => setColorMode('HSB')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${colorMode === 'HSB' ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/5' : 'text-white/40 hover:text-white'}`}
                    >
                    HSB
                    </button>
                    <button 
                    onClick={() => setColorMode('RGB')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${colorMode === 'RGB' ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/5' : 'text-white/40 hover:text-white'}`}
                    >
                    RGB
                    </button>
                </div>

                <div className="space-y-6 px-1">
                    {colorMode === 'HSB' ? (
                        <>
                            <ColorSlider label="H" value={hsb.h} max={360} unit="°" 
                                background='linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)'
                                onChange={(v: number) => handleHsbChange(v, hsb.s, hsb.b)}
                            />
                            <ColorSlider label="S" value={hsb.s} max={100} unit="%"
                                background={`linear-gradient(to right, #808080, ${hsbToHex(hsb.h, 100, 100)})`}
                                onChange={(v: number) => handleHsbChange(hsb.h, v, hsb.b)}
                            />
                            <ColorSlider label="B" value={hsb.b} max={100} unit="%"
                                background={`linear-gradient(to right, #000000, #ffffff)`}
                                onChange={(v: number) => handleHsbChange(hsb.h, hsb.s, v)}
                            />
                        </>
                    ) : (
                        <>
                            <ColorSlider label="R" value={rgb.r} max={255} unit=""
                                background={`linear-gradient(to right, #000000, #ff0000)`}
                                onChange={(v: number) => handleRgbChange(v, rgb.g, rgb.b)}
                            />
                            <ColorSlider label="G" value={rgb.g} max={255} unit=""
                                background={`linear-gradient(to right, #000000, #00ff00)`}
                                onChange={(v: number) => handleRgbChange(rgb.r, v, rgb.b)}
                            />
                            <ColorSlider label="B" value={rgb.b} max={255} unit=""
                                background={`linear-gradient(to right, #000000, #0000ff)`}
                                onChange={(v: number) => handleRgbChange(rgb.r, rgb.g, v)}
                            />
                        </>
                    )}
                </div>

                <div className="mt-8 flex items-center justify-between bg-black/20 p-3 rounded-xl border border-white/5">
                    <span className="text-sm font-medium text-white/40">Hexadecimal</span>
                    <div className="flex items-center gap-2">
                        <span className="text-white/30 font-mono">#</span>
                        <input 
                            type="text" 
                            value={hexInput.replace('#', '').toUpperCase()}
                            onChange={(e) => setHexInput(e.target.value)}
                            onBlur={handleHexSubmit}
                            onKeyDown={(e) => e.key === 'Enter' && handleHexSubmit(e)}
                            className="bg-transparent w-20 text-right text-sm text-white font-mono tracking-wider focus:outline-none uppercase"
                            maxLength={6}
                        />
                    </div>
                </div>
            </>
        )}

        {activeView === 'PALETTES' && (
            <div className="grid grid-cols-5 gap-3 p-1">
                {[
                  '#FF3B30', '#FF9500', '#FFCC00', '#4CD964', '#5AC8FA', 
                  '#007AFF', '#5856D6', '#FF2D55', '#A2845E', '#8E8E93',
                  '#E5E5EA', '#D1D1D6', '#C7C7CC', '#AEAEB2', '#8E8E93',
                  '#636366', '#48484A', '#3A3A3C', '#2C2C2E', '#1C1C1E',
                  '#000000', '#FFFFFF', '#6366F1', '#EC4899', '#14B8A6'
                ].map((c, i) => (
                    <button
                        key={i}
                        onClick={() => onChange(c)}
                        className="w-10 h-10 rounded-lg shadow-sm border border-white/5 relative group overflow-hidden"
                        style={{ backgroundColor: c }}
                    >
                        {color.toLowerCase() === c.toLowerCase() && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full shadow-md" />
                            </div>
                        )}
                    </button>
                ))}
            </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-white/5 flex justify-between px-4">
          <NavItem icon={Sliders} label="Classic" active={activeView === 'CLASSIC'} onClick={() => setActiveView('CLASSIC')} />
          <NavItem icon={Grid} label="Palettes" active={activeView === 'PALETTES'} onClick={() => setActiveView('PALETTES')} />
          <NavItem icon={Hash} label="Values" active={false} onClick={() => {}} disabled />
          <NavItem icon={Copy} label="Harmony" active={false} onClick={() => {}} disabled />
      </div>

    </DraggablePanel>
  );
};

const ColorSlider = ({ label, value, max, unit, background, onChange }: any) => (
    <div className="flex items-center gap-4">
        <span className="text-xs font-bold text-white/40 w-3">{label}</span>
        <div className="relative flex-1 h-5 group">
            <div className="absolute inset-0 rounded-full ring-1 ring-white/10 overflow-hidden" style={{ background }} />
            <input 
                type="range" min="0" max={max} value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div 
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.5)] ring-1 ring-black/10 transform -translate-x-1/2 transition-transform duration-75 group-active:scale-110" 
                style={{ left: `${(value / max) * 100}%` }} 
            />
        </div>
        <span className="text-xs font-bold text-white/60 w-9 text-right tabular-nums">{value}{unit}</span>
    </div>
);

const NavItem = ({ icon: Icon, label, active, onClick, disabled }: any) => (
    <button 
        onClick={onClick}
        disabled={disabled}
        className={`flex flex-col items-center gap-1 ${active ? 'text-[#686de0]' : 'text-white/40'} ${disabled ? 'opacity-30 cursor-not-allowed' : 'hover:text-white'}`}
    >
        <Icon size={18} strokeWidth={2.5} />
        <span className="text-[9px] font-medium tracking-wide">{label}</span>
    </button>
);