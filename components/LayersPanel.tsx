import React, { useState } from 'react';
import { DraggablePanel } from './DraggablePanel';
import { Plus, Eye, EyeOff, Lock, Unlock, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, Type, MessageCircle, ChevronDown, ChevronRight, File } from 'lucide-react';
import { MangaElement, MangaPage } from '../types';

interface LayersPanelProps {
  pages: MangaPage[];
  activePageId: number;
  selectedId: string | null;
  onSelect: (id: string, pageId: number) => void;
  onToggleVisible: (id: string) => void;
  onToggleLock: (id: string) => void;
  onDelete: (id: string) => void;
  onReorder: (id: string, direction: 'up' | 'down') => void;
  onClose: () => void;
  initialPosition?: { x: number; y: number };
}

export const LayersPanel: React.FC<LayersPanelProps> = ({ 
  pages,
  activePageId,
  selectedId, 
  onSelect, 
  onToggleVisible, 
  onToggleLock, 
  onDelete, 
  onReorder,
  onClose, 
  initialPosition 
}) => {
  
  const [expandedPages, setExpandedPages] = useState<Record<number, boolean>>(() => {
      const initial: Record<number, boolean> = {};
      pages.forEach(p => initial[p.id] = true);
      return initial;
  });

  const togglePageExpand = (pageId: number) => {
      setExpandedPages(prev => ({ ...prev, [pageId]: !prev[pageId] }));
  };

  const getIcon = (type: string) => {
      switch(type) {
          case 'image': return <ImageIcon size={14} />;
          case 'text': return <Type size={14} />;
          case 'bubble': return <MessageCircle size={14} />;
          default: return <ImageIcon size={14} />;
      }
  };

  const getLabel = (el: MangaElement) => {
      if (el.text) return el.text.substring(0, 20) + (el.text.length > 20 ? '...' : '');
      return `${el.type.charAt(0).toUpperCase() + el.type.slice(1)}`;
  };

  return (
    <DraggablePanel title="Layers" onClose={onClose} initialPosition={initialPosition}>
      <div className="flex flex-col h-[400px]">
        
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
          
          {pages.map((page, pageIndex) => {
              // Display in reverse order (Top layer first)
              const displayElements = [...page.elements].reverse();
              const isExpanded = expandedPages[page.id];
              const isActivePage = activePageId === page.id;

              return (
                  <div key={page.id} className="space-y-1">
                      {/* Page Header */}
                      <div 
                          className={`flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer select-none transition-colors ${isActivePage ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white/80'}`}
                          onClick={() => togglePageExpand(page.id)}
                      >
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          <File size={14} className={isActivePage ? 'text-[#686de0]' : ''} />
                          <span className="text-xs font-bold uppercase tracking-wider">Page {pageIndex + 1}</span>
                          {isActivePage && <div className="w-1.5 h-1.5 rounded-full bg-[#686de0] ml-auto" />}
                      </div>

                      {/* Elements List */}
                      {isExpanded && (
                          <div className="pl-2 space-y-1 border-l border-white/10 ml-2.5">
                              {displayElements.length === 0 && (
                                  <div className="py-2 px-2 text-white/20 text-[10px] italic">
                                      No elements
                                  </div>
                              )}

                              {displayElements.map((layer) => (
                                <div 
                                  key={layer.id}
                                  onClick={() => onSelect(layer.id, page.id)}
                                  className={`
                                    group flex items-center gap-3 p-2 rounded-xl transition-all duration-200 border cursor-pointer
                                    ${selectedId === layer.id
                                      ? 'bg-[#686de0] border-[#686de0] shadow-md shadow-[#686de0]/20' 
                                      : 'bg-white/5 border-transparent hover:bg-white/10'
                                    }
                                  `}
                                >
                                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${selectedId === layer.id ? 'bg-white/20 border-white/20 text-white' : 'bg-black/20 border-white/5 text-white/50'}`}>
                                     {layer.type === 'image' && layer.src ? (
                                         <img src={layer.src} alt="thumbnail" className="w-full h-full object-cover rounded-lg" />
                                     ) : (
                                         getIcon(layer.type)
                                     )}
                                  </div>

                                  <div className="flex-1 min-w-0">
                                     <div className={`text-xs font-semibold truncate ${selectedId === layer.id ? 'text-white' : 'text-white/80'}`}>
                                        {getLabel(layer)}
                                     </div>
                                  </div>

                                  <div className="flex items-center gap-1">
                                     <button 
                                        onClick={(e) => { e.stopPropagation(); onToggleLock(layer.id); }}
                                        className={`p-1.5 rounded-full transition-colors ${selectedId === layer.id ? 'hover:bg-black/20' : 'hover:bg-white/10'} ${layer.locked ? 'text-red-300' : 'text-white/30'}`}
                                     >
                                        {layer.locked ? <Lock size={12} /> : <Unlock size={12} />}
                                     </button>

                                     <button 
                                        onClick={(e) => { e.stopPropagation(); onToggleVisible(layer.id); }}
                                        className={`p-1.5 rounded-full transition-colors ${selectedId === layer.id ? 'hover:bg-black/20' : 'hover:bg-white/10'} ${layer.visible === false ? 'text-white/30' : 'text-white/90'}`}
                                     >
                                        {layer.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                                     </button>

                                     {selectedId === layer.id && (
                                         <div className="flex items-center gap-1 ml-1 pl-1 border-l border-white/20 animate-in fade-in slide-in-from-right-2 duration-200">
                                             <button onClick={(e) => { e.stopPropagation(); onReorder(layer.id, 'up'); }} className="p-1 hover:bg-black/20 rounded-full" title="Bring Forward"><ArrowUp size={12} /></button>
                                             <button onClick={(e) => { e.stopPropagation(); onReorder(layer.id, 'down'); }} className="p-1 hover:bg-black/20 rounded-full" title="Send Backward"><ArrowDown size={12} /></button>
                                             <button onClick={(e) => { e.stopPropagation(); onDelete(layer.id); }} className="p-1 hover:bg-red-500/80 rounded-full text-red-200 hover:text-white" title="Delete"><Trash2 size={12} /></button>
                                         </div>
                                     )}
                                  </div>
                                </div>
                              ))}
                          </div>
                      )}
                  </div>
              );
          })}
          
        </div>

      </div>
    </DraggablePanel>
  );
};