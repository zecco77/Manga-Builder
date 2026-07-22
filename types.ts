
export enum ToolType {
  BRUSH = 'BRUSH',
  ERASER = 'ERASER',
  FILL = 'FILL', // Future extension
  MOVE = 'MOVE', // New tool for moving/resizing
}

export enum BrushType {
  PEN = 'PEN',
  PENCIL = 'PENCIL',
  MARKER = 'MARKER',
  AIRBRUSH = 'AIRBRUSH',
  TONE_DOTS = 'TONE_DOTS',
  TONE_LINES = 'TONE_LINES',
  TONE_NOISE = 'TONE_NOISE',
  G_PEN = 'G_PEN',
  MARU_PEN = 'MARU_PEN',
  KABURA_PEN = 'KABURA_PEN',
  FUDE_BRUSH = 'FUDE_BRUSH',
  BETA_BRUSH = 'BETA_BRUSH'
}

export enum FilterType {
  GRAYSCALE = 'GRAYSCALE',
  HALFTONE = 'HALFTONE',
  BLUR = 'BLUR',
  INVERT = 'INVERT',
  THRESHOLD = 'THRESHOLD'
}

export interface Point {
  x: number;
  y: number;
}

export interface DrawPath {
  points: Point[];
  color: string;
  size: number;
  tool: ToolType;
}

export interface GeminiImageConfig {
  prompt: string;
  aspectRatio: string;
}

export type BubbleStyle = 'speak' | 'think' | 'shout' | 'box';

export interface MangaElement {
  id: string;
  type: 'image' | 'bubble' | 'text';
  src?: string;       // for images
  prompt?: string;    // for AI image generation
  text?: string;      // for bubbles and text
  bubbleStyle?: BubbleStyle;
  x: number;          // Normalized 0-1
  y: number;          // Normalized 0-1
  width: number;      // Normalized 0-1
  height?: number;     // Normalized 0-1, optional (if auto-aspect)
  rotation?: number;
  color?: string;      // Text color
  
  // Style properties
  fontWeight?: 'normal' | 'bold';
  fontFamily?: string;
  textAlign?: 'left' | 'center' | 'right';
  fontSizeScale?: number; // Scaling factor relative to box size (default 1.0)

  // Layer properties
  visible?: boolean;
  locked?: boolean;
}

export type LayoutType = 'plain' | '1x1' | '1x2' | '1x3' | '2x2' | '4koma' | 'dynamic-1' | 'dynamic-2' | 'action-1' | 'action-2';

export interface PanelPoint {
  x: number;
  y: number;
}

export interface Panel {
  id: string;
  points: PanelPoint[]; // Array of 4 points for a quadrilateral
}

export interface MangaPage {
  id: number;
  layout: LayoutType;
  panels?: Panel[];
  elements: MangaElement[];
}
