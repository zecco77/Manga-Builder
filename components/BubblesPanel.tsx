import React, { useState, useEffect } from 'react';
import { DraggablePanel } from './DraggablePanel';
import { Type, AlignLeft, AlignCenter, AlignRight, MessageCircle, MessageSquare, Cloud, Star } from 'lucide-react';
import { BubbleStyle, MangaElement } from '../types';

interface BubblesPanelProps {
  onAddBubble: (text: string, style: BubbleStyle, options?: { fontSizeScale?: number, textAlign?: 'left' | 'center' | 'right', fontFamily?: string }) => void;
  onUpdateBubble?: (updates: Partial<MangaElement>) => void;
  selectedElement?: MangaElement | null;
  onClose: () => void;
  initialPosition?: { x: number; y: number };
}

export const FONTS = [
  { name: 'Sans Serif', value: 'sans-serif' },
  { name: 'Serif', value: 'serif' },
  { name: 'Monospace', value: 'monospace' },
  { name: 'Cursive', value: 'cursive' },
  { name: 'Anime Ace', value: '"Anime Ace", sans-serif' },
  { name: 'Wild Words', value: '"Wild Words", sans-serif' },
  { name: 'CC Meanwhile', value: '"CC Meanwhile", sans-serif' },
  { name: 'Komika Axis', value: '"Komika Axis", sans-serif' },
  { name: 'Manga Temple', value: '"Manga Temple", sans-serif' },
  { name: 'Badaboom', value: '"Badaboom BB", sans-serif' },
  { name: 'Blambot Classic', value: '"Blambot Classic", sans-serif' },
  { name: 'Action Man', value: '"Action Man", sans-serif' },
  { name: 'Digital Strip', value: '"Digital Strip", sans-serif' },
  { name: 'Komika Title', value: '"Komika Title", sans-serif' }
];

export const BubblesPanel: React.FC<BubblesPanelProps> = ({ onAddBubble, onUpdateBubble, selectedElement, onClose, initialPosition }) => {
  const [text, setText] = useState("Hello!");
  const [selectedStyle, setSelectedStyle] = useState<BubbleStyle>('speak');
  const [fontSizeScale, setFontSizeScale] = useState(1);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');
  const [fontFamily, setFontFamily] = useState(FONTS[4].value); // Default to Anime Ace

  // Sync state with selected element if it's a bubble
  useEffect(() => {
    if (selectedElement && selectedElement.type === 'bubble') {
      if (selectedElement.text !== undefined) setText(selectedElement.text);
      if (selectedElement.bubbleStyle !== undefined) setSelectedStyle(selectedElement.bubbleStyle);
      if (selectedElement.fontSizeScale !== undefined) setFontSizeScale(selectedElement.fontSizeScale);
      if (selectedElement.textAlign !== undefined) setTextAlign(selectedElement.textAlign);
      if (selectedElement.fontFamily !== undefined) setFontFamily(selectedElement.fontFamily);
    }
  }, [selectedElement]);

  const handleTextChange = (newText: string) => {
    setText(newText);
    if (selectedElement && selectedElement.type === 'bubble' && onUpdateBubble) {
      onUpdateBubble({ text: newText });
    }
  };

  const handleStyleChange = (newStyle: BubbleStyle) => {
    setSelectedStyle(newStyle);
    if (selectedElement && selectedElement.type === 'bubble' && onUpdateBubble) {
      onUpdateBubble({ bubbleStyle: newStyle });
    }
  };

  const handleFontSizeChange = (newScale: number) => {
    setFontSizeScale(newScale);
    if (selectedElement && selectedElement.type === 'bubble' && onUpdateBubble) {
      onUpdateBubble({ fontSizeScale: newScale });
    }
  };

  const handleTextAlignChange = (newAlign: 'left' | 'center' | 'right') => {
    setTextAlign(newAlign);
    if (selectedElement && selectedElement.type === 'bubble' && onUpdateBubble) {
      onUpdateBubble({ textAlign: newAlign });
    }
  };

  const handleFontFamilyChange = (newFont: string) => {
    setFontFamily(newFont);
    if (selectedElement && selectedElement.type === 'bubble' && onUpdateBubble) {
      onUpdateBubble({ fontFamily: newFont });
    }
  };

  const isEditing = selectedElement && selectedElement.type === 'bubble';

  return (
    <DraggablePanel title={isEditing ? "Edit Bubble" : "Text Bubbles"} onClose={onClose} initialPosition={initialPosition}>
      <div className="flex flex-col gap-5 min-h-[360px]">
        
        <div>
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3 block">Bubble Style</span>
            <div className="grid grid-cols-4 gap-3">
                <BubbleOption 
                    icon={MessageCircle} 
                    label="Speak" 
                    active={selectedStyle === 'speak'} 
                    onClick={() => handleStyleChange('speak')} 
                />
                <BubbleOption 
                    icon={Cloud} 
                    label="Think" 
                    active={selectedStyle === 'think'} 
                    onClick={() => handleStyleChange('think')} 
                />
                <BubbleOption 
                    icon={Star} 
                    label="Shout" 
                    active={selectedStyle === 'shout'} 
                    onClick={() => handleStyleChange('shout')} 
                />
                <BubbleOption 
                    icon={MessageSquare} 
                    label="Box" 
                    active={selectedStyle === 'box'} 
                    onClick={() => handleStyleChange('box')} 
                />
            </div>
        </div>

        <div>
             <span className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3 block">Content</span>
             <textarea 
                className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-sm placeholder:text-white/20 focus:outline-none focus:border-white/20 transition-colors resize-none h-20"
                style={{
                    fontFamily: fontFamily === 'cursive' ? '"Comic Sans MS", "Chalkboard SE", sans-serif' : fontFamily,
                    textAlign: textAlign,
                    color: 'white'
                }}
                placeholder="Type your dialogue here..."
                value={text}
                onChange={(e) => handleTextChange(e.target.value)}
             />
        </div>

        <div>
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3 block">Typography</span>
            
            <div className="bg-white/5 border border-white/5 rounded-xl p-2 flex justify-between items-center mb-3">
                <select 
                    value={fontFamily}
                    onChange={(e) => handleFontFamilyChange(e.target.value)}
                    className="bg-transparent text-white/80 text-sm font-medium focus:outline-none w-full cursor-pointer"
                >
                    {FONTS.map(f => (
                        <option key={f.value} value={f.value} className="bg-[#1c1c1e] text-white">{f.name}</option>
                    ))}
                </select>
            </div>

            <div className="flex items-center gap-3 mb-4">
                <Type size={16} className="text-white/40" />
                <input 
                    type="range" 
                    min="0.5" 
                    max="2" 
                    step="0.1" 
                    value={fontSizeScale}
                    onChange={(e) => handleFontSizeChange(parseFloat(e.target.value))}
                    className="flex-1 accent-white"
                />
                <span className="text-xs text-white/40 font-mono w-8 text-right">{Math.round(fontSizeScale * 14)}px</span>
            </div>

            <div className="flex bg-white/5 rounded-xl p-1 border border-white/5">
                <AlignBtn icon={AlignLeft} active={textAlign === 'left'} onClick={() => handleTextAlignChange('left')} />
                <AlignBtn icon={AlignCenter} active={textAlign === 'center'} onClick={() => handleTextAlignChange('center')} />
                <AlignBtn icon={AlignRight} active={textAlign === 'right'} onClick={() => handleTextAlignChange('right')} />
            </div>
        </div>

        <button 
            onClick={() => onAddBubble(text, selectedStyle, { fontSizeScale, textAlign, fontFamily })}
            className="mt-auto w-full bg-white text-black py-3 rounded-xl font-bold text-sm hover:bg-white/90 transition-colors shadow-lg shadow-white/10 active:scale-95 duration-100"
        >
            {isEditing ? "Add New Bubble" : "Add Bubble"}
        </button>

      </div>
    </DraggablePanel>
  );
};

const BubbleOption = ({ icon: Icon, label, active, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`
            flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-200
            ${active 
                ? 'bg-white text-black border-white shadow-lg scale-105' 
                : 'bg-white/5 text-white/40 border-transparent hover:bg-white/10 hover:text-white'
            }
        `}
    >
        <Icon size={24} strokeWidth={active ? 2.5 : 2} fill={active ? "currentColor" : "none"} />
        <span className="text-[10px] font-bold uppercase">{label}</span>
    </button>
);

const AlignBtn = ({ icon: Icon, active, onClick }: any) => (
    <button onClick={onClick} className={`flex-1 py-1.5 flex justify-center rounded-lg transition-colors ${active ? 'bg-white/10 text-white shadow-sm' : 'text-white/30 hover:text-white'}`}>
        <Icon size={18} />
    </button>
);