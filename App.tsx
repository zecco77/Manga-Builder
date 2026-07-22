import React, { useState, useEffect, useRef } from 'react';
import { CanvasBoard } from './components/CanvasBoard';
import { FloatingMenu } from './components/FloatingMenu';
import { ColorPanel } from './components/ColorPanel';
import { LayersPanel } from './components/LayersPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { BubblesPanel } from './components/BubblesPanel';
import { TextPanel } from './components/TextPanel';
import { ToolsPanel } from './components/ToolsPanel';
import { CharactersPanel } from './components/CharactersPanel';
import { LayoutsPanel } from './components/LayoutsPanel';
import { EffectsPanel } from './components/EffectsPanel';
import { BrushStudioPanel } from './components/BrushStudioPanel';
import { MainMenu } from './components/MainMenu';
import { LoginPage } from './components/LoginPage';
import { DashboardPage } from './components/DashboardPage';
import { AIStoryModal } from './components/AIStoryModal';
import { HelpGuideModal } from './components/HelpGuideModal';
import { MangaReader } from './components/MangaReader';
import { ToolType, MangaPage, LayoutType, BubbleStyle, MangaElement, BrushType, FilterType, Panel } from './types';
import { DEFAULT_BRUSH_SIZE, DEFAULT_COLOR } from './constants';
import { generateImage } from './services/imageService';
import { 
  X, Sparkles, AlertCircle, LayoutTemplate, Pencil, Check, 
  ChevronDown, FileText, ChevronLeft, ChevronRight, Plus,
  Undo, Redo, ZoomIn, ZoomOut, Maximize, Wand2, BookOpen
} from 'lucide-react';

export const generatePanels = (layout: LayoutType, padding: number, gap: number): Panel[] => {
    if (layout === 'plain') return [];

    const width = 600;
    const height = 800;
    const safeWidth = width - (padding * 2);
    const safeHeight = height - (padding * 2);
    const panels: Panel[] = [];

    const addRect = (id: string, x: number, y: number, w: number, h: number) => {
        panels.push({
            id,
            points: [
                { x: x / width, y: y / height },
                { x: (x + w) / width, y: y / height },
                { x: (x + w) / width, y: (y + h) / height },
                { x: x / width, y: (y + h) / height }
            ]
        });
    };

    if (layout === '1x1') {
        addRect('p1', padding, padding, safeWidth, safeHeight);
    } 
    else if (layout === '1x2') {
        const h = (safeHeight - gap) / 2;
        addRect('p1', padding, padding, safeWidth, h);
        addRect('p2', padding, padding + h + gap, safeWidth, h);
    }
    else if (layout === '1x3') {
        const h = (safeHeight - (gap * 2)) / 3;
        for (let i = 0; i < 3; i++) {
             addRect(`p${i+1}`, padding, padding + i * (h + gap), safeWidth, h);
        }
    }
    else if (layout === '2x2') {
        const w = (safeWidth - gap) / 2;
        const h = (safeHeight - gap) / 2;
        addRect('p1', padding, padding, w, h);
        addRect('p2', padding + w + gap, padding, w, h);
        addRect('p3', padding, padding + h + gap, w, h);
        addRect('p4', padding + w + gap, padding + h + gap, w, h);
    }
    else if (layout === '4koma') {
        const h = (safeHeight - (gap * 3)) / 4;
        for (let i = 0; i < 4; i++) {
             addRect(`p${i+1}`, padding, padding + i * (h + gap), safeWidth, h);
        }
    }
    else if (layout === 'dynamic-1') {
        const h1 = (safeHeight - gap) * 0.6;
        const h2 = (safeHeight - gap) * 0.4;
        const w = (safeWidth - gap) / 2;
        addRect('p1', padding, padding, safeWidth, h1);
        addRect('p2', padding, padding + h1 + gap, w, h2);
        addRect('p3', padding + w + gap, padding + h1 + gap, w, h2);
    }
    else if (layout === 'dynamic-2') {
        const h1 = (safeHeight - gap) * 0.4;
        const h2 = (safeHeight - gap) * 0.6;
        const w = (safeWidth - gap) / 2;
        addRect('p1', padding, padding, w, h1);
        addRect('p2', padding + w + gap, padding, w, h1);
        addRect('p3', padding, padding + h1 + gap, safeWidth, h2);
    }
    else if (layout === 'action-1') {
        const h1 = (safeHeight - gap) * 0.6;
        const h2 = (safeHeight - gap) * 0.4;
        
        panels.push({
            id: 'p1',
            points: [
                { x: padding / width, y: padding / height },
                { x: (padding + safeWidth * 0.7) / width, y: padding / height },
                { x: (padding + safeWidth * 0.3) / width, y: (padding + h1) / height },
                { x: padding / width, y: (padding + h1) / height }
            ]
        });

        panels.push({
            id: 'p2',
            points: [
                { x: (padding + safeWidth * 0.7 + gap) / width, y: padding / height },
                { x: (padding + safeWidth) / width, y: padding / height },
                { x: (padding + safeWidth) / width, y: (padding + h1) / height },
                { x: (padding + safeWidth * 0.3 + gap) / width, y: (padding + h1) / height }
            ]
        });

        addRect('p3', padding, padding + h1 + gap, safeWidth, h2);
    }
    else if (layout === 'action-2') {
        const w1 = (safeWidth - gap) * 0.6;
        const w2 = (safeWidth - gap) * 0.4;
        const h = (safeHeight - gap) / 2;
        addRect('p1', padding, padding, w1, safeHeight);
        addRect('p2', padding + w1 + gap, padding, w2, h);
        addRect('p3', padding + w1 + gap, padding + h + gap, w2, h);
    }

    return panels;
};

