import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Palette, Eraser, Undo, Trash2, X, PenTool, Layers, Zap,
  LayoutGrid, ChevronLeft, Paintbrush, Download, Settings,
  Circle, MessageCircle, Smile, MousePointer2, Type
} from 'lucide-react';
import { ToolType } from '../types';

interface FloatingMenuProps {
  currentColor: string;
  currentSize: number;
  currentTool: ToolType;
  onColorChange: (color: string) => void;
  onSizeChange: (size: number) => void;
  onToolChange: (tool: ToolType) => void;
  onUndo: () => void;
  onClear: () => void;
  onSave: () => void;
  onMagicClick: () => void;
  onToggleColorPanel: () => void;
  onToggleLayersPanel: () => void;
  onToggleSettingsPanel: () => void;
  onToggleBubblesPanel: () => void;
  onToggleToolsPanel: () => void;
  onToggleCharactersPanel: () => void;
  onToggleTextPanel: () => void;
  onToggleEffectsPanel: () => void;
  onToggleBrushStudio: () => void;
  isGenerating: boolean;
}

type MenuState = 'CLOSED' | 'MAIN' | 'TOOLBOX' | 'QUICK';

// --- Geometry Helpers ---

const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
};

const describeArc = (x: number, y: number, innerRadius: number, outerRadius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, outerRadius, endAngle);
    const end = polarToCartesian(x, y, outerRadius, startAngle);
    const start2 = polarToCartesian(x, y, innerRadius, endAngle);
    const end2 = polarToCartesian(x, y, innerRadius, startAngle);

    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    const d = [
        "M", start.x, start.y, 
        "A", outerRadius, outerRadius, 0, largeArcFlag, 0, end.x, end.y,
        "L", end2.x, end2.y,
        "A", innerRadius, innerRadius, 0, largeArcFlag, 1, start2.x, start2.y,
        "Z"
    ].join(" ");

    return d;       
};

