import { GoogleGenAI, Type } from "@google/genai";
import { MangaPage, LayoutType, MangaElement, BubbleStyle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface StoryPanel {
  description: string;
  dialogue?: string;
  speaker?: string;
}

interface StoryPage {
  layout: LayoutType;
  panels: StoryPanel[];
}

export const generateMangaFromStory = async (story: string): Promise<MangaPage[]> => {
  const model = "gemini-3-flash-preview"; 
  
  const prompt = `
    You are a professional manga artist and writer. 
    Convert the following story into a manga script structured as a JSON array of pages.
    
    Story: "${story}"

    Requirements:
    1. Break the story into 2-3 pages.
    2. For each page, choose a suitable layout from: '1x1', '1x2', '1x3', '2x2', '4koma'.
    3. For each panel in the layout, provide:
       - A detailed visual description for the image generation prompt (focus on the action, characters, and setting).
       - Any dialogue or narration (optional).
    4. Ensure the number of panels matches the layout (e.g., '1x2' needs 2 panels).

    Output Format (JSON):
    [
      {
        "layout": "1x2",
        "panels": [
          { "description": "Close up of character X...", "dialogue": "Hello!", "speaker": "X" },
          { "description": "Wide shot of city...", "dialogue": "Where am I?", "speaker": "X" }
        ]
      }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              layout: { type: Type.STRING, enum: ['1x1', '1x2', '1x3', '2x2', '4koma'] },
              panels: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    description: { type: Type.STRING },
                    dialogue: { type: Type.STRING },
                    speaker: { type: Type.STRING }
                  },
                  required: ["description"]
                }
              }
            },
            required: ["layout", "panels"]
          }
        }
      }
    });

    if (!response.text) {
      throw new Error("No response text from Gemini");
    }

    const storyPages = JSON.parse(response.text) as StoryPage[];
    return convertStoryToMangaPages(storyPages);

  } catch (error) {
    console.error("Error generating manga story:", error);
    throw error; // Re-throw to be handled by the UI
  }
};

const convertStoryToMangaPages = (storyPages: StoryPage[]): MangaPage[] => {
  const generatedPages = storyPages.map((page, index) => {
    const elements: MangaElement[] = [];
    const layout = page.layout;
    
    // Helper to add image panel
    const addPanel = (panelIndex: number, x: number, y: number, w: number, h: number) => {
      const panel = page.panels[panelIndex];
      if (!panel) return;

      // Image Element
      elements.push({
        id: `page-${index + 1}-panel-${panelIndex}-img`,
        type: 'image',
        x, y, width: w, height: h,
        src: '', // Placeholder, will need generation
        prompt: panel.description,
        visible: true
      });

      // Dialogue Bubble (if exists)
      if (panel.dialogue) {
        elements.push({
          id: `page-${index + 1}-panel-${panelIndex}-text`,
          type: 'bubble',
          text: panel.dialogue,
          bubbleStyle: 'speak',
          x: x + w * 0.5 - 0.15, // Center-ish
          y: y + h * 0.8 - 0.1,  // Bottom-ish
          width: 0.3,
          height: 0.15,
          visible: true,
          color: '#000000',
          fontSizeScale: 1
        });
      }
    };

    // Layout Logic (Simple mapping)
    // Assuming standard padding/gap from CanvasBoard (but normalized 0-1 here)
    // We'll just use simple grid logic for normalized coordinates
    
    if (layout === '1x1') {
        addPanel(0, 0, 0, 1, 1);
    } else if (layout === '1x2') {
        addPanel(0, 0, 0, 1, 0.5);
        addPanel(1, 0, 0.5, 1, 0.5);
    } else if (layout === '1x3') {
        addPanel(0, 0, 0, 1, 0.33);
        addPanel(1, 0, 0.33, 1, 0.33);
        addPanel(2, 0, 0.66, 1, 0.33);
    } else if (layout === '2x2') {
        addPanel(0, 0, 0, 0.5, 0.5);
        addPanel(1, 0.5, 0, 0.5, 0.5);
        addPanel(2, 0, 0.5, 0.5, 0.5);
        addPanel(3, 0.5, 0.5, 0.5, 0.5);
    } else if (layout === '4koma') {
        addPanel(0, 0, 0, 1, 0.25);
        addPanel(1, 0, 0.25, 1, 0.25);
        addPanel(2, 0, 0.5, 1, 0.25);
        addPanel(3, 0, 0.75, 1, 0.25);
    }

    return {
      id: Date.now() + index + 1,
      layout,
      elements
    };
  });

  const coverPage: MangaPage = {
    id: Date.now(),
    layout: '1x1',
    elements: [
      {
        id: `cover-img`,
        type: 'image',
        x: 0, y: 0, width: 1, height: 1,
        src: '',
        prompt: 'A dramatic manga cover page, high quality, detailed, title page art',
        visible: true
      },
      {
        id: `cover-title`,
        type: 'text',
        text: 'Manga Title',
        x: 0.1, y: 0.1, width: 0.8, height: 0.2,
        visible: true,
        color: '#ffffff',
        fontSizeScale: 2,
        fontWeight: 'bold',
        textAlign: 'center'
      }
    ]
  };

  return [coverPage, ...generatedPages];
};
