import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Edit, Download } from 'lucide-react';
import { MangaPage, MangaElement, Panel } from '../types';
import { generatePanels } from '../App';

interface MangaReaderProps {
  pages: MangaPage[];
  onClose: () => void;
  onEditPage: (pageIndex: number) => void;
}

export const MangaReader: React.FC<MangaReaderProps> = ({ pages, onClose, onEditPage }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [isTwoPage, setIsTwoPage] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsTwoPage(window.innerWidth >= 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePrev = () => {
    setCurrentIndex(prev => Math.max(0, prev - (isTwoPage ? 2 : 1)));
  };

  const handleNext = () => {
    setCurrentIndex(prev => Math.min(pages.length - 1, prev + (isTwoPage ? 2 : 1)));
  };

  const currentPages = isTwoPage 
    ? [pages[currentIndex], pages[currentIndex + 1]].filter(Boolean)
    : [pages[currentIndex]];

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col animate-in fade-in duration-300">
      {/* Top Bar */}
      <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-black/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <h2 className="text-white font-bold text-lg">Manga Reader</h2>
          <span className="text-white/50 text-sm">
            Page {currentIndex + 1} {isTwoPage && currentIndex + 1 < pages.length ? `- ${currentIndex + 2}` : ''} of {pages.length}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button onClick={() => setScale(s => Math.max(0.5, s - 0.25))} className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
            <ZoomOut size={20} />
          </button>
          <span className="text-white/70 text-sm w-12 text-center">{Math.round(scale * 100)}%</span>
          <button onClick={() => setScale(s => Math.min(3, s + 0.25))} className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
            <ZoomIn size={20} />
          </button>
          <div className="w-px h-6 bg-white/20 mx-2" />
          <button 
            onClick={() => onEditPage(currentIndex)}
            className="flex items-center gap-2 px-4 py-2 bg-[#686de0] hover:bg-[#535cbe] text-white rounded-lg font-medium transition-colors"
          >
            <Edit size={16} />
            Edit Page
          </button>
          <button onClick={onClose} className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-2">
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Reader Area */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-8 relative">
        <div 
          className="flex gap-8 transition-transform duration-300 origin-center"
          style={{ transform: `scale(${scale})` }}
        >
          {currentPages.map((page, idx) => (
            <div key={page.id} className="relative bg-white shadow-2xl" style={{ width: 800, height: 1131 }}>
              <ReadOnlyPage page={page} />
            </div>
          ))}
        </div>

        {/* Navigation Overlays */}
        <button 
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="absolute left-8 top-1/2 -translate-y-1/2 p-4 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-all disabled:opacity-0 disabled:pointer-events-none"
        >
          <ChevronLeft size={32} />
        </button>
        <button 
          onClick={handleNext}
          disabled={currentIndex + (isTwoPage ? 2 : 1) >= pages.length}
          className="absolute right-8 top-1/2 -translate-y-1/2 p-4 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-all disabled:opacity-0 disabled:pointer-events-none"
        >
          <ChevronRight size={32} />
        </button>
      </div>
    </div>
  );
};

const ReadOnlyPage: React.FC<{ page: MangaPage }> = ({ page }) => {
  const panels = page.panels && page.panels.length > 0 
    ? page.panels 
    : generatePanels(page.layout || 'plain', 20, 20);

  return (
    <div className="w-full h-full relative overflow-hidden bg-white">
      {/* Clip Path Definition */}
      {panels.length > 0 && (
        <svg width="0" height="0" className="absolute pointer-events-none">
          <defs>
            <clipPath id={`panels-clip-${page.id}`} clipPathUnits="objectBoundingBox">
              {panels.map((panel, i) => (
                <polygon 
                  key={i} 
                  points={panel.points.map(p => `${p.x},${p.y}`).join(' ')} 
                />
              ))}
            </clipPath>
          </defs>
        </svg>
      )}

      {/* Elements Container without global Clip Path */}
      <div className="absolute inset-0 z-0">
        {page.elements.map(el => {
          const isImage = el.type === 'image';
          return (
            <div 
              key={el.id} 
              className="absolute inset-0"
              style={{ clipPath: isImage && panels.length > 0 ? `url(#panels-clip-${page.id})` : 'none' }}
            >
              <ReadOnlyElement element={el} />
            </div>
          );
        })}
      </div>

      {/* Panel Borders */}
      {panels.length > 0 && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
          {panels.map((panel, i) => (
            <polygon
              key={panel.id}
              points={panel.points.map(p => `${p.x * 100}%,${p.y * 100}%`).join(' ')}
              fill="none"
              stroke="#000"
              strokeWidth="4"
            />
          ))}
        </svg>
      )}
    </div>
  );
};

const ReadOnlyElement: React.FC<{ element: MangaElement }> = ({ element }) => {
  const { type, x, y, width, height, rotation = 0, src, text, bubbleStyle, color, fontSizeScale = 1, fontWeight, fontFamily, textAlign } = element;

  const style: React.CSSProperties = {
    position: 'absolute',
    left: `${x * 100}%`,
    top: `${y * 100}%`,
    width: `${width * 100}%`,
    height: height ? `${height * 100}%` : 'auto',
    transform: `rotate(${rotation}deg)`,
    transformOrigin: 'center center',
  };

  if (type === 'image' && src) {
    return (
      <div style={style}>
        <img src={src} alt="" className="w-full h-full object-cover" />
      </div>
    );
  }

  if (type === 'bubble' || type === 'text') {
    const isBubble = type === 'bubble';
    
    const commonStyle: React.CSSProperties = {
        color: color || '#000000',
        fontWeight: fontWeight || 'normal',
        fontFamily: fontFamily || 'inherit',
        textAlign: textAlign || 'center',
        fontSize: `${fontSizeScale * 16}px`
    };

    if (isBubble) {
      return (
        <div style={style} className="flex items-center justify-center">
          <div className={`
              w-full h-full flex items-center justify-center p-3 pointer-events-none
              ${bubbleStyle === 'box' ? 'bg-white border-2 border-black rounded-lg' : 
                bubbleStyle === 'think' ? 'bg-white border-2 border-black rounded-[50%]' : 
                bubbleStyle === 'shout' ? 'bg-white border-2 border-black' : 
                'bg-white border-2 border-black rounded-[50%]' 
               }
          `}
          style={{
              clipPath: bubbleStyle === 'shout' 
                ? 'polygon(0% 0%, 100% 0%, 100% 75%, 75% 75%, 75% 100%, 50% 75%, 0% 75%)'
                : undefined,
               boxShadow: bubbleStyle !== 'shout' ? '2px 2px 0px rgba(0,0,0,0.1)' : 'none',
          }}
          >
              <p className="select-none whitespace-pre-wrap leading-tight w-full break-words" 
                 style={commonStyle}>
                {text}
              </p>
          </div>
        </div>
      );
    } else {
      const isWhiteText = color === '#FFFFFF';
      const shadowColor = isWhiteText ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.8)';
      const shadowColorSolid = isWhiteText ? 'rgba(0,0,0,1)' : 'rgba(255,255,255,1)';
      
      return (
        <div style={style} className={`flex items-center p-1 pointer-events-none ${
            textAlign === 'left' ? 'justify-start' : 
            textAlign === 'right' ? 'justify-end' : 'justify-center'
        }`}>
            <p className="select-none whitespace-pre-wrap leading-tight w-full break-words" 
               style={{
                   ...commonStyle,
                   textShadow: `
                    -1px -1px 0 ${shadowColorSolid},  
                     1px -1px 0 ${shadowColorSolid},
                    -1px  1px 0 ${shadowColorSolid},
                     1px  1px 0 ${shadowColorSolid},
                     0px  2px 4px ${shadowColor}
                   `
               }}>
              {text}
            </p>
        </div>
      );
    }
  }

  return null;
};