const INITIAL_PAGES: MangaPage[] = [
  {
    id: 1,
    layout: 'plain',
    panels: generatePanels('plain', 40, 20),
    elements: [
      {
        id: 'cover-img',
        type: 'image',
        src: 'https://img.freepik.com/free-vector/smiling-girl-anime-character-poster_603843-3026.jpg?t=st=1770999825~exp=1771003425~hmac=3216b06de819945e999790de509339c3eb5bb7c4ac681df75f023bc72ef1fc7c&w=2000',
        x: 0,
        y: 0,
        width: 1,
        height: 1
      },
      {
        id: 'cover-title',
        type: 'text',
        text: "My Manga Story",
        color: '#FFFFFF',
        x: 0.1,
        y: 0.8,
        width: 0.8,
        height: 0.1,
        fontSizeScale: 1
      }
    ]
  },
  {
    id: 2,
    layout: '1x3',
    panels: generatePanels('1x3', 40, 20),
    elements: []
  }
];

const App: React.FC = () => {
  // API Key State
  const [hasApiKey, setHasApiKey] = useState(false);

  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [isAIStoryModalOpen, setIsAIStoryModalOpen] = useState(false);

  // Canvas State
  const [color, setColor] = useState<string>(DEFAULT_COLOR);
  const [brushSize, setBrushSize] = useState<number>(DEFAULT_BRUSH_SIZE);
  const [brushOpacity, setBrushOpacity] = useState<number>(1);
  const [tool, setTool] = useState<ToolType>(ToolType.MOVE);
  const [brushType, setBrushType] = useState<BrushType>(BrushType.G_PEN);
  
  // Triggers map to page IDs
  const [undoTriggers, setUndoTriggers] = useState<Record<number, number>>({});
  const [redoTriggers, setRedoTriggers] = useState<Record<number, number>>({});
  const [clearTriggers, setClearTriggers] = useState<Record<number, number>>({});
  const [saveTriggers, setSaveTriggers] = useState<Record<number, number>>({});
  
  // Viewport State
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const lastPanRef = useRef({ x: 0, y: 0 });

  // Element Selection State
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // Manga State
  const [mangaTitle, setMangaTitle] = useState("Untitled Chapter 1");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [pages, setPages] = useState<MangaPage[]>(INITIAL_PAGES);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [activePageId, setActivePageId] = useState<number>(INITIAL_PAGES[0].id);
  const [layoutPadding, setLayoutPadding] = useState(40);
  const [layoutGap, setLayoutGap] = useState(20);

  // History State
  const [history, setHistory] = useState<Array<{ pages: MangaPage[], actionType: 'element' | 'drawing', pageId: number }>>([
      { pages: INITIAL_PAGES, actionType: 'element', pageId: INITIAL_PAGES[0].id }
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const updatePages = (newPages: MangaPage[], actionType: 'element' | 'drawing' = 'element', targetPageId: number = activePageId) => {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push({ pages: newPages, actionType, pageId: targetPageId });
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setPages(newPages);
  };

  const handleDrawEnd = () => {
      updatePages(pages, 'drawing', activePageId);
  };

  const [showPromo, setShowPromo] = useState(true);

  // UI State - Panels
  const [isMagicModalOpen, setIsMagicModalOpen] = useState(false);
  const [isColorPanelOpen, setIsColorPanelOpen] = useState(false);
  const [isLayersPanelOpen, setIsLayersPanelOpen] = useState(false);
  const [isSettingsPanelOpen, setIsSettingsPanelOpen] = useState(false);
  const [isBubblesPanelOpen, setIsBubblesPanelOpen] = useState(false);
  const [isTextPanelOpen, setIsTextPanelOpen] = useState(false);
  const [isToolsPanelOpen, setIsToolsPanelOpen] = useState(false);
  const [isCharactersPanelOpen, setIsCharactersPanelOpen] = useState(false);
  const [isLayoutsPanelOpen, setIsLayoutsPanelOpen] = useState(false);
  const [isEffectsPanelOpen, setIsEffectsPanelOpen] = useState(false);
  const [isBrushStudioOpen, setIsBrushStudioOpen] = useState(false);
  const [isMainMenuOpen, setIsMainMenuOpen] = useState(false);
  const [isHelpGuideOpen, setIsHelpGuideOpen] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  
  const [effectTrigger, setEffectTrigger] = useState<{ type: FilterType, timestamp: number } | null>(null);
  
  const [magicPrompt, setMagicPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Responsive positions
  const [windowWidth, setWindowWidth] = useState(1024);

  useEffect(() => {
    if (typeof window !== 'undefined') {
        setWindowWidth(window.innerWidth);
        const handleResize = () => setWindowWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  useEffect(() => {
    const checkApiKey = async () => {
      // @ts-ignore
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      } else {
        // Fallback if not in AI Studio
        setHasApiKey(true);
      }
    };
    checkApiKey();

    const handlePermissionDenied = () => {
        setHasApiKey(false);
    };
    window.addEventListener('gemini-permission-denied', handlePermissionDenied);
    return () => window.removeEventListener('gemini-permission-denied', handlePermissionDenied);
  }, []);

  const handleSelectApiKey = async () => {
    // @ts-ignore
    if (window.aistudio && window.aistudio.openSelectKey) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  // Action Handlers
  const handleUndo = () => {
      if (historyIndex > 0) {
          const newIndex = historyIndex - 1;
          const entry = history[historyIndex]; // The action we are undoing
          
          if (entry.actionType === 'drawing') {
              setUndoTriggers(prev => ({ ...prev, [entry.pageId]: (prev[entry.pageId] || 0) + 1 }));
          }
          
          setHistoryIndex(newIndex);
          setPages(history[newIndex].pages);
      }
  };

  const handleRedo = () => {
      if (historyIndex < history.length - 1) {
          const newIndex = historyIndex + 1;
          const entry = history[newIndex]; // The action we are redoing
          
          if (entry.actionType === 'drawing') {
              setRedoTriggers(prev => ({ ...prev, [entry.pageId]: (prev[entry.pageId] || 0) + 1 }));
          }
          
          setHistoryIndex(newIndex);
          setPages(entry.pages);
      }
  };

  const handleClear = () => setClearTriggers(prev => ({ ...prev, [activePageId]: (prev[activePageId] || 0) + 1 }));
  const handleSave = () => setSaveTriggers(prev => ({ ...prev, [activePageId]: (prev[activePageId] || 0) + 1 }));
  const handleMagicClick = () => setIsMagicModalOpen(true);

  // Zoom Handlers
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.5));
  const handleResetZoom = () => { setZoom(1); setPan({x:0, y:0}); };

  // Pan Handlers
  const handlePanStart = (e: React.PointerEvent) => {
      // Allow panning if clicking on background OR if clicking on canvas with MOVE tool
      const target = e.target as HTMLElement;
      const isCanvas = target.tagName === 'CANVAS';
      
      if (e.target === e.currentTarget || (isCanvas && tool === ToolType.MOVE)) {
          e.preventDefault();
          setIsPanning(true);
          lastPanRef.current = { x: e.clientX, y: e.clientY };
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
      }
  };
  const handlePanMove = (e: React.PointerEvent) => {
      if (!isPanning) return;
      const dx = e.clientX - lastPanRef.current.x;
      const dy = e.clientY - lastPanRef.current.y;
      setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      lastPanRef.current = { x: e.clientX, y: e.clientY };
  };
  const handlePanEnd = (e: React.PointerEvent) => {
      setIsPanning(false);
      if(e.currentTarget) (e.currentTarget as Element).releasePointerCapture(e.pointerId);
  };
  
  // Toggle Logic
  const toggleColorPanel = () => setIsColorPanelOpen(p => !p);
  const toggleLayersPanel = () => setIsLayersPanelOpen(p => !p);
  const toggleSettingsPanel = () => setIsSettingsPanelOpen(p => !p);
  const toggleBubblesPanel = () => setIsBubblesPanelOpen(p => !p);
  const toggleTextPanel = () => setIsTextPanelOpen(p => !p);
  const toggleToolsPanel = () => setIsToolsPanelOpen(p => !p);
  const toggleCharactersPanel = () => setIsCharactersPanelOpen(p => !p);
  const toggleEffectsPanel = () => setIsEffectsPanelOpen(p => !p);
  const toggleBrushStudio = () => setIsBrushStudioOpen(p => !p);

  const handleApplyEffect = (type: FilterType) => {
      setEffectTrigger({ type, timestamp: Date.now() });
  };

  const handleLayoutSelect = (layout: LayoutType) => {
    const newPages = pages.map(page => 
        page.id === activePageId ? { ...page, layout, panels: generatePanels(layout, layoutPadding, layoutGap), elements: [] } : page
    );
    updatePages(newPages);
    handleClear(); // Clear the canvas strokes for the active page
    setIsLayoutsPanelOpen(false); // Close the layout panel
  };

  const handlePaddingChange = (padding: number) => {
    setLayoutPadding(padding);
    const newPages = pages.map(page => 
        page.id === activePageId ? { ...page, panels: generatePanels(page.layout, padding, layoutGap) } : page
    );
    updatePages(newPages);
  };

  const handleGapChange = (gap: number) => {
    setLayoutGap(gap);
    const newPages = pages.map(page => 
        page.id === activePageId ? { ...page, panels: generatePanels(page.layout, layoutPadding, gap) } : page
    );
    updatePages(newPages);
  };

  const handleAddPage = () => {
    const newPageId = Date.now();
    const newPages = [
        ...pages,
        {
            id: newPageId,
            layout: '1x3' as LayoutType,
            panels: generatePanels('1x3', layoutPadding, layoutGap),
            elements: []
        }
    ];
    updatePages(newPages);

    if (newPages.length % 2 === 0) {
        setTimeout(() => {
            setCurrentPageIndex(newPages.length - 2);
            setActivePageId(newPageId);
        }, 0);
    } else {
        // If odd (e.g. 3rd page), we might want to switch to it if it's not visible
        // But for now, just set active
        setActivePageId(newPageId);
    }
  };

  const handleGenerate = async () => {
    if (!magicPrompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const base64Image = await generateImage(magicPrompt);
      handleCharacterSelect(base64Image); 
      setIsMagicModalOpen(false);
      setMagicPrompt('');
    } catch (err) {
      console.error(err);
      setError("Failed to generate image. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // --- Element Management ---

  const addElementToActivePage = (element: MangaElement) => {
      const newPages = pages.map(page => 
          page.id === activePageId 
            ? { ...page, elements: [...page.elements, element] } 
            : page
      );
      updatePages(newPages);
      setSelectedElementId(element.id);
  };

  const handleCharacterSelect = (url: string) => {
      // If an image element is selected, replace its source
      if (selectedElementId) {
          const selectedEl = pages.find(p => p.id === activePageId)?.elements.find(el => el.id === selectedElementId);
          if (selectedEl && selectedEl.type === 'image') {
              handleElementUpdate(selectedElementId, { src: url });
              return;
          }
      }

      // Otherwise, add a new character element
      addElementToActivePage({
          id: `img-${Date.now()}`,
          type: 'image',
          src: url,
          x: 0.35, y: 0.35, width: 0.3, height: 0.3 * (4/3) // Standard portrait aspect ratio
      });
  };

  const handleAddBubble = (text: string, style: BubbleStyle, options?: { fontSizeScale?: number, textAlign?: 'left' | 'center' | 'right', fontFamily?: string }) => {
      addElementToActivePage({
          id: `bub-${Date.now()}`,
          type: 'bubble',
          text,
          bubbleStyle: style,
          x: 0.4, y: 0.4, width: 0.2, height: 0.15,
          fontSizeScale: options?.fontSizeScale || 1,
          textAlign: options?.textAlign || 'center',
          fontFamily: options?.fontFamily || '"Anime Ace", sans-serif'
      });
  };

  const handleAddText = (text: string, textColor: string, options?: { fontSizeScale?: number, textAlign?: 'left' | 'center' | 'right', fontFamily?: string }) => {
      addElementToActivePage({
          id: `txt-${Date.now()}`,
          type: 'text',
          text,
          color: textColor,
          x: 0.35, y: 0.4, width: 0.3, height: 0.1, // Wider default text box
          fontSizeScale: options?.fontSizeScale || 1,
          textAlign: options?.textAlign || 'center',
          fontFamily: options?.fontFamily || '"Anime Ace", sans-serif'
      });
  };

  const handleElementUpdate = (id: string, updates: Partial<MangaElement>) => {
      const newPages = pages.map(page => {
          if (page.elements.some(el => el.id === id)) {
              return {
                  ...page,
                  elements: page.elements.map(el => 
                      el.id === id ? { ...el, ...updates } : el
                  )
              };
          }
          return page;
      });
      updatePages(newPages);
  };

  const handleElementDelete = (id: string) => {
      const newPages = pages.map(page => ({
          ...page,
          elements: page.elements.filter(el => el.id !== id)
      }));
      updatePages(newPages);
      setSelectedElementId(null);
  };

  const handleElementDragEnd = (sourcePageId: number, elementId: string, e: React.PointerEvent) => {
      // Find the page under the pointer by checking bounding rects
      const pageContainers = document.querySelectorAll('[data-page-id]');
      let targetPageId: number | null = null;
      let targetPageContainer: Element | null = null;

      pageContainers.forEach(container => {
          const rect = container.getBoundingClientRect();
          if (
              e.clientX >= rect.left &&
              e.clientX <= rect.right &&
              e.clientY >= rect.top &&
              e.clientY <= rect.bottom
          ) {
              targetPageId = Number(container.getAttribute('data-page-id'));
              targetPageContainer = container;
          }
      });
      
      if (targetPageId && targetPageContainer && targetPageId !== sourcePageId) {
          const sourcePage = pages.find(p => p.id === sourcePageId);
          const element = sourcePage?.elements.find(el => el.id === elementId);
          if (!element) return;

          const sourceContainer = document.querySelector(`[data-page-id="${sourcePageId}"]`);
          if (!sourceContainer) return;
          
          const sourceRect = sourceContainer.getBoundingClientRect();
          const targetRect = targetPageContainer.getBoundingClientRect();
          
          // Global top-left of the element
          const globalX = sourceRect.left + element.x * sourceRect.width;
          const globalY = sourceRect.top + element.y * sourceRect.height;
          
          // New local coordinates relative to target page
          const newX = (globalX - targetRect.left) / targetRect.width;
          const newY = (globalY - targetRect.top) / targetRect.height;
          
          const newElement = { ...element, x: newX, y: newY };
          
          const newPages = pages.map(page => {
              if (page.id === sourcePageId) {
                  return { ...page, elements: page.elements.filter(el => el.id !== elementId) };
              }
              if (page.id === targetPageId) {
                  return { ...page, elements: [...page.elements, newElement] };
              }
              return page;
          });
          
          updatePages(newPages, 'element', targetPageId);
          setActivePageId(targetPageId);
      }
  };

  const handleLayerReorder = (id: string, direction: 'up' | 'down') => {
      const newPages = pages.map(page => {
          const index = page.elements.findIndex(el => el.id === id);
          if (index === -1) return page;

          const newElements = [...page.elements];
          if (direction === 'up' && index < newElements.length - 1) {
              [newElements[index], newElements[index + 1]] = [newElements[index + 1], newElements[index]];
          } else if (direction === 'down' && index > 0) {
              [newElements[index], newElements[index - 1]] = [newElements[index - 1], newElements[index]];
          }
          return { ...page, elements: newElements };
      });
      updatePages(newPages);
  };

  const handleToggleVisible = (id: string) => {
      const newPages = pages.map(page => ({
          ...page,
          elements: page.elements.map(el => 
              el.id === id ? { ...el, visible: el.visible === false ? true : false } : el
          )
      }));
      updatePages(newPages);
  };

  const handleToggleLock = (id: string) => {
      const newPages = pages.map(page => ({
          ...page,
          elements: page.elements.map(el => 
              el.id === id ? { ...el, locked: !el.locked } : el
          )
      }));
      updatePages(newPages);
      if (selectedElementId === id) setSelectedElementId(null);
  };

  // Keyboard support (Delete, Arrow Keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (!selectedElementId) return;
        
        // Prevent interaction if typing
        const tagName = (e.target as HTMLElement).tagName.toLowerCase();
        if (tagName === 'input' || tagName === 'textarea') return;

        if (e.key === 'Delete' || e.key === 'Backspace') {
            handleElementDelete(selectedElementId);
        }

        if (e.key.startsWith('Arrow')) {
            e.preventDefault();
            const page = pages.find(p => p.id === activePageId);
            const element = page?.elements.find(el => el.id === selectedElementId);
            
            if (element && !element.locked) {
                const step = e.shiftKey ? 0.05 : 0.005;
                let dx = 0;
                let dy = 0;
                
                if (e.key === 'ArrowLeft') dx = -step;
                if (e.key === 'ArrowRight') dx = step;
                if (e.key === 'ArrowUp') dy = -step;
                if (e.key === 'ArrowDown') dy = step;
                
                handleElementUpdate(selectedElementId, {
                    x: element.x + dx,
                    y: element.y + dy
                });
            }
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementId, pages, activePageId]);

  const leftPage = pages[currentPageIndex];
  const rightPage = pages[currentPageIndex + 1];
  const canGoPrev = currentPageIndex > 0;
  const canGoNext = currentPageIndex + 2 < pages.length;

  const handleAIStoryGenerate = (newPages: MangaPage[]) => {
    setPages(newPages);
    if (newPages.length > 0) {
        setActivePageId(newPages[0].id);
        setCurrentPageIndex(0);
        // Reset history
        setHistory([{ pages: newPages, actionType: 'element', pageId: newPages[0].id }]);
        setHistoryIndex(0);
    }
  };

  const handleAIStoryProgress = (newPages: MangaPage[]) => {
    setPages(newPages);
    // If the active page is no longer in the list (e.g., initial structure generation), reset it
    if (newPages.length > 0 && !newPages.find(p => p.id === activePageId)) {
        setActivePageId(newPages[0].id);
        setCurrentPageIndex(0);
    }
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          const src = event.target?.result as string;
          const newPages = pages.map(page => {
              if (page.id === 1) {
                  const existingCoverImg = page.elements.find(el => el.id === 'cover-img');
                  if (existingCoverImg) {
                      return {
                          ...page,
                          elements: page.elements.map(el => el.id === 'cover-img' ? { ...el, src } : el)
                      };
                  } else {
                      return {
                          ...page,
                          elements: [
                              ...page.elements,
                              {
                                  id: 'cover-img',
                                  type: 'image',
                                  src,
                                  x: 0,
                                  y: 0,
                                  width: 1,
                                  height: 1
                              }
                          ]
                      };
                  }
              }
              return page;
          });
          updatePages(newPages);
      };
      reader.readAsDataURL(file);
  };

  const selectedElement = selectedElementId 
      ? pages.flatMap(p => p.elements).find(el => el.id === selectedElementId) 
      : null;

  if (!isLoggedIn) {
    return <LoginPage onLogin={() => setIsLoggedIn(true)} />;
  }

  if (showDashboard) {
    return <DashboardPage onOpenEditor={() => setShowDashboard(false)} />;
  }

  return (
    <div className="relative w-screen h-screen bg-slate-50 overflow-hidden flex flex-col font-sans text-slate-900">
      
      {/* AI Story Modal */}
      {isAIStoryModalOpen && (
        <AIStoryModal 
            onClose={() => setIsAIStoryModalOpen(false)}
            onGenerate={handleAIStoryGenerate}
            onProgress={handleAIStoryProgress}
        />
      )}

      {/* Help Guide Modal */}
      {isHelpGuideOpen && (
        <HelpGuideModal onClose={() => setIsHelpGuideOpen(false)} />
      )}

      {/* Manga Reader */}
      {isPreviewMode && (
        <MangaReader 
          pages={pages} 
          onClose={() => setIsPreviewMode(false)} 
          onEditPage={(pageIndex) => {
            setIsPreviewMode(false);
            setCurrentPageIndex(Math.floor(pageIndex / 2) * 2);
            setActivePageId(pages[pageIndex].id);
          }}
        />
      )}

      {/* Background Pattern */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
            backgroundImage: 'radial-gradient(circle, #000000 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            opacity: 0.05
        }}
      />

      {/* Top Right AI Sticker CTA */}
      <div className="absolute top-6 right-6 z-50 pointer-events-auto animate-in slide-in-from-right-10 duration-700">
        <button
            onClick={() => setIsAIStoryModalOpen(true)}
            className="group relative w-32 h-32 flex items-center justify-center hover:scale-105 transition-transform"
        >
            {/* Dark Background Ring */}
            <div className="absolute inset-0 rounded-full bg-[#2c2c35] shadow-2xl border-4 border-white/10" />
            
            {/* Rotating Text Ring */}
            <div className="absolute inset-0 animate-[spin_12s_linear_infinite] group-hover:pause p-1">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                    <defs>
                        <path id="circlePath" d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
                    </defs>
                    <text fontSize="9.5" fontWeight="900" letterSpacing="1.5px" fill="white" className="uppercase drop-shadow-sm font-mono">
                        <textPath href="#circlePath" startOffset="0%">
                            Create manga with AI • Create manga with AI • 
                        </textPath>
                    </text>
                </svg>
            </div>
            
            {/* Central Image/Icon */}
            <div className="absolute w-16 h-16 rounded-full overflow-hidden border-4 border-white shadow-inner group-hover:scale-110 transition-transform duration-300 bg-white z-10">
                <img 
                    src="https://img.freepik.com/free-vector/hand-drawn-vintage-comic-illustration_23-2149624608.jpg?t=st=1771695783~exp=1771699383~hmac=7cc1f983619f7420b59e42ca370b651a55190297bce25cb379be8261b18c724b&w=2000" 
                    alt="AI" 
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Action Badge */}
            <div className="absolute top-0 right-0 bg-white text-black rounded-full p-1.5 shadow-lg transform translate-x-1 -translate-y-1 z-20 border-2 border-[#2c2c35]">
                <Wand2 size={14} strokeWidth={3} />
            </div>
        </button>
      </div>

      {/* Glass Toolbar (Top Left) */}
      <div className="absolute top-6 left-6 z-40 flex flex-col gap-2 pointer-events-auto animate-in slide-in-from-left-4 duration-500">
         <div className="relative bg-[#1c1c1e]/85 backdrop-blur-2xl p-1.5 rounded-2xl shadow-xl border border-white/10 flex items-center gap-1">
             <button 
                onClick={() => setIsMainMenuOpen(!isMainMenuOpen)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-inner border border-white/5 transition-colors ${isMainMenuOpen ? 'bg-white/20' : 'bg-white/10 hover:bg-white/20'}`}
             >
                <FileText size={20} />
             </button>
             
             <MainMenu 
                isOpen={isMainMenuOpen} 
                onClose={() => setIsMainMenuOpen(false)} 
                onLogout={() => {
                    setIsMainMenuOpen(false);
                    setIsLoggedIn(false);
                }}
             />

             <div className="flex flex-col px-3">
                 <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Project</span>
                 <div className="group flex items-center gap-2">
                    {isEditingTitle ? (
                        <input 
                            autoFocus
                            type="text" 
                            value={mangaTitle}
                            onChange={(e) => setMangaTitle(e.target.value)}
                            onBlur={() => setIsEditingTitle(false)}
                            onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(false)}
                            className="bg-transparent text-sm font-bold text-white focus:outline-none w-32 border-b border-[#686de0]"
                        />
                    ) : (
                        <button onClick={() => setIsEditingTitle(true)} className="flex items-center gap-2 text-sm font-bold text-white/90 hover:text-white transition-colors">
                            {mangaTitle}
                            <Pencil size={10} className="opacity-0 group-hover:opacity-100 transition-opacity text-white/50" />
                        </button>
                    )}
                 </div>
             </div>
             <div className="w-px h-8 bg-white/10 mx-2"></div>
             <button 
                onClick={() => setIsLayoutsPanelOpen(p => !p)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${isLayoutsPanelOpen ? 'bg-white text-black' : 'hover:bg-white/10 text-white/70 hover:text-white'}`}
             >
                <LayoutTemplate size={18} />
                <span className="text-xs font-medium">Layouts</span>
                <ChevronDown size={14} className="text-white/40" />
             </button>
             <button 
                onClick={() => setIsHelpGuideOpen(true)}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors ml-1"
                title="Help Guide"
             >
                <span className="bg-[#686de0] text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">?</span>
             </button>
         </div>
      </div>

      {/* Undo/Redo (Top Center) */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
         <div className="flex items-center gap-2">
            <button 
                onClick={handleUndo} 
                className="w-10 h-10 rounded-full flex items-center justify-center bg-[#686de0] text-white hover:bg-[#535cbe] transition-colors shadow-lg shadow-[#686de0]/20"
                title="Undo"
            >
                <Undo size={18} strokeWidth={2.5} />
            </button>
            <button 
                onClick={handleRedo} 
                className="w-10 h-10 rounded-full flex items-center justify-center bg-[#686de0] text-white hover:bg-[#535cbe] transition-colors shadow-lg shadow-[#686de0]/20"
                title="Redo"
            >
                <Redo size={18} strokeWidth={2.5} />
            </button>
         </div>
      </div>

      {/* Zoom Controls (Bottom Left) */}
      <div className="absolute bottom-6 left-6 z-40 flex items-center gap-1 bg-white p-1 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-slate-100 animate-in slide-in-from-bottom-4 duration-500">
            <button 
                onClick={handleZoomOut} 
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
                <ZoomOut size={16} strokeWidth={2.5} />
            </button>
            <button 
                onClick={handleResetZoom}
                className="w-14 h-10 flex items-center justify-center text-xs font-bold text-slate-700 hover:text-slate-900 font-mono tabular-nums select-none"
            >
                {Math.round(zoom * 100)}%
            </button>
            <button 
                onClick={handleZoomIn} 
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
                <ZoomIn size={16} strokeWidth={2.5} />
            </button>
            <div className="w-px h-5 bg-slate-200 mx-1"></div>
            <button 
                onClick={handleResetZoom} 
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                title="Fit to Screen"
            >
                <Maximize size={16} strokeWidth={2.5} />
            </button>
      </div>

      {/* Header Info (Top Left) */}
      <div className="absolute top-0 left-0 w-full p-6 z-40 pointer-events-none flex flex-col items-start gap-3 pt-24">
        {error && (
            <div className="bg-red-950/50 border border-red-500/20 text-red-200 px-4 py-2 rounded-lg text-sm flex items-center gap-2 pointer-events-auto animate-in fade-in slide-in-from-top-4 backdrop-blur shadow-lg">
                <AlertCircle size={16} />
                {error}
                <button onClick={() => setError(null)} className="ml-2 hover:text-white"><X size={14}/></button>
            </div>
        )}
      </div>

      {/* Page Navigation (Bottom Center) */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3">
        <div className="flex items-center gap-4 bg-[#1c1c1e]/85 backdrop-blur-2xl p-1.5 rounded-full border border-white/10 shadow-2xl">
            <button 
                onClick={() => setCurrentPageIndex(p => Math.max(0, p - 2))}
                disabled={!canGoPrev}
                className={`p-2.5 rounded-full transition-all ${!canGoPrev ? 'text-white/20' : 'text-white hover:bg-white/10 active:scale-95'}`}
            >
                <ChevronLeft size={20} />
            </button>
            <div className="relative flex items-center justify-center min-w-[120px]">
                <select
                    value={currentPageIndex}
                    onChange={(e) => setCurrentPageIndex(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                >
                    {Array.from({ length: Math.ceil(pages.length / 2) }).map((_, i) => {
                        const index = i * 2;
                        return (
                            <option key={index} value={index} className="text-black">
                                {index === 0 ? "Cover & Page 2" : `Pages ${index + 1}-${Math.min(index + 2, pages.length)}`}
                            </option>
                        );
                    })}
                </select>
                <span className="text-white font-semibold text-xs text-center select-none tracking-widest pointer-events-none flex items-center gap-1">
                    {currentPageIndex === 0 ? "Cover & Page 2" : `Pages ${currentPageIndex + 1}-${Math.min(currentPageIndex + 2, pages.length)}`}
                    <ChevronDown size={12} className="opacity-50" />
                </span>
            </div>
            <button 
                onClick={() => setCurrentPageIndex(p => Math.min(pages.length - (pages.length % 2 === 0 ? 2 : 1), p + 2))}
                disabled={currentPageIndex + 2 >= pages.length}
                className={`p-2.5 rounded-full transition-all ${currentPageIndex + 2 >= pages.length ? 'text-white/20' : 'text-white hover:bg-white/10 active:scale-95'}`}
            >
                <ChevronRight size={20} />
            </button>
        </div>
        <button 
            onClick={handleAddPage}
            className="w-12 h-12 rounded-full bg-[#686de0] hover:bg-[#535cbe] flex items-center justify-center text-white shadow-lg shadow-[#686de0]/30 transition-all active:scale-90 border border-white/10"
            title="Add New Page"
        >
            <Plus size={24} />
        </button>
      </div>

      {/* Main Canvas Area (Spread View) */}
      <div 
        className={`flex-1 flex items-center justify-center overflow-hidden relative cursor-grab active:cursor-grabbing ${isPanning ? 'cursor-grabbing' : ''}`}
        onPointerDown={handlePanStart}
        onPointerMove={handlePanMove}
        onPointerUp={handlePanEnd}
        onPointerLeave={handlePanEnd}
      >
        <div 
            className="flex gap-4 h-[85%] max-h-[1200px] w-full max-w-[1600px] justify-center transition-transform duration-75 ease-out origin-center"
            style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`
            }}
        >
            {/* Left Page Wrapper */}
            {leftPage && (
            <div 
                data-page-id={leftPage.id}
                className={`
                    relative aspect-[3/4] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] rounded-sm ring-1 ring-black/5 transition-all duration-300
                    ${leftPage.id === 1 ? 'bg-black' : 'bg-white'}
                    ${activePageId === leftPage.id ? 'ring-4 ring-[#686de0] ring-offset-4 ring-offset-slate-50 scale-[1.01]' : 'opacity-90 hover:opacity-100'}
                `}
                onPointerDownCapture={() => setActivePageId(leftPage.id)}
            >
                <CanvasBoard 
                    key={leftPage.id}
                    color={color}
                    brushSize={brushSize}
                    brushOpacity={brushOpacity}
                    tool={tool}
                    brushType={brushType}
                    triggerUndo={undoTriggers[leftPage.id] || 0}
                    triggerRedo={redoTriggers[leftPage.id] || 0}
                    triggerClear={clearTriggers[leftPage.id] || 0}
                    triggerSave={saveTriggers[leftPage.id] || 0}
                    triggerEffect={activePageId === leftPage.id ? effectTrigger : null}
                    layout={leftPage.layout}
                    layoutPadding={layoutPadding}
                    layoutGap={layoutGap}
                    panels={leftPage.panels || []}
                    onPanelsChange={(panels) => {
                        const newPages = pages.map(p => p.id === leftPage.id ? { ...p, panels } : p);
                        updatePages(newPages);
                    }}
                    elements={leftPage.elements}
                    selectedElementId={activePageId === leftPage.id ? selectedElementId : null}
                    onElementSelect={(id) => {
                        setActivePageId(leftPage.id);
                        setSelectedElementId(id);
                    }}
                    onElementUpdate={handleElementUpdate}
                    onElementDelete={handleElementDelete}
                    scale={zoom} // Pass zoom level
                    onDrawEnd={handleDrawEnd}
                    onElementDragEnd={(id, e) => handleElementDragEnd(leftPage.id, id, e)}
                />
                 <div className="absolute bottom-2 left-2 text-[10px] text-black/30 font-bold px-2 py-1 bg-white/50 backdrop-blur rounded-full">
                    {currentPageIndex + 1 === 1 ? "Cover Image" : `Page ${currentPageIndex + 1}`}
                 </div>
                 {leftPage.id === 1 && (
                     <div className="absolute top-2 right-2 z-50">
                         <label className="cursor-pointer bg-black/50 hover:bg-black/70 text-white text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur transition-colors flex items-center gap-2">
                             <span>Upload Cover</span>
                             <input 
                                 type="file" 
                                 accept="image/*" 
                                 className="hidden" 
                                 onChange={handleCoverUpload}
                             />
                         </label>
                     </div>
                 )}
            </div>
            )}

            {/* Right Page Wrapper */}
            {rightPage ? (
                <div 
                    data-page-id={rightPage.id}
                    className={`
                        relative aspect-[3/4] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] rounded-sm ring-1 ring-black/5 transition-all duration-300
                        ${rightPage.id === 1 ? 'bg-black' : 'bg-white'}
                        ${activePageId === rightPage.id ? 'ring-4 ring-[#686de0] ring-offset-4 ring-offset-slate-50 scale-[1.01]' : 'opacity-90 hover:opacity-100'}
                    `}
                    onPointerDownCapture={() => setActivePageId(rightPage.id)}
                >
                    <CanvasBoard 
                        key={rightPage.id}
                        color={color}
                        brushSize={brushSize}
                        brushOpacity={brushOpacity}
                        tool={tool}
                        brushType={brushType}
                        triggerUndo={undoTriggers[rightPage.id] || 0}
                        triggerRedo={redoTriggers[rightPage.id] || 0}
                        triggerClear={clearTriggers[rightPage.id] || 0}
                        triggerSave={saveTriggers[rightPage.id] || 0}
                        triggerEffect={activePageId === rightPage.id ? effectTrigger : null}
                        layout={rightPage.layout}
                        layoutPadding={layoutPadding}
                        layoutGap={layoutGap}
                        panels={rightPage.panels || []}
                        onPanelsChange={(panels) => {
                            const newPages = pages.map(p => p.id === rightPage.id ? { ...p, panels } : p);
                            updatePages(newPages);
                        }}
                        elements={rightPage.elements}
                        selectedElementId={activePageId === rightPage.id ? selectedElementId : null}
                        onElementSelect={(id) => {
                            setActivePageId(rightPage.id);
                            setSelectedElementId(id);
                        }}
                        onElementUpdate={handleElementUpdate}
                        onElementDelete={handleElementDelete}
                        scale={zoom} // Pass zoom level
                        onDrawEnd={handleDrawEnd}
                        onElementDragEnd={(id, e) => handleElementDragEnd(rightPage.id, id, e)}
                    />
                    <div className="absolute bottom-2 right-2 text-[10px] text-black/30 font-bold px-2 py-1 bg-white/50 backdrop-blur rounded-full">
                        Page {currentPageIndex + 2}
                    </div>
                    {currentPageIndex === 0 && (
                        <div className="absolute top-4 right-4 z-50">
                            <button 
                                onClick={() => setIsPreviewMode(true)}
                                className="bg-[#686de0] hover:bg-[#535cbe] text-white px-4 py-2 rounded-lg font-bold shadow-lg flex items-center gap-2 transition-all hover:scale-105"
                            >
                                <BookOpen size={18} />
                                Preview Manga
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="aspect-[3/4] flex items-center justify-center border-2 border-dashed border-black/5 rounded-sm bg-black/[0.02]">
                    <button 
                        onClick={handleAddPage}
                        className="flex flex-col items-center gap-2 text-black/30 hover:text-[#686de0] transition-colors"
                    >
                        <Plus size={40} strokeWidth={1.5} />
                        <span className="font-medium">Create Page {currentPageIndex + 2}</span>
                    </button>
                </div>
            )}

        </div>
      </div>

      {/* Floating Interface */}
      <FloatingMenu
        currentColor={color}
        currentSize={brushSize}
        currentTool={tool}
        onColorChange={setColor}
        onSizeChange={setBrushSize}
        onToolChange={setTool}
        onUndo={handleUndo}
        onClear={handleClear}
        onSave={handleSave}
        onMagicClick={handleMagicClick}
        onToggleColorPanel={toggleColorPanel}
        onToggleLayersPanel={toggleLayersPanel}
        onToggleSettingsPanel={toggleSettingsPanel}
        onToggleBubblesPanel={toggleBubblesPanel}
        onToggleTextPanel={toggleTextPanel}
        onToggleToolsPanel={toggleToolsPanel}
        onToggleCharactersPanel={toggleCharactersPanel}
        onToggleEffectsPanel={toggleEffectsPanel}
        onToggleBrushStudio={toggleBrushStudio}
        isGenerating={isGenerating}
      />

      {/* Draggable Panels */}
      {isBrushStudioOpen && (
          <BrushStudioPanel
            onClose={() => setIsBrushStudioOpen(false)}
            brushSize={brushSize}
            setBrushSize={setBrushSize}
            brushOpacity={brushOpacity}
            setBrushOpacity={setBrushOpacity}
            brushType={brushType}
            setBrushType={setBrushType}
            initialPosition={{ x: 40, y: 300 }}
          />
      )}

      {isColorPanelOpen && (
          <ColorPanel 
            color={color} 
            onChange={setColor} 
            onClose={() => setIsColorPanelOpen(false)} 
            initialPosition={{ x: windowWidth - 350, y: 80 }} 
          />
      )}

      {isLayersPanelOpen && (
          <LayersPanel
            pages={pages}
            activePageId={activePageId}
            selectedId={selectedElementId}
            onSelect={(id, pageId) => {
                setActivePageId(pageId);
                setSelectedElementId(id);
            }}
            onToggleVisible={handleToggleVisible}
            onToggleLock={handleToggleLock}
            onDelete={handleElementDelete}
            onReorder={handleLayerReorder}
            onClose={() => setIsLayersPanelOpen(false)}
            initialPosition={{ x: windowWidth - 350, y: 140 }} 
          />
      )}

      {isSettingsPanelOpen && (
          <SettingsPanel
             onClose={() => setIsSettingsPanelOpen(false)}
             initialPosition={{ x: 340, y: 80 }} 
          />
      )}
      
      {isBubblesPanelOpen && (
          <BubblesPanel
             onClose={() => setIsBubblesPanelOpen(false)}
             onAddBubble={handleAddBubble}
             onUpdateBubble={(updates) => selectedElementId && handleElementUpdate(selectedElementId, updates)}
             selectedElement={selectedElement}
             initialPosition={{ x: 340, y: 300 }} 
          />
      )}

      {isTextPanelOpen && (
          <TextPanel
             onClose={() => setIsTextPanelOpen(false)}
             onAddText={handleAddText}
             onUpdateText={(updates) => selectedElementId && handleElementUpdate(selectedElementId, updates)}
             selectedElement={selectedElement}
             initialPosition={{ x: 340, y: 300 }} 
          />
      )}

      {isToolsPanelOpen && (
          <ToolsPanel
            currentTool={tool}
            currentSize={brushSize}
            currentBrushType={brushType}
            onToolChange={setTool}
            onSizeChange={setBrushSize}
            onBrushTypeChange={setBrushType}
            onClose={() => setIsToolsPanelOpen(false)}
            initialPosition={{ x: 40, y: 140 }}
          />
      )}

      {isCharactersPanelOpen && (
          <CharactersPanel
            onSelectCharacter={handleCharacterSelect}
            onClose={() => setIsCharactersPanelOpen(false)}
            initialPosition={{ x: windowWidth - 350, y: 140 }}
          />
      )}

      {isLayoutsPanelOpen && (
          <LayoutsPanel
            currentLayout={(pages.find(p => p.id === activePageId) || leftPage || pages[0])?.layout || 'plain'}
            onLayoutSelect={handleLayoutSelect}
            layoutPadding={layoutPadding}
            layoutGap={layoutGap}
            onPaddingChange={handlePaddingChange}
            onGapChange={handleGapChange}
            onClose={() => setIsLayoutsPanelOpen(false)}
            initialPosition={{ x: 40, y: 140 }}
          />
      )}

      {isEffectsPanelOpen && (
          <EffectsPanel
            onApplyEffect={handleApplyEffect}
            onClose={() => setIsEffectsPanelOpen(false)}
            initialPosition={{ x: windowWidth - 350, y: 300 }}
          />
      )}

      {/* Magic Modal - Dark Glass */}
      {isMagicModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#1c1c1e]/90 backdrop-blur-3xl border border-white/10 rounded-[32px] w-full max-w-md shadow-2xl p-6 relative animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            <button 
              onClick={() => !isGenerating && setIsMagicModalOpen(false)}
              className="absolute top-5 right-5 text-white/40 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 mb-4 text-[#686de0]">
              <div className="p-2 bg-[#686de0]/20 rounded-xl">
                 <Sparkles size={24} className="text-[#686de0]" />
              </div>
              <h2 className="text-xl font-semibold text-white">Magic Generation</h2>
            </div>
            
            <p className="text-white/60 text-sm mb-6 leading-relaxed">
              Describe what you want to add to your canvas. The AI will generate an image and paint it for you.
            </p>

            <textarea
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white placeholder:text-white/20 focus:outline-none focus:border-white/20 resize-none h-32 mb-6"
              placeholder="A futuristic city with neon lights..."
              value={magicPrompt}
              onChange={(e) => setMagicPrompt(e.target.value)}
              disabled={isGenerating}
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsMagicModalOpen(false)}
                className="px-6 py-3 text-white/60 hover:text-white text-sm font-medium transition-colors"
                disabled={isGenerating}
              >
                Cancel
              </button>
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !magicPrompt.trim()}
                className={`
                  px-8 py-3 rounded-2xl text-sm font-bold text-white shadow-lg flex items-center gap-2
                  ${isGenerating 
                    ? 'bg-white/10 cursor-not-allowed text-white/30' 
                    : 'bg-[#686de0] hover:bg-[#535cbe] shadow-[#686de0]/40'
                  }
                  transition-all
                `}
              >
                {isGenerating ? 'Generating...' : 'Generate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;