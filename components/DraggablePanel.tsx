import React, { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';

interface DraggablePanelProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  initialPosition?: { x: number; y: number };
}

export const DraggablePanel: React.FC<DraggablePanelProps> = ({ title, onClose, children, initialPosition = { x: 20, y: 80 } }) => {
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const panelStart = useRef({ x: 0, y: 0 });
  const panelRef = useRef<HTMLDivElement>(null);

  // Ensure panel stays within viewport on mount and window resize
  useEffect(() => {
    const checkBounds = () => {
        if (!panelRef.current) return;
        const rect = panelRef.current.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        let newX = position.x;
        let newY = position.y;
        let updated = false;

        // Right edge
        if (newX + rect.width > viewportWidth) {
            newX = Math.max(0, viewportWidth - rect.width - 20);
            updated = true;
        }
        // Bottom edge
        if (newY + rect.height > viewportHeight) {
            newY = Math.max(0, viewportHeight - rect.height - 20);
            updated = true;
        }
        // Left edge
        if (newX < 0) {
            newX = 20;
            updated = true;
        }
        // Top edge
        if (newY < 0) {
            newY = 20;
            updated = true;
        }

        if (updated) {
            setPosition({ x: newX, y: newY });
        }
    };
    
    // Check immediately and after a short delay for rendering
    checkBounds();
    const timer = setTimeout(checkBounds, 100);
    
    window.addEventListener('resize', checkBounds);
    return () => {
        window.removeEventListener('resize', checkBounds);
        clearTimeout(timer);
    };
  }, [position.x, position.y]);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
    panelStart.current = { ...position };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    e.stopPropagation();
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    
    let newX = panelStart.current.x + dx;
    let newY = panelStart.current.y + dy;

    if (panelRef.current) {
         const rect = panelRef.current.getBoundingClientRect();
         const viewportWidth = window.innerWidth;
         const viewportHeight = window.innerHeight;
         
         newX = Math.max(0, Math.min(newX, viewportWidth - rect.width));
         newY = Math.max(0, Math.min(newY, viewportHeight - rect.height));
    }

    setPosition({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.currentTarget as Element).releasePointerCapture(e.pointerId);
  };

  return (
    <div 
      ref={panelRef}
      className="fixed z-[60] flex flex-col w-80 rounded-[28px] animate-in fade-in zoom-in-95 duration-200 slide-in-from-bottom-2"
      style={{ 
        left: position.x, 
        top: position.y,
        touchAction: 'none',
        maxHeight: '85vh',
        backgroundColor: 'rgba(28, 28, 30, 0.85)', // Dark Glass
        backdropFilter: 'blur(30px) saturate(180%)',
        WebkitBackdropFilter: 'blur(30px) saturate(180%)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.5)'
      }}
    >
      {/* Header / Drag Handle */}
      <div 
        className="flex items-center justify-between px-5 py-4 cursor-grab active:cursor-grabbing border-b border-white/5 shrink-0"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <span className="font-semibold text-white text-[15px] tracking-tight">{title}</span>
        <button 
            onPointerDown={(e) => e.stopPropagation()} 
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:bg-white/10 hover:text-white transition-colors"
        >
          <X size={12} strokeWidth={2.5} />
        </button>
      </div>
      
      {/* Content Area */}
      <div className="p-4 overflow-y-auto overscroll-contain flex-1 custom-scrollbar text-white">
        {children}
      </div>
    </div>
  );
};