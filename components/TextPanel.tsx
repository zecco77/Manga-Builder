import React, { useState, useEffect } from 'react';
import { DraggablePanel } from './DraggablePanel';
import { Type, Palette, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { FONTS } from './BubblesPanel';
import { MangaElement } from '../types';

interface TextPanelProps {
  onAddText: (text: string, color: string, options?: { fontSizeScale?: number, textAlign?: 'left' | 'center' | 'right', fontFamily?: string }) => void;
  onUpdateText?: (updates: Partial<MangaElement>) => void;
  selectedElement?: MangaElement | null;
  onClose: () => void;
  initialPosition?: { x: number; y: number };
}

export const TextPanel: React.FC<TextPanelProps> = ({ onAddText, onUpdateText, selectedElement, onClose, initialPosition }) => {
  const [text, setText] = useState("Sample Text");
  const [color, setColor] = useState("#000000");
  const [fontFamily, setFontFamily] = useState(FONTS[4].value); // Default to Anime Ace
  const [fontSizeScale, setFontSizeScale] = useState(1);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');

  const colors = ['#000000', '#FFFFFF', '#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];

  // Sync state with selected element if it's a text element
  useEffect(() => {
    if (selectedElement && selectedElement.type === 'text') {
      if (selectedElement.text !== undefined) setText(selectedElement.text);
      if (selectedElement.color !== undefined) setColor(selectedElement.color);
      if (selectedElement.fontFamily !== undefined) setFontFamily(selectedElement.fontFamily);
      if (selectedElement.fontSizeScale !== undefined) setFontSizeScale(selectedElement.fontSizeScale);
      if (selectedElement.textAlign !== undefined) setTextAlign(selectedElement.textAlign);
    }
  }, [selectedElement]);

  const handleTextChange = (newText: string) => {
    setText(newText);
    if (selectedElement && selectedElement.type === 'text' && onUpdateText) {
      onUpdateText({ text: newText });
    }
  };

  const handleColorChange = (newColor: string) => {
    setColor(newColor);
    if (selectedElement && selectedElement.type === 'text' && onUpdateText) {
      onUpdateText({ color: newColor });
    }
  };

  const handleFontFamilyChange = (newFont: string) => {
    setFontFamily(newFont);
    if (selectedElement && selectedElement.type === 'text' && onUpdateText) {
      onUpdateText({ fontFamily: newFont });
    }
  };

  const handleFontSizeChange = (newScale: number) => {
    setFontSizeScale(newScale);
    if (selectedElement && selectedElement.type === 'text' && onUpdateText) {
      onUpdateText({ fontSizeScale: newScale });
    }
  };

  const handleTextAlignChange = (newAlign: 'left' | 'center' | 'right') => {
    setTextAlign(newAlign);
    if (selectedElement && selectedElement.type === 'text' && onUpdateText) {
      onUpdateText({ textAlign: newAlign });
    }
  };

  const isEditing = selectedElement && selectedElement.type === 'text';

  return (
    <DraggablePanel title={isEditing ? "Edit Text" : "Add Text"} onClose={onClose} initialPosition={initialPosition}>
      <div className="flex flex-col gap-5 min-h-[250px]">
        
        <div>
             <span className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3 block">Content</span>
             <textarea 
                className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-sm placeholder:text-white/20 focus:outline-none focus:border-white/20 transition-colors resize-none h-24"
                style={{
                    fontFamily: fontFamily === 'cursive' ? '"Comic Sans MS", "Chalkboard SE", sans-serif' : fontFamily,
                    textAlign: textAlign,
                    color: color
                }}
                placeholder="Type here..."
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

        <div>
            <div className="flex items-center gap-2 mb-3">
                <Palette size={14} className="text-white/40" />
                <span className="text-xs font-bold text-white/40 uppercase tracking-wider">Color</span>
            </div>
            <div className="flex gap-2 flex-wrap">
                {colors.map(c => (
                    <button
                        key={c}
                        onClick={() => handleColorChange(c)}
                        className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-white scale-110' : 'border-transparent hover:scale-105'} transition-all shadow-sm`}
                        style={{ backgroundColor: c }}
                    />
                ))}
            </div>
        </div>

        <button 
            onClick={() => onAddText(text, color, { fontSizeScale, textAlign, fontFamily })}
            className="mt-auto w-full bg-white text-black py-3 rounded-xl font-bold text-sm hover:bg-white/90 transition-colors shadow-lg shadow-white/10 active:scale-95 duration-100"
        >
            {isEditing ? "Add New Text" : "Add to Page"}
        </button>

      </div>
    </DraggablePanel>
  );
};

const AlignBtn = ({ icon: Icon, active, onClick }: any) => (
    <button onClick={onClick} className={`flex-1 py-1.5 flex justify-center rounded-lg transition-colors ${active ? 'bg-white/10 text-white shadow-sm' : 'text-white/30 hover:text-white'}`}>
        <Icon size={18} />
    </button>
);