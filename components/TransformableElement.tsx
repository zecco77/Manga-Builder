import React, { useRef, useState, useEffect } from 'react';
import { MangaElement } from '../types';
import { Trash2, Pencil, Bold, AlignLeft, AlignCenter, AlignRight, Type, Palette, Lock, Plus, Minus, RotateCw } from 'lucide-react';

interface TransformableElementProps {
  element: MangaElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (updates: Partial<MangaElement>) => void;
  onDelete: () => void;
  containerSize: { width: number; height: number };
  scale?: number;
  onDragEnd?: (e: React.PointerEvent) => void;
}

export const TransformableElement: React.FC<TransformableElementProps> = ({
  element,
  isSelected,
  onSelect,
  onChange,
  onDelete,
  containerSize,
  scale = 1,
  onDragEnd
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const startPos = useRef({ x: 0, y: 0 });
  const startDims = useRef({ x: 0, y: 0, w: 0, h: 0, rotation: 0 });
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textAreaRef.current) {
        textAreaRef.current.focus();
        const val = textAreaRef.current.value;
        textAreaRef.current.setSelectionRange(val.length, val.length);
    }
  }, [isEditing]);

  const x = element.x * containerSize.width;
  const y = element.y * containerSize.height;
  const w = element.width * containerSize.width;
  const h = (element.height || element.width) * containerSize.height; 
  const rotation = element.rotation || 0;

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation(); 
    onSelect();
    
    if (element.locked) return;
    if (isEditing) return;

    if ((e.target as HTMLElement).closest('[data-no-drag]')) return;

    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startDims.current = { x, y, w, h, rotation };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handleResizeDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (element.locked) return;

    setIsResizing(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startDims.current = { x, y, w, h, rotation };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handleRotateDown = (e: React.PointerEvent) => {
      e.stopPropagation();
      e.preventDefault();
      if (element.locked) return;

      setIsRotating(true);
      // Calculate center in screen coordinates
      const rect = (e.currentTarget as HTMLElement).closest('.group')?.getBoundingClientRect();
      if (rect) {
          startPos.current = { 
              x: rect.left + rect.width / 2, 
              y: rect.top + rect.height / 2 
          };
      }
      startDims.current = { x, y, w, h, rotation };
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (containerSize.width === 0 || containerSize.height === 0) return;
    if (element.locked) return;

    if (isDragging) {
      const dx = (e.clientX - startPos.current.x) / scale;
      const dy = (e.clientY - startPos.current.y) / scale;
      
      const newX = (startDims.current.x + dx) / containerSize.width;
      const newY = (startDims.current.y + dy) / containerSize.height;

      onChange({ x: newX, y: newY });
    } else if (isResizing) {
      const dx = (e.clientX - startPos.current.x) / scale;
      const dy = (e.clientY - startPos.current.y) / scale;
      
      // Rotate delta back to local space
      const rad = -rotation * (Math.PI / 180);
      const dxLocal = dx * Math.cos(rad) - dy * Math.sin(rad);
      const dyLocal = dx * Math.sin(rad) + dy * Math.cos(rad);

      const newW = Math.max(30, startDims.current.w + dxLocal);
      let newH = startDims.current.h;

      if (element.type === 'image') {
          const aspectRatio = startDims.current.w / startDims.current.h;
          newH = newW / aspectRatio;
      } else {
          newH = Math.max(30, startDims.current.h + dyLocal);
      }

      onChange({ 
          width: newW / containerSize.width,
          height: newH / containerSize.height
      });
    } else if (isRotating) {
        // Calculate angle relative to center
        const cx = startPos.current.x; // Center x stored in startPos
        const cy = startPos.current.y; // Center y stored in startPos
        
        const angle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
        // Snap to 45 degrees if shift held? 
        // For now just raw angle. 
        // We need to offset by -90 because 0 is right, but handle is usually top or we want intuitive rotation.
        // Actually, let's just use the angle difference if we tracked start angle, but absolute angle is fine.
        // Let's assume the handle is at the top (-90 deg relative to center).
        // So if mouse is at -90 deg, rotation should be 0.
        // angle - (-90) = angle + 90.
        
        // Better: Calculate angle from center to mouse.
        // The handle is at the bottom right in this UI? No, I'll put it at top.
        // If handle is at top, it's -90 degrees.
        // So rotation = angle + 90.
        
        let newRotation = angle + 90;
        if (e.shiftKey) {
            newRotation = Math.round(newRotation / 15) * 15;
        }
        onChange({ rotation: newRotation });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging && onDragEnd) {
        onDragEnd(e);
    }
    setIsDragging(false);
    setIsResizing(false);
    setIsRotating(false);
    if(e.currentTarget) (e.currentTarget as Element).releasePointerCapture(e.pointerId);
  };

  // --- Text Style Helpers ---

  const toggleBold = (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange({ fontWeight: element.fontWeight === 'bold' ? 'normal' : 'bold' });
  };

  const cycleAlign = (e: React.MouseEvent) => {
      e.stopPropagation();
      const map: Record<string, 'left' | 'center' | 'right'> = { 'left': 'center', 'center': 'right', 'right': 'left' };
      onChange({ textAlign: map[element.textAlign || 'center'] });
  };

  const cycleFont = (e: React.MouseEvent) => {
      e.stopPropagation();
      const fonts = [
          'sans-serif', 
          'serif', 
          'monospace', 
          'cursive',
          '"Anime Ace", sans-serif',
          '"Wild Words", sans-serif',
          '"CC Meanwhile", sans-serif',
          '"Komika Axis", sans-serif',
          '"Manga Temple", sans-serif',
          '"Badaboom BB", sans-serif',
          '"Blambot Classic", sans-serif',
          '"Action Man", sans-serif',
          '"Digital Strip", sans-serif',
          '"Komika Title", sans-serif'
      ];
      const currentIdx = fonts.indexOf(element.fontFamily || 'sans-serif');
      onChange({ fontFamily: fonts[(currentIdx + 1) % fonts.length] });
  };
  
  const cycleColor = (e: React.MouseEvent) => {
      e.stopPropagation();
      const colors = ['#000000', '#FFFFFF', '#EF4444', '#3B82F6'];
      const currentIdx = colors.indexOf(element.color || '#000000');
      onChange({ color: colors[(currentIdx + 1) % colors.length] });
  };

  const changeSize = (e: React.MouseEvent, delta: number) => {
      e.stopPropagation();
      const currentScale = element.fontSizeScale || 1.0;
      const newScale = Math.max(0.5, Math.min(3.0, currentScale + delta));
      onChange({ fontSizeScale: newScale });
  }

  const getFontSize = () => {
    const scaleFactor = element.fontSizeScale || 1.0;
    if (element.type === 'text') {
        return Math.max(12, Math.min(h * 0.7, w / 1.5)) * scaleFactor;
    }
    return Math.max(12, Math.min(h/3.5, w/7)) * scaleFactor;
  };

  // --- Render ---

  const renderContent = () => {
      const commonStyle: React.CSSProperties = {
          fontSize: getFontSize(),
          color: element.color || '#000000',
          fontFamily: element.fontFamily === 'cursive' ? '"Comic Sans MS", "Chalkboard SE", sans-serif' : element.fontFamily || 'sans-serif',
          fontWeight: element.fontWeight || 'normal',
          textAlign: element.textAlign || 'center',
          lineHeight: 1.2,
      };

      if (isEditing && !element.locked) {
          const isText = element.type === 'text';
          const isWhiteText = element.color === '#FFFFFF';
          const shadowColor = isWhiteText ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.8)';
          const shadowColorSolid = isWhiteText ? 'rgba(0,0,0,1)' : 'rgba(255,255,255,1)';
          
          const editingStyle: React.CSSProperties = isText ? {
              ...commonStyle,
              textShadow: `0 0 10px ${shadowColor}, 0 0 2px ${shadowColorSolid}`
          } : commonStyle;

          return (
              <textarea
                ref={textAreaRef}
                className={`w-full h-full p-2 border-2 border-[#686de0] rounded resize-none focus:outline-none shadow-xl ${isText ? 'bg-transparent' : 'bg-white/95'}`}
                style={editingStyle}
                value={element.text || ''}
                onChange={(e) => onChange({ text: e.target.value })}
                onBlur={() => setIsEditing(false)}
                onPointerDown={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                    if(e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        setIsEditing(false);
                    }
                }}
              />
          );
      }

      if (element.type === 'image' && element.src) {
          return (
              <div className="w-full h-full pointer-events-none">
                  <img 
                    src={element.src} 
                    alt="asset" 
                    className={`w-full h-full object-contain select-none ${element.locked ? 'opacity-90 grayscale-[0.2]' : ''}`}
                    draggable={false}
                  />
              </div>
          );
      } 
      
      if (element.type === 'bubble' && element.text) {
          return (
              <div className="w-full h-full relative flex items-center justify-center pointer-events-none" style={{ opacity: element.locked ? 0.9 : 1 }}>
                  {element.bubbleStyle === 'speak' && (
                      <svg className="absolute inset-0 w-full h-full drop-shadow-sm" preserveAspectRatio="none" viewBox="0 0 100 100">
                          <path d="M 50 5 C 10 5 5 30 5 50 C 5 70 10 95 50 95 C 65 95 75 90 80 85 L 95 95 L 85 75 C 90 65 95 60 95 50 C 95 30 90 5 50 5 Z" fill="white" stroke="black" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                      </svg>
                  )}
                  {element.bubbleStyle === 'think' && (
                      <svg className="absolute inset-0 w-full h-full drop-shadow-sm" preserveAspectRatio="none" viewBox="0 0 100 100">
                          <path d="M 30 30 Q 10 30 10 50 Q 10 70 30 70 Q 30 90 50 90 Q 70 90 70 70 Q 90 70 90 50 Q 90 30 70 30 Q 70 10 50 10 Q 30 10 30 30 Z" fill="white" stroke="black" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                          <circle cx="80" cy="85" r="5" fill="white" stroke="black" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                          <circle cx="90" cy="95" r="3" fill="white" stroke="black" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                      </svg>
                  )}
                  {element.bubbleStyle === 'shout' && (
                      <svg className="absolute inset-0 w-full h-full drop-shadow-sm" preserveAspectRatio="none" viewBox="0 0 100 100">
                          <polygon points="50,5 60,25 85,15 75,35 95,50 75,65 85,85 60,75 50,95 40,75 15,85 25,65 5,50 25,35 15,15 40,25" fill="white" stroke="black" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                      </svg>
                  )}
                  {element.bubbleStyle === 'box' && (
                      <svg className="absolute inset-0 w-full h-full drop-shadow-sm" preserveAspectRatio="none" viewBox="0 0 100 100">
                          <rect x="2" y="2" width="96" height="96" rx="5" fill="white" stroke="black" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                      </svg>
                  )}
                  <div className="relative z-10 p-6 w-full h-full flex items-center justify-center">
                      <p className="select-none whitespace-pre-wrap leading-tight w-full break-words" 
                         style={commonStyle}>
                        {element.text}
                      </p>
                  </div>
              </div>
          );
      }

      if (element.type === 'text' && element.text) {
          const isWhiteText = element.color === '#FFFFFF';
          const shadowColor = isWhiteText ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.8)';
          const shadowColorSolid = isWhiteText ? 'rgba(0,0,0,1)' : 'rgba(255,255,255,1)';
          
          return (
              <div className={`w-full h-full flex items-center p-1 pointer-events-none ${
                  element.textAlign === 'left' ? 'justify-start' : 
                  element.textAlign === 'right' ? 'justify-end' : 'justify-center'
              }`}>
                  <p className={`select-none whitespace-pre-wrap leading-tight w-full break-words ${element.locked ? 'opacity-80' : ''}`}
                     style={{
                         ...commonStyle,
                         textShadow: `0 0 10px ${shadowColor}, 0 0 2px ${shadowColorSolid}`
                     }}
                  >
                      {element.text}
                  </p>
              </div>
          );
      }

      return null;
  };

  const showEditControl = (element.type === 'text' || element.type === 'bubble');

  return (
    <div
      className={`absolute touch-none select-none group ${isSelected ? 'z-50' : 'z-10'}`}
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `rotate(${rotation}deg)`,
        cursor: element.locked ? 'not-allowed' : (isDragging ? 'grabbing' : 'move'),
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onDoubleClick={() => !element.locked && showEditControl && setIsEditing(true)}
    >
      <div className={`w-full h-full relative ${!isSelected && !element.locked && 'hover:ring-1 hover:ring-[#686de0]/50 rounded-lg transition-shadow'}`}>
          {renderContent()}
          
          {isSelected && (
              <div className={`absolute inset-[-4px] border-2 ${element.locked ? 'border-red-400/50' : 'border-[#686de0]'} rounded-lg pointer-events-none ring-1 ring-white shadow-sm`}>
                  
                  {/* Resize Handle (Bottom Right) */}
                  {!element.locked && !isEditing && (
                    <div 
                        data-no-drag="true"
                        className="absolute -bottom-4 -right-4 w-10 h-10 flex items-center justify-center cursor-nwse-resize pointer-events-auto active:scale-110 transition-transform"
                        onPointerDown={handleResizeDown}
                    >
                        <div className="w-5 h-5 bg-[#686de0] rounded-full shadow border-2 border-white" />
                    </div>
                  )}

                  {/* Rotation Handle (Top Center) */}
                  {!element.locked && !isEditing && (
                    <div 
                        data-no-drag="true"
                        className="absolute -top-10 left-1/2 -translate-x-1/2 w-10 h-10 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing pointer-events-auto group/rotate"
                        onPointerDown={handleRotateDown}
                    >
                        <div className="w-0.5 h-4 bg-[#686de0]"></div>
                        <div className="w-6 h-6 bg-white rounded-full shadow border border-[#686de0] flex items-center justify-center text-[#686de0] group-hover/rotate:bg-[#686de0] group-hover/rotate:text-white transition-colors">
                            <RotateCw size={12} />
                        </div>
                    </div>
                  )}

                  {/* Lock Indicator */}
                  {element.locked && (
                      <div className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-lg text-white border-2 border-white pointer-events-auto">
                          <Lock size={10} />
                      </div>
                  )}

                  {/* Floating Action Bar */}
                  {!element.locked && !isEditing && (
                    <div 
                        data-no-drag="true"
                        onPointerDown={(e) => e.stopPropagation()} 
                        className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex items-center gap-1 pointer-events-auto bg-[#1c1c1e] px-2 py-1.5 rounded-full border border-white/20 shadow-xl scale-90 sm:scale-100 origin-top z-[60]"
                    >
                        {showEditControl && (
                            <>
                            <button className="p-2 hover:bg-white/10 rounded-full transition-colors group/btn text-white/90" onClick={toggleBold} title="Bold">
                                <Bold size={16} className={element.fontWeight === 'bold' ? 'text-white' : 'text-white/50'} />
                            </button>
                            <button className="p-2 hover:bg-white/10 rounded-full transition-colors group/btn text-white/90" onClick={cycleAlign} title="Align">
                                {element.textAlign === 'left' ? <AlignLeft size={16} /> : element.textAlign === 'right' ? <AlignRight size={16} /> : <AlignCenter size={16} />}
                            </button>
                            <button className="p-2 hover:bg-white/10 rounded-full transition-colors group/btn text-white/90" onClick={cycleFont} title="Font">
                                <Type size={16} className={element.fontFamily && element.fontFamily !== 'sans-serif' ? 'text-white' : 'text-white/50'} />
                            </button>
                            
                            <div className="flex items-center gap-1 px-1">
                                <button className="p-1 hover:bg-white/10 rounded-full text-white/70 hover:text-white" onClick={(e) => changeSize(e, -0.1)} title="Decrease Size">
                                    <Minus size={12} />
                                </button>
                                <span className="text-[9px] w-6 text-center text-white/50 font-mono">
                                    {Math.round((element.fontSizeScale || 1.0) * 100)}%
                                </span>
                                <button className="p-1 hover:bg-white/10 rounded-full text-white/70 hover:text-white" onClick={(e) => changeSize(e, 0.1)} title="Increase Size">
                                    <Plus size={12} />
                                </button>
                            </div>

                            <button className="p-2 hover:bg-white/10 rounded-full transition-colors group/btn text-white/90" onClick={cycleColor} title="Color">
                                <Palette size={16} style={{color: element.color || '#fff'}} />
                            </button>
                            <div className="w-px h-4 bg-white/20 mx-1"></div>
                            <button className="p-2 hover:bg-white/10 rounded-full transition-colors group/btn text-white/90" onClick={(e) => { e.stopPropagation(); setIsEditing(true); }} title="Edit Text">
                                <Pencil size={16} />
                            </button>
                            <div className="w-px h-4 bg-white/20 mx-1"></div>
                            </>
                        )}

                        <button 
                            className="p-2 hover:bg-red-500/20 rounded-full transition-colors group/btn text-red-400 hover:text-red-300"
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete();
                            }}
                            title="Delete"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                  )}
              </div>
          )}
      </div>
    </div>
  );
};