export const FloatingMenu: React.FC<FloatingMenuProps> = ({
  currentColor,
  currentSize,
  currentTool,
  onColorChange,
  onSizeChange,
  onToolChange,
  onUndo,
  onClear,
  onSave,
  onMagicClick,
  onToggleColorPanel,
  onToggleLayersPanel,
  onToggleSettingsPanel,
  onToggleBubblesPanel,
  onToggleToolsPanel,
  onToggleCharactersPanel,
  onToggleTextPanel,
  onToggleEffectsPanel,
  onToggleBrushStudio,
  isGenerating
}) => {
  const [menuState, setMenuState] = useState<MenuState>('CLOSED');
  
  // Safe default position for SSR
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && !isInitialized) {
        setPosition({ x: window.innerWidth - 80, y: window.innerHeight - 80 });
        setIsInitialized(true);
    }
  }, [isInitialized]);

  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const buttonStartPos = useRef({ x: 0, y: 0 });
  const isDragGesture = useRef(false);

  // Resize handler
  useEffect(() => {
      const handleResize = () => {
          setPosition(prev => ({
              x: Math.min(Math.max(50, prev.x), window.innerWidth - 50),
              y: Math.min(Math.max(50, prev.y), window.innerHeight - 50)
          }));
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Drag Logic ---
  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    isDragGesture.current = false;
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    buttonStartPos.current = { ...position };
    setIsDragging(true);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartPos.current.x;
    const dy = e.clientY - dragStartPos.current.y;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) isDragGesture.current = true;
    setPosition({
      x: buttonStartPos.current.x + dx,
      y: buttonStartPos.current.y + dy
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    
    // Snap to bounds
    if (typeof window !== 'undefined') {
        setPosition(prev => ({
            x: Math.max(80, Math.min(window.innerWidth - 80, prev.x)),
            y: Math.max(80, Math.min(window.innerHeight - 80, prev.y))
        }));
    }

    if (!isDragGesture.current) {
        toggleMenu();
    }
  };

  const toggleMenu = () => {
    if (menuState === 'CLOSED') {
      const EXPANDED_RADIUS = 160;
      let safeX = position.x;
      let safeY = position.y;
      
      if (typeof window !== 'undefined') {
         if (safeX < EXPANDED_RADIUS) safeX = EXPANDED_RADIUS + 20;
         if (safeX > window.innerWidth - EXPANDED_RADIUS) safeX = window.innerWidth - EXPANDED_RADIUS - 20;
         if (safeY < EXPANDED_RADIUS) safeY = EXPANDED_RADIUS + 20;
         if (safeY > window.innerHeight - EXPANDED_RADIUS) safeY = window.innerHeight - EXPANDED_RADIUS - 20;
      }
      
      if (safeX !== position.x || safeY !== position.y) {
          setPosition({ x: safeX, y: safeY });
      }
      setMenuState('MAIN');
    } else {
      setMenuState('CLOSED');
    }
  };

  // --- Menu Configuration ---
  const navigateTo = (state: MenuState) => setMenuState(state);
  const closeAndExecute = (action: () => void) => { action(); setMenuState('CLOSED'); };

  const menuItems = useMemo(() => {
    const config = {
        MAIN: [
            { id: 'toolbox', icon: PenTool, label: 'Tools', onClick: () => closeAndExecute(onToggleToolsPanel), isActive: currentTool === ToolType.BRUSH },
            { id: 'brush', icon: Paintbrush, label: 'Brush', onClick: () => closeAndExecute(onToggleBrushStudio) },
            { id: 'colors', icon: Palette, label: 'Colors', onClick: () => closeAndExecute(onToggleColorPanel) },
            { id: 'effects', icon: Zap, label: 'Effects', onClick: () => closeAndExecute(onToggleEffectsPanel) },
            { id: 'bubbles', icon: MessageCircle, label: 'Bubbles', onClick: () => closeAndExecute(onToggleBubblesPanel) },
            { id: 'pages', icon: Layers, label: 'Pages', onClick: () => closeAndExecute(onToggleLayersPanel) },
            { id: 'characters', icon: Smile, label: 'Chars', onClick: () => closeAndExecute(onToggleCharactersPanel) },
            { id: 'text', icon: Type, label: 'Text', onClick: () => closeAndExecute(onToggleTextPanel) },
            { id: 'save', icon: Download, label: 'Export', onClick: onSave },
        ],
        TOOLBOX: [],
        QUICK: [],
        CLOSED: []
    };
    return config[menuState];
  }, [menuState, currentTool, currentSize, isGenerating]);


  // --- Render Constants ---
  const OUTER_RADIUS = 150;
  const INNER_RADIUS = 60; 
  const BUTTON_RADIUS = 45;

  if (!isInitialized) return null;

  return (
    <>
      {/* Overlay */}
      {menuState !== 'CLOSED' && (
        <div className="fixed inset-0 z-40 bg-black/10 backdrop-blur-[4px] transition-opacity duration-300" onClick={toggleMenu} />
      )}

      <div 
        className="fixed z-50 transition-transform duration-75 ease-out"
        style={{ 
            left: position.x, 
            top: position.y,
            transform: 'translate(0, 0)' 
        }}
      >
        <div className="relative -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
            
            {/* Black Glass Background Disc - Made darker */}
            <div 
                className={`
                    absolute rounded-full
                    bg-[#050505]/95 backdrop-blur-3xl border border-white/5
                    transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                    ${menuState === 'CLOSED' ? 'w-0 h-0 opacity-0' : `w-[${OUTER_RADIUS*2}px] h-[${OUTER_RADIUS*2}px] opacity-100`}
                `}
                style={{
                    width: menuState === 'CLOSED' ? 0 : OUTER_RADIUS * 2,
                    height: menuState === 'CLOSED' ? 0 : OUTER_RADIUS * 2,
                    boxShadow: '0 20px 60px -10px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(255,255,255,0.05)'
                }}
            />

            {/* SVG Wheel */}
            <svg 
                width={OUTER_RADIUS * 2} 
                height={OUTER_RADIUS * 2} 
                className={`
                    absolute pointer-events-none
                    transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] origin-center
                    ${menuState === 'CLOSED' ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}
                `}
            >
                <defs>
                     {/* Shadows for active elements */}
                    <filter id="active-shadow" x="-50%" y="-50%" width="200%" height="200%">
                        <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#686de0" floodOpacity="0.8"/>
                    </filter>
                </defs>

                {menuItems.map((item, index) => {
                    if (item.disabled) return null;
                    
                    const total = menuItems.length;
                    const step = 360 / total;
                    const startAngle = index * step + 0.5; // Tighter gap
                    const endAngle = (index + 1) * step - 0.5;
                    
                    const path = describeArc(OUTER_RADIUS, OUTER_RADIUS, INNER_RADIUS, OUTER_RADIUS, startAngle, endAngle);
                    
                    const midAngle = (startAngle + endAngle) / 2;
                    const iconPos = polarToCartesian(OUTER_RADIUS, OUTER_RADIUS, (INNER_RADIUS + OUTER_RADIUS) / 2, midAngle);
                    
                    return (
                        <g 
                            key={item.id} 
                            className="pointer-events-auto cursor-pointer group"
                            onClick={(e) => {
                                e.stopPropagation();
                                if(!item.disabled) item.onClick();
                            }}
                        >
                            {/* Sector Background */}
                            <path 
                                d={path} 
                                // Active: Brand Color, Inactive: Transparent (showing black glass)
                                fill={item.isActive ? "#686de0" : "transparent"} 
                                stroke={item.isActive ? "#4834d4" : "rgba(255,255,255,0.05)"}
                                strokeWidth="1"
                                className="transition-all duration-200"
                                filter={item.isActive ? "url(#active-shadow)" : undefined}
                            />
                            
                            {/* Hover effect: white tint on black background */}
                            {!item.isActive && (
                                <path 
                                    d={path}
                                    fill="#ffffff"
                                    className="opacity-0 group-hover:opacity-10 transition-opacity duration-200"
                                />
                            )}

                            {/* Icon & Tooltip Container */}
                            <foreignObject 
                                x={iconPos.x - 50} 
                                y={iconPos.y - 50} 
                                width="100" 
                                height="100" 
                                className="pointer-events-none"
                            >
                                <div className={`w-full h-full flex flex-col items-center justify-center transition-transform duration-200 group-active:scale-95 ${item.isActive ? 'text-white' : 'text-zinc-400'}`}>
                                    {/* Icon Box (Fixed Size) */}
                                    <div className="flex items-center justify-center w-10 h-10">
                                        {item.color ? (
                                            <div className="w-5 h-5 rounded-full ring-2 ring-white/20 shadow-sm" style={{backgroundColor: item.color}} />
                                        ) : (
                                            <item.icon size={22} strokeWidth={2} />
                                        )}
                                    </div>
                                    
                                    {/* Tooltip: Only on Hover */}
                                    {item.label && (
                                        <div className="absolute top-[65%] left-1/2 -translate-x-1/2 flex flex-col items-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                                            <span className={`
                                                px-2 py-1 rounded-[6px] shadow-xl
                                                bg-black/90 backdrop-blur-md text-white text-[10px] font-bold tracking-widest uppercase border border-white/10
                                                whitespace-nowrap
                                            `}>
                                                {item.label}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </foreignObject>
                        </g>
                    );
                })}
            </svg>

            {/* Central Button */}
            <div 
                className="absolute flex items-center justify-center"
                style={{ width: BUTTON_RADIUS * 2, height: BUTTON_RADIUS * 2 }}
            >
                <button
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    className={`
                        relative z-50 rounded-full flex items-center justify-center
                        transition-all duration-300 transform backdrop-blur-xl border
                        ${menuState === 'CLOSED' 
                            ? 'w-16 h-16 bg-zinc-900/80 text-white border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] hover:scale-105 hover:bg-black hover:border-white/20' 
                            : 'w-20 h-20 bg-black/90 text-white border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.6)]'
                        }
                    `}
                >
                     <div className="transition-transform duration-300" style={{ transform: menuState !== 'CLOSED' ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                         {menuState === 'CLOSED' ? (
                             <LayoutGrid size={24} strokeWidth={2} fill="currentColor" />
                         ) : (
                             <X size={32} strokeWidth={2} />
                         )}
                     </div>
                </button>
            </div>
            
        </div>
      </div>
    </>
  );
};