import React, { useRef, useEffect, useState } from 'react';
import { ToolType, MangaElement, LayoutType, BubbleStyle, BrushType, FilterType, Panel } from '../types';
import { TransformableElement } from './TransformableElement';
import { LayoutOverlay } from './LayoutOverlay';

interface CanvasBoardProps {
  color: string;
  brushSize: number;
  brushOpacity?: number;
  tool: ToolType;
  brushType?: BrushType;
  triggerClear: number;
  triggerUndo: number;
  triggerRedo: number; 
  triggerSave: number;
  triggerEffect: { type: FilterType, timestamp: number } | null;
  elements: MangaElement[]; 
  selectedElementId: string | null;
  onElementSelect: (id: string | null) => void;
  onElementUpdate: (id: string, updates: Partial<MangaElement>) => void;
  onElementDelete: (id: string) => void;
  layout?: LayoutType;
  layoutPadding?: number;
  layoutGap?: number;
  panels?: Panel[];
  onPanelsChange?: (panels: Panel[]) => void;
  scale?: number;
  onDrawEnd?: () => void;
  onElementDragEnd?: (id: string, e: React.PointerEvent) => void;
}

export const CanvasBoard: React.FC<CanvasBoardProps> = ({
  color,
  brushSize,
  brushOpacity = 1,
  tool,
  brushType = BrushType.G_PEN,
  triggerClear,
  triggerUndo,
  triggerRedo,
  triggerSave,
  triggerEffect,
  elements,
  selectedElementId,
  onElementSelect,
  onElementUpdate,
  onElementDelete,
  layout = '1x3',
  layoutPadding = 40,
  layoutGap = 20,
  panels = [],
  onPanelsChange,
  scale = 1,
  onDrawEnd,
  onElementDragEnd
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyStep, setHistoryStep] = useState(0); 
  const [isDrawing, setIsDrawing] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const lastPoint = useRef<{x: number, y: number} | null>(null);
  
  // --- Initialization & Layout ---

  useEffect(() => {
    // ... (existing initialization code)
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const initializeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      
      const logicalWidth = container.offsetWidth;
      const logicalHeight = container.offsetHeight;
      
      if (logicalWidth === 0 || logicalHeight === 0) return;
      
      setContainerSize({ width: logicalWidth, height: logicalHeight });

      const displayWidth = logicalWidth * scale;
      const displayHeight = logicalHeight * scale;

      if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
          canvas.width = displayWidth * dpr;
          canvas.height = displayHeight * dpr;

          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.scale(scale * dpr, scale * dpr);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, logicalWidth, logicalHeight);

            setContext(ctx);
            const initialData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            setHistory([initialData]);
            setHistoryStep(0);
          }
      }
    };

    initializeCanvas();

    const handleResize = () => initializeCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);

  }, [layout, layoutPadding, layoutGap, scale]);

  // --- Interactions ---

  useEffect(() => {
    // ... (existing undo/redo/clear/save effects)
    if (triggerUndo > 0 && historyStep > 0 && context) {
      const newStep = historyStep - 1;
      const previousState = history[newStep];
      if (previousState) {
        context.putImageData(previousState, 0, 0);
        setHistoryStep(newStep);
      }
    }
  }, [triggerUndo]);

  useEffect(() => {
    if (triggerRedo > 0 && historyStep < history.length - 1 && context) {
      const newStep = historyStep + 1;
      const nextState = history[newStep];
      if (nextState) {
        context.putImageData(nextState, 0, 0);
        setHistoryStep(newStep);
      }
    }
  }, [triggerRedo]);

  useEffect(() => {
    if (triggerClear > 0 && context && containerRef.current) {
      const width = containerRef.current.offsetWidth;
      const height = containerRef.current.offsetHeight;
      
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
      saveHistory();
    }
  }, [triggerClear, layout, layoutPadding, layoutGap]);

  useEffect(() => {
    if (triggerEffect && context && canvasRef.current) {
        const width = canvasRef.current.width;
        const height = canvasRef.current.height;
        const imageData = context.getImageData(0, 0, width, height);
        const data = imageData.data;

        if (triggerEffect.type === FilterType.GRAYSCALE) {
            for (let i = 0; i < data.length; i += 4) {
                const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                data[i] = avg;
                data[i + 1] = avg;
                data[i + 2] = avg;
            }
        } else if (triggerEffect.type === FilterType.INVERT) {
            for (let i = 0; i < data.length; i += 4) {
                data[i] = 255 - data[i];
                data[i + 1] = 255 - data[i + 1];
                data[i + 2] = 255 - data[i + 2];
            }
        } else if (triggerEffect.type === FilterType.BLUR) {
             // Simple box blur
             const side = 2;
             const w = width;
             const h = height;
             const copy = new Uint8ClampedArray(data);
             
             for (let i = 0; i < h; i++) {
                 for (let j = 0; j < w; j++) {
                     let r = 0, g = 0, b = 0, count = 0;
                     for (let y = i - side; y <= i + side; y++) {
                         for (let x = j - side; x <= j + side; x++) {
                             if (y >= 0 && y < h && x >= 0 && x < w) {
                                 const off = (y * w + x) * 4;
                                 r += copy[off];
                                 g += copy[off + 1];
                                 b += copy[off + 2];
                                 count++;
                             }
                         }
                     }
                     const off = (i * w + j) * 4;
                     data[off] = r / count;
                     data[off + 1] = g / count;
                     data[off + 2] = b / count;
                 }
             }
        } else if (triggerEffect.type === FilterType.HALFTONE) {
             // Simple threshold halftone
             for (let i = 0; i < data.length; i += 4) {
                 const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                 // Add some noise to make it look less flat
                 const noise = (Math.random() - 0.5) * 20;
                 const val = avg + noise > 128 ? 255 : 0;
                 data[i] = val;
                 data[i + 1] = val;
                 data[i + 2] = val;
             }
        }

        context.putImageData(imageData, 0, 0);
        saveHistory();
    }
  }, [triggerEffect]);

  useEffect(() => {
    if (triggerSave > 0 && canvasRef.current && context) {
      // ... (existing save logic)
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvasRef.current.width;
      tempCanvas.height = canvasRef.current.height;
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) return;

      tempCtx.drawImage(canvasRef.current, 0, 0);

      const dpr = window.devicePixelRatio || 1;
      const logicalWidth = containerSize.width;
      const logicalHeight = containerSize.height;

      const drawElements = async () => {
          for (const el of elements) {
              if (el.visible === false) continue;

              tempCtx.save();

              // Apply clipping only for image elements
              if (el.type === 'image' && panels.length > 0) {
                  tempCtx.beginPath();
                  panels.forEach(panel => {
                      panel.points.forEach((p, i) => {
                          const x = p.x * logicalWidth * scale * dpr;
                          const y = p.y * logicalHeight * scale * dpr;
                          if (i === 0) tempCtx.moveTo(x, y);
                          else tempCtx.lineTo(x, y);
                      });
                      tempCtx.closePath();
                  });
                  tempCtx.clip();
              }

              const x = el.x * logicalWidth * scale * dpr;
              const y = el.y * logicalHeight * scale * dpr;
              const w = el.width * logicalWidth * scale * dpr;
              const h = (el.height || el.width) * logicalHeight * scale * dpr;
              const rotation = el.rotation || 0;
              const fontSizeScale = el.fontSizeScale || 1.0;

              // Handle rotation for export
              // Translate to center of element to rotate
              const centerX = x + w/2;
              const centerY = y + h/2;
              tempCtx.translate(centerX, centerY);
              tempCtx.rotate((rotation * Math.PI) / 180);
              tempCtx.translate(-centerX, -centerY);

              if (el.type === 'image' && el.src) {
                  const img = new Image();
                  img.crossOrigin = "anonymous";
                  img.src = el.src;
                  await new Promise(r => { img.onload = r; img.onerror = r; });
                  tempCtx.drawImage(img, x, y, w, h);
              } else if ((el.type === 'bubble' || el.type === 'text') && el.text) {
                  // ... (existing text/bubble drawing logic, but adjusted for rotation context)
                  // Since we already translated/rotated, we can draw relative to x,y
                  
                  tempCtx.translate(x + w/2, y + h/2); // Move to center again for local drawing
                  // Undo the previous translate to center which was for rotation
                  // Actually, the previous translate/rotate/translate put us in the rotated coordinate system.
                  // Now x,y are top-left of the element in that system.
                  // Let's reset and do it cleanly.
              }
              tempCtx.restore();
              
              // Re-implementing text/bubble drawing with rotation support for save
              tempCtx.save();
              tempCtx.translate(x + w/2, y + h/2);
              tempCtx.rotate((rotation * Math.PI) / 180);
              
              if (el.type === 'bubble') {
                  tempCtx.beginPath();
                  tempCtx.fillStyle = 'white';
                  tempCtx.strokeStyle = 'black';
                  tempCtx.lineWidth = 3;
                  
                  if (el.bubbleStyle === 'box') {
                      tempCtx.rect(-w/2, -h/2, w, h);
                  } else {
                       tempCtx.ellipse(0, 0, w/2, h/2, 0, 0, Math.PI * 2);
                  }
                  tempCtx.fill();
                  tempCtx.stroke();
              }
              
              if ((el.type === 'bubble' || el.type === 'text') && el.text) {
                  tempCtx.fillStyle = el.color || 'black';
                  
                  // Improved text fitting logic
                  const padding = el.type === 'bubble' ? Math.min(w, h) * 0.15 : 0;
                  const maxWidth = w - (padding * 2);
                  const maxHeight = h - (padding * 2);
                  
                  // Start with a base font size
                  let fontSize = (el.type === 'text' ? h * 0.7 : h * 0.25) * scale * dpr * (el.fontSizeScale || 1.0);
                  let lines: string[] = [];
                  
                  // Binary search or iterative reduction for font size to fit text
                  const minFontSize = 8 * scale * dpr;
                  
                  // Helper to wrap text
                  const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number) => {
                      const words = text.split(' ');
                      const lines = [];
                      let line = words[0];

                      for (let i = 1; i < words.length; i++) {
                          const testLine = line + " " + words[i];
                          const metrics = ctx.measureText(testLine);
                          if (metrics.width > maxWidth) {
                              lines.push(line);
                              line = words[i];
                          } else {
                              line = testLine;
                          }
                      }
                      lines.push(line);
                      return lines;
                  };

                  // Iteratively reduce font size until it fits
                  let iterations = 0;
                  while (iterations < 10) {
                      const fontStyle = el.fontWeight === 'bold' ? 'bold' : 'normal';
                      const fontFamily = el.fontFamily === 'cursive' ? '"Comic Sans MS", cursive' : (el.fontFamily || 'sans-serif');
                      tempCtx.font = `${fontStyle} ${fontSize}px ${fontFamily}`;
                      
                      lines = wrapText(tempCtx, el.text, maxWidth);
                      const totalHeight = lines.length * (fontSize * 1.2);
                      
                      if (totalHeight <= maxHeight && fontSize >= minFontSize) {
                          break; // It fits!
                      }
                      
                      if (fontSize <= minFontSize) break; // Can't go smaller
                      
                      fontSize *= 0.9; // Reduce by 10%
                      iterations++;
                  }
                  
                  tempCtx.textAlign = el.textAlign || 'center';
                  tempCtx.textBaseline = 'middle';
                  
                  const lineHeight = fontSize * 1.2;
                  const totalHeight = lines.length * lineHeight;
                  const startY = -(totalHeight / 2) + (lineHeight / 2);
                  
                  // Add shadow for readability
                  const isWhiteText = el.color === '#FFFFFF';
                  tempCtx.shadowColor = isWhiteText ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.8)';
                  tempCtx.shadowBlur = Math.max(4, fontSize * 0.1);
                  tempCtx.shadowOffsetX = 2;
                  tempCtx.shadowOffsetY = 2;

                  lines.forEach((l, i) => {
                      const finalX = el.textAlign === 'left' ? -w/2 + padding : el.textAlign === 'right' ? w/2 - padding : 0;
                      tempCtx.fillText(l.trim(), finalX, startY + (i * lineHeight));
                  });
                  
                  // Reset shadow
                  tempCtx.shadowColor = 'transparent';
                  tempCtx.shadowBlur = 0;
                  tempCtx.shadowOffsetX = 0;
                  tempCtx.shadowOffsetY = 0;
              }
              tempCtx.restore();
          }

          // Draw panels
          if (panels.length > 0) {
              tempCtx.save();
              tempCtx.scale(scale * dpr, scale * dpr);
              tempCtx.strokeStyle = '#000000';
              tempCtx.lineWidth = 4;
              tempCtx.lineJoin = 'miter';
              
              panels.forEach(panel => {
                  tempCtx.beginPath();
                  panel.points.forEach((p, i) => {
                      const x = p.x * containerSize.width;
                      const y = p.y * containerSize.height;
                      if (i === 0) tempCtx.moveTo(x, y);
                      else tempCtx.lineTo(x, y);
                  });
                  tempCtx.closePath();
                  tempCtx.stroke();
              });
              tempCtx.restore();
          }

          const link = document.createElement('a');
          link.download = `mangabuilder-${Date.now()}.png`;
          link.href = tempCanvas.toDataURL('image/png');
          link.click();
      };
      drawElements();
    }
  }, [triggerSave]);

  useEffect(() => {
      if(!context) return;
      
      // Reset context properties
      context.globalAlpha = brushOpacity;
      context.shadowBlur = 0;
      context.shadowColor = 'transparent';

      if (tool === ToolType.ERASER) {
          context.globalCompositeOperation = 'destination-out';
          context.lineWidth = brushSize;
          context.lineCap = 'round';
          context.lineJoin = 'round';
          context.globalAlpha = 1.0; // Eraser should always be full opacity
      } else {
          context.globalCompositeOperation = 'source-over';
          context.strokeStyle = color;
          context.fillStyle = color;
          
          // Brush Type Configuration
          switch (brushType) {
              case BrushType.PEN:
                  context.lineWidth = brushSize;
                  context.lineCap = 'round';
                  context.lineJoin = 'round';
                  break;
              case BrushType.PENCIL:
                  context.lineWidth = brushSize;
                  context.lineCap = 'butt'; // Rougher feel
                  context.lineJoin = 'miter';
                  break;
              case BrushType.MARKER:
                  context.lineWidth = brushSize * 3; // Markers are thick
                  context.lineCap = 'square'; // Chisel tip feel
                  context.lineJoin = 'bevel';
                  context.globalAlpha = brushOpacity * 0.5; // Semi-transparent
                  context.globalCompositeOperation = 'multiply'; // Blends nicely
                  break;
              case BrushType.G_PEN:
                  // G-Pen: Dynamic line weight, but since we don't have pressure sensitivity,
                  // we'll simulate a crisp, slightly tapered line.
                  context.lineWidth = brushSize;
                  context.lineCap = 'round';
                  context.lineJoin = 'round';
                  break;
              case BrushType.MARU_PEN:
                  // Maru-Pen: Very fine, precise lines.
                  context.lineWidth = Math.max(1, brushSize * 0.3);
                  context.lineCap = 'round';
                  context.lineJoin = 'round';
                  break;
              case BrushType.KABURA_PEN:
                  // Kabura-Pen: Smooth, consistent, slightly thicker than Maru.
                  context.lineWidth = Math.max(2, brushSize * 0.6);
                  context.lineCap = 'round';
                  context.lineJoin = 'round';
                  break;
              case BrushType.FUDE_BRUSH:
                  // Fude (Ink Brush): Soft edges, variable opacity/width.
                  context.lineWidth = brushSize * 1.5;
                  context.lineCap = 'round';
                  context.lineJoin = 'round';
                  context.shadowBlur = brushSize * 0.5;
                  context.shadowColor = color;
                  break;
              case BrushType.BETA_BRUSH:
                  // Beta: Solid black fill brush, very crisp and opaque.
                  context.lineWidth = brushSize * 2;
                  context.lineCap = 'square';
                  context.lineJoin = 'miter';
                  context.globalAlpha = 1.0; // Always full opacity
                  break;
              case BrushType.AIRBRUSH:
                  context.lineWidth = brushSize * 2;
                  context.lineCap = 'round';
                  context.lineJoin = 'round';
                  // Airbrush logic is handled in draw loop
                  break;
              case BrushType.TONE_DOTS:
              case BrushType.TONE_LINES:
              case BrushType.TONE_NOISE:
                  context.lineWidth = brushSize;
                  context.lineCap = 'round';
                  context.lineJoin = 'round';
                  
                  // Create pattern
                  const patternCanvas = document.createElement('canvas');
                  const pCtx = patternCanvas.getContext('2d');
                  if (pCtx) {
                      if (brushType === BrushType.TONE_DOTS) {
                          patternCanvas.width = 8;
                          patternCanvas.height = 8;
                          pCtx.fillStyle = color;
                          pCtx.beginPath();
                          pCtx.arc(4, 4, 1.5, 0, Math.PI * 2);
                          pCtx.fill();
                      } else if (brushType === BrushType.TONE_LINES) {
                          patternCanvas.width = 8;
                          patternCanvas.height = 8;
                          pCtx.strokeStyle = color;
                          pCtx.lineWidth = 1;
                          pCtx.beginPath();
                          pCtx.moveTo(0, 8);
                          pCtx.lineTo(8, 0);
                          pCtx.stroke();
                      } else if (brushType === BrushType.TONE_NOISE) {
                          patternCanvas.width = 32;
                          patternCanvas.height = 32;
                          pCtx.fillStyle = color;
                          for(let i=0; i<50; i++) {
                              pCtx.fillRect(Math.random()*32, Math.random()*32, 1, 1);
                          }
                      }
                      const pattern = context.createPattern(patternCanvas, 'repeat');
                      if (pattern) context.strokeStyle = pattern;
                  }
                  break;
          }
      }
  }, [tool, color, brushSize, context, brushType]);

  const saveHistory = () => {
    if (!context || !canvasRef.current) return;
    setHistory(prev => {
      const newState = context.getImageData(0, 0, context.canvas.width, context.canvas.height);
      const newHistory = prev.slice(0, historyStep + 1);
      newHistory.push(newState);
      if (newHistory.length > 20) newHistory.shift();
      return newHistory;
    });
    setHistoryStep(prev => Math.min(prev + 1, 19)); 
  };
  
  useEffect(() => {
      if (history.length > 0 && historyStep >= history.length) {
          setHistoryStep(history.length - 1);
      }
  }, [history.length]);


  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
      if (!containerRef.current || !canvasRef.current) return null;
      const rect = containerRef.current.getBoundingClientRect();
      
      let clientX, clientY;
      if ('touches' in e) {
          if (e.touches.length === 0) return null;
          clientX = e.touches[0].clientX;
          clientY = e.touches[0].clientY;
      } else {
          clientX = (e as React.MouseEvent).clientX;
          clientY = (e as React.MouseEvent).clientY;
      }
      
      // The canvas is scaled via CSS transform or width/height styles,
      // but its internal coordinate system is scaled by `scale * dpr` in initializeCanvas.
      // We need to map the client coordinates (relative to the viewport)
      // to the logical coordinates (0 to containerSize.width/height).
      
      // rect.width and rect.height are the actual displayed size of the container.
      // We want to map this to the logical size (containerSize.width/height)
      // Since containerSize is the unscaled logical size, and the canvas context
      // is scaled by `scale * dpr`, we just need to return coordinates relative
      // to the logical size.
      
      // However, the container itself might be scaled by CSS (e.g. `scale` prop in App.tsx).
      // The `rect` already accounts for CSS scale.
      // So `(clientX - rect.left) / rect.width` gives us the normalized position (0 to 1).
      // We multiply this by `containerSize.width` to get the logical coordinate.
      
      const normalizedX = (clientX - rect.left) / rect.width;
      const normalizedY = (clientY - rect.top) / rect.height;

      return {
          x: normalizedX * containerSize.width,
          y: normalizedY * containerSize.height
      };
  };

  const applyClipping = (ctx: CanvasRenderingContext2D) => {
      if (panels.length > 0) {
          ctx.beginPath();
          panels.forEach(panel => {
              panel.points.forEach((p, i) => {
                  const x = p.x * containerSize.width;
                  const y = p.y * containerSize.height;
                  if (i === 0) ctx.moveTo(x, y);
                  else ctx.lineTo(x, y);
              });
              ctx.closePath();
          });
          ctx.clip();
      }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('[data-element="true"]')) {
        return;
    }
    
    onElementSelect(null);

    if (tool === ToolType.MOVE) return;

    if (!context) return;
    const coords = getCoordinates(e);
    if (!coords) return;
    
    setIsDrawing(true);
    lastPoint.current = coords;
    
    if (tool === ToolType.BRUSH && brushType === BrushType.AIRBRUSH) {
        // Start airbrush loop? For simplicity, just draw a dot
        drawAirbrush(coords.x, coords.y);
    } else {
        context.save();
        applyClipping(context);
        context.beginPath();
        context.moveTo(coords.x, coords.y);
        // Draw a single dot for clicks
        context.lineTo(coords.x, coords.y);
        context.stroke();
        context.restore();
    }
  };

  const drawAirbrush = (x: number, y: number) => {
      if (!context) return;
      context.save();
      applyClipping(context);
      const density = 20;
      const radius = brushSize * 2;
      
      for (let i = 0; i < density; i++) {
          const offsetX = (Math.random() - 0.5) * radius;
          const offsetY = (Math.random() - 0.5) * radius;
          const alpha = Math.random() * 0.5 * brushOpacity;
          
          context.fillStyle = color;
          context.globalAlpha = alpha; // Very faint per dot
          context.fillRect(x + offsetX, y + offsetY, 1, 1);
      }
      context.restore();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !context || !lastPoint.current) return;
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    context.save();
    applyClipping(context);

    if (tool === ToolType.BRUSH) {
        if (brushType === BrushType.AIRBRUSH) {
            drawAirbrush(coords.x, coords.y);
        } else if (brushType === BrushType.PENCIL) {
            // Pencil effect: jittery line
            context.beginPath();
            context.moveTo(lastPoint.current.x, lastPoint.current.y);
            context.lineTo(coords.x, coords.y);
            context.stroke();
            
            // Add noise
            const dist = Math.sqrt(Math.pow(coords.x - lastPoint.current.x, 2) + Math.pow(coords.y - lastPoint.current.y, 2));
            if (dist > 5) {
                for(let i=0; i<dist/2; i++) {
                    const rX = (Math.random() - 0.5) * 2;
                    const rY = (Math.random() - 0.5) * 2;
                    context.fillRect(coords.x + rX, coords.y + rY, 1, 1);
                }
            }
        } else if (brushType === BrushType.TONE_DOTS || brushType === BrushType.TONE_LINES || brushType === BrushType.TONE_NOISE) {
            // Tone brushes use pattern stroke
            context.beginPath();
            context.moveTo(lastPoint.current.x, lastPoint.current.y);
            context.lineTo(coords.x, coords.y);
            context.stroke();
        } else if (brushType === BrushType.G_PEN || brushType === BrushType.FUDE_BRUSH) {
            // Simulate pressure with velocity
            const dist = Math.sqrt(Math.pow(coords.x - lastPoint.current.x, 2) + Math.pow(coords.y - lastPoint.current.y, 2));
            // Faster = thinner for G-Pen, Faster = thicker/scattered for Fude?
            // Let's do a simple velocity-based width
            let dynamicWidth = context.lineWidth;
            if (brushType === BrushType.G_PEN) {
                // G-Pen: Faster = thinner (simulates flicking)
                const velocityFactor = Math.max(0.2, 1 - (dist / 20));
                dynamicWidth = brushSize * velocityFactor;
            } else {
                // Fude: Faster = thinner, but with some opacity variation
                const velocityFactor = Math.max(0.4, 1 - (dist / 30));
                dynamicWidth = (brushSize * 1.5) * velocityFactor;
                context.globalAlpha = Math.max(0.3, velocityFactor) * brushOpacity;
            }
            
            context.lineWidth = dynamicWidth;
            context.beginPath();
            context.moveTo(lastPoint.current.x, lastPoint.current.y);
            context.lineTo(coords.x, coords.y);
            context.stroke();
            
            // Reset alpha for next stroke if Fude
            if (brushType === BrushType.FUDE_BRUSH) {
                context.globalAlpha = brushOpacity;
            }
        } else {
            // Standard Pen / Marker / Beta / Maru / Kabura
            context.beginPath();
            context.moveTo(lastPoint.current.x, lastPoint.current.y);
            
            // Quadratic curve for smoother lines
            // const midPoint = {
            //     x: lastPoint.current.x + (coords.x - lastPoint.current.x) / 2,
            //     y: lastPoint.current.y + (coords.y - lastPoint.current.y) / 2
            // };
            // context.quadraticCurveTo(lastPoint.current.x, lastPoint.current.y, midPoint.x, midPoint.y);
            
            context.lineTo(coords.x, coords.y);
            context.stroke();
        }
    } else {
        // Eraser
        context.beginPath();
        context.moveTo(lastPoint.current.x, lastPoint.current.y);
        context.lineTo(coords.x, coords.y);
        context.stroke();
    }
    
    context.restore();
    lastPoint.current = coords;
  };

  const stopDrawing = () => {
    if (isDrawing) {
      if (context) context.closePath();
      setIsDrawing(false);
      lastPoint.current = null;
      saveHistory();
      if (onDrawEnd) onDrawEnd();
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-full bg-white touch-none"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none cursor-crosshair z-0"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
      
      <div className="absolute inset-0 z-10 pointer-events-none">
          {panels.length > 0 && (
              <>
                  <svg width="0" height="0" className="absolute pointer-events-none">
                      <defs>
                          <clipPath id="panels-clip">
                              {panels.map((panel, i) => (
                                  <polygon 
                                      key={i} 
                                      points={panel.points.map(p => `${p.x * containerSize.width},${p.y * containerSize.height}`).join(' ')} 
                                  />
                              ))}
                          </clipPath>
                      </defs>
                  </svg>
                  <LayoutOverlay
                      panels={panels}
                      onChange={(newPanels) => onPanelsChange && onPanelsChange(newPanels)}
                      width={containerSize.width}
                      height={containerSize.height}
                      scale={scale}
                      tool={tool}
                  />
              </>
          )}
          <div className="absolute inset-0 pointer-events-none">
              {elements.map(el => {
                  if (el.visible === false) return null;
                  const isImage = el.type === 'image';
                  return (
                    <div 
                        key={el.id} 
                        className="pointer-events-auto absolute inset-0" 
                        data-element="true"
                        style={{ clipPath: isImage && panels.length > 0 ? 'url(#panels-clip)' : 'none' }}
                    >
                        <TransformableElement
                            element={el}
                            isSelected={selectedElementId === el.id}
                            onSelect={() => onElementSelect(el.id)}
                            onChange={(updates) => onElementUpdate(el.id, updates)}
                            onDelete={() => onElementDelete(el.id)}
                            containerSize={containerSize}
                            scale={scale}
                            onDragEnd={(e) => onElementDragEnd && onElementDragEnd(el.id, e)}
                        />
                    </div>
                  );
              })}
          </div>
      </div>
    </div>
  );
};