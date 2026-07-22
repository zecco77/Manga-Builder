import React, { useState, useRef, useEffect } from 'react';
import { Panel, PanelPoint, ToolType } from '../types';

interface LayoutOverlayProps {
  panels: Panel[];
  onChange: (panels: Panel[]) => void;
  width: number;
  height: number;
  scale: number;
  tool: ToolType;
}

export const LayoutOverlay: React.FC<LayoutOverlayProps> = ({
  panels,
  onChange,
  width,
  height,
  scale,
  tool
}) => {
  const [draggingPoints, setDraggingPoints] = useState<Array<{ panelId: string, pointIndex: number }>>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  const handlePointerDown = (e: React.PointerEvent, panelId: string, pointIndex: number) => {
    if (tool !== ToolType.MOVE) return;
    e.stopPropagation();
    e.preventDefault();
    
    // Find all points that are coincident with the clicked point
    const clickedPanel = panels.find(p => p.id === panelId);
    if (!clickedPanel) return;
    
    const clickedPoint = clickedPanel.points[pointIndex];
    const coincidentPoints: Array<{ panelId: string, pointIndex: number }> = [];
    
    panels.forEach(p => {
        p.points.forEach((pt, i) => {
            if (Math.abs(pt.x - clickedPoint.x) < 0.01 && Math.abs(pt.y - clickedPoint.y) < 0.01) {
                coincidentPoints.push({ panelId: p.id, pointIndex: i });
            }
        });
    });
    
    setDraggingPoints(coincidentPoints);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (draggingPoints.length === 0 || !svgRef.current) return;
    
    const svg = svgRef.current;
    const rect = svg.getBoundingClientRect();
    
    let x = (e.clientX - rect.left) / scale;
    let y = (e.clientY - rect.top) / scale;
    
    // Constrain to bounds and convert to relative coordinates
    x = Math.max(0, Math.min(x, width)) / width;
    y = Math.max(0, Math.min(y, height)) / height;

    const newPanels = panels.map(p => {
      const draggedPointsForPanel = draggingPoints.filter(dp => dp.panelId === p.id);
      if (draggedPointsForPanel.length > 0) {
        const newPoints = [...p.points];
        draggedPointsForPanel.forEach(dp => {
            newPoints[dp.pointIndex] = { x, y };
        });
        return { ...p, points: newPoints };
      }
      return p;
    });

    onChange(newPanels);
  };

  const handlePointerUp = () => {
    setDraggingPoints([]);
  };

  useEffect(() => {
    if (draggingPoints.length > 0) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
      };
    }
  }, [draggingPoints, panels, width, height, scale]);

  if (panels.length === 0) return null;

  return (
    <svg 
      ref={svgRef}
      className={`absolute inset-0 z-0 pointer-events-none`}
      style={{ width: width * scale, height: height * scale }}
      viewBox={`0 0 ${width} ${height}`}
    >
      {panels.map(panel => {
        const pointsStr = panel.points.map(p => `${p.x * width},${p.y * height}`).join(' ');
        return (
          <g key={panel.id}>
            <polygon 
              points={pointsStr} 
              fill="none" 
              stroke="#000000" 
              strokeWidth={4} 
              strokeLinejoin="miter"
            />
            {tool === ToolType.MOVE && panel.points.map((p, i) => (
              <circle
                key={i}
                cx={p.x * width}
                cy={p.y * height}
                r={6 / scale}
                fill="#686de0"
                stroke="#ffffff"
                strokeWidth={2 / scale}
                className="pointer-events-auto cursor-move"
                onPointerDown={(e) => handlePointerDown(e, panel.id, i)}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
