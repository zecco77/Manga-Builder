import React, { useState } from 'react';
import { X, Sparkles, Loader2, AlertCircle, ChevronDown, Users } from 'lucide-react';
import { generateMangaFromStory } from '../services/storyService';
import { generateImage } from '../services/imageService';
import { MangaPage } from '../types';

interface AIStoryModalProps {
  onClose: () => void;
  onGenerate: (pages: MangaPage[]) => void;
  onProgress?: (pages: MangaPage[]) => void;
}

export const AIStoryModal: React.FC<AIStoryModalProps> = ({ onClose, onGenerate, onProgress }) => {
  const [story, setStory] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState('Fate Series Style');
  const [isStyleOpen, setIsStyleOpen] = useState(false);
  const [isCharacterOpen, setIsCharacterOpen] = useState(false);
  const [selectedCharacters, setSelectedCharacters] = useState<string[]>(['Protagonist', 'Antagonist']);
  const [colorMode, setColorMode] = useState<'colored' | 'bw'>('bw');

  const styles = [
    { name: 'Fate Series Style', image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=200&auto=format&fit=crop' },
    { name: 'Naruto Style', image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=200&auto=format&fit=crop' },
    { name: 'One Piece Style', image: 'https://images.unsplash.com/photo-1613376023733-0a73315d9b06?q=80&w=200&auto=format&fit=crop' },
    { name: 'Attack on Titan Style', image: 'https://images.unsplash.com/photo-1541562232579-512a21360020?q=80&w=200&auto=format&fit=crop' },
    { name: 'Studio Ghibli Style', image: 'https://images.unsplash.com/photo-1580477667995-2b94f01c9516?q=80&w=200&auto=format&fit=crop' },
    { name: 'Cyberpunk Style', image: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?q=80&w=200&auto=format&fit=crop' },
  ];

  const characters = [
    'Protagonist', 'Antagonist', 'Love Interest', 'Rival', 'Mentor', 'Sidekick', 'Comic Relief', 'Monster'
  ];

  const toggleCharacter = (char: string) => {
    if (selectedCharacters.includes(char)) {
      setSelectedCharacters(selectedCharacters.filter(c => c !== char));
    } else {
      setSelectedCharacters([...selectedCharacters, char]);
    }
  };

  const handleGenerate = async () => {
    if (!story.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setStatus('Crafting your story structure...');
    
    try {
      // 1. Generate Structure
      // Pass style and characters to the story generation service if needed, 
      // or append to the story prompt here.
      const augmentedStory = `Style: ${selectedStyle}. Characters: ${selectedCharacters.join(', ')}. Story: ${story}`;
      const pages = await generateMangaFromStory(augmentedStory);
      
      if (pages.length === 0) {
          throw new Error("Failed to generate story structure.");
      }

      // Show structure immediately
      if (onProgress) {
        onProgress(pages);
      }

      // 2. Generate Images for All Panels
      setStatus('Summoning characters and worlds...');
      
      const updatedPages = [...pages];
      
      // Collect all image tasks
      const imageTasks: { pageIndex: number, elementIndex: number, prompt: string }[] = [];
      updatedPages.forEach((page, pIdx) => {
          page.elements.forEach((el, eIdx) => {
              if (el.type === 'image' && el.prompt) {
                  imageTasks.push({ pageIndex: pIdx, elementIndex: eIdx, prompt: el.prompt });
              }
          });
      });

      let started = 0;
      let completed = 0;
      const total = imageTasks.length;

      // Batch size of 1 for sequential generation to avoid rate limits
      const batchSize = 1;
      for (let i = 0; i < imageTasks.length; i += batchSize) {
          const batch = imageTasks.slice(i, i + batchSize);
          
          await Promise.all(batch.map(async (task) => {
              const el = updatedPages[task.pageIndex].elements[task.elementIndex];
              const currentTaskNumber = ++started;
              try {
                  setStatus(`Drawing panel ${currentTaskNumber} of ${total}...`);
                  
                  let stylePrompt = colorMode === 'bw' 
                    ? ", black and white ink style, manga screentones" 
                    : ", full color, vibrant colors";
                  
                  stylePrompt += ", anime style, high quality, detailed manga art";
                  
                  if (selectedStyle === 'Fate Series Style') stylePrompt += ", fate series art style, high contrast, detailed shading, cinematic lighting, ufotable style";
                  else if (selectedStyle === 'Naruto Style') stylePrompt += ", naruto art style, kishimoto style, dynamic action lines";
                  else if (selectedStyle === 'One Piece Style') stylePrompt += ", one piece art style, oda style, exaggerated expressions";
                  else if (selectedStyle === 'Attack on Titan Style') stylePrompt += ", attack on titan art style, wit studio style, thick lines, gritty";
                  else if (selectedStyle === 'Studio Ghibli Style') stylePrompt += ", studio ghibli art style, miyazaki style, soft colors, detailed backgrounds";
                  else if (selectedStyle === 'Cyberpunk Style') stylePrompt += ", cyberpunk edgerunners art style, neon colors, futuristic, trigger studio style";

                  const characterPrompt = selectedCharacters.length > 0 ? `, featuring ${selectedCharacters.join(', ')}` : "";

                  const imageUrl = await generateImage(el.prompt + stylePrompt + characterPrompt);
                  el.src = imageUrl;
              } catch (imgError: any) {
                  console.error("Failed to generate image for panel:", imgError);
                  if (imgError.message && imgError.message.includes('Permission Denied')) {
                      throw imgError; // Stop generation if permission denied
                  }
              } finally {
                  completed++;
              }
          }));
          
          // Update progress after each batch
          if (onProgress) {
              onProgress([...updatedPages]);
          }

          // Add a delay between requests to respect rate limits (15 RPM free tier)
          if (i < imageTasks.length - 1) {
              await new Promise(resolve => setTimeout(resolve, 6000));
          }
      }

      onGenerate(updatedPages);
      onClose();
    } catch (err: any) {
      console.error("Failed to generate story:", err);
      setError(err.message || "Failed to generate story. Please try again.");
    } finally {
      setIsGenerating(false);
      setStatus('');
    }
  };

  return (
    <div className={`fixed inset-0 z-50 transition-all duration-500 ease-in-out ${
      isGenerating 
        ? 'bg-transparent pointer-events-auto' 
        : 'flex items-center justify-center bg-black/50 backdrop-blur-sm p-4'
    }`}>
      <div className={`bg-white shadow-2xl overflow-hidden transition-all duration-500 ease-in-out ${
        isGenerating 
          ? 'absolute bottom-6 right-6 rounded-2xl w-80 p-4 border border-purple-100' 
          : 'relative rounded-2xl w-full max-w-2xl animate-in zoom-in-95 duration-200'
      }`}>
        
        {isGenerating ? (
          <div className="flex items-center gap-4">
             <div className="p-2 bg-purple-100 rounded-full text-purple-600">
               <Loader2 size={20} className="animate-spin" />
             </div>
             <div className="flex-1 min-w-0">
               <div className="text-sm font-bold text-gray-900">AI Storyteller</div>
               <div className="text-xs text-gray-500 truncate">{status}</div>
             </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg text-white">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">AI Storyteller</h2>
                  <p className="text-sm text-gray-500">Turn your story into a manga instantly</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              
              {/* Style & Character Selectors */}
              <div className="flex items-center gap-4 mb-6 relative z-20">
                {/* Style Selector */}
                <div className="flex-1 relative">
                    <button 
                        onClick={() => { setIsStyleOpen(!isStyleOpen); setIsCharacterOpen(false); }}
                        className="w-full flex items-center justify-between p-2 rounded-2xl border-2 border-[#8b5cf6] bg-white hover:bg-purple-50 transition-colors group h-[72px]"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-200 shrink-0">
                                <img 
                                    src={styles.find(s => s.name === selectedStyle)?.image} 
                                    alt="Style" 
                                    className="w-full h-full object-cover" 
                                />
                            </div>
                            <div className="text-left">
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">STYLE</div>
                                <div className="text-base font-bold text-gray-900 truncate max-w-[120px]">{selectedStyle}</div>
                            </div>
                        </div>
                        <ChevronDown size={20} className={`text-gray-400 mr-2 transition-transform ${isStyleOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isStyleOpen && (
                        <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-30 max-h-60 overflow-y-auto">
                            {styles.map((style) => (
                                <button
                                    key={style.name}
                                    onClick={() => { setSelectedStyle(style.name); setIsStyleOpen(false); }}
                                    className="w-full flex items-center gap-3 p-3 hover:bg-purple-50 transition-colors text-left"
                                >
                                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200 shrink-0">
                                        <img src={style.image} alt={style.name} className="w-full h-full object-cover" />
                                    </div>
                                    <span className={`text-sm font-medium ${selectedStyle === style.name ? 'text-purple-600' : 'text-gray-700'}`}>
                                        {style.name}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Characters Selector */}
                <div className="flex-1 relative">
                    <button 
                        onClick={() => { setIsCharacterOpen(!isCharacterOpen); setIsStyleOpen(false); }}
                        className="w-full flex items-center gap-3 p-2 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 transition-colors h-[72px]"
                    >
                        <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                            <Users size={24} />
                        </div>
                        <div className="text-left">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">CHARACTERS</div>
                            <div className="text-base font-bold text-gray-900">{selectedCharacters.length} Selected</div>
                        </div>
                    </button>

                    {isCharacterOpen && (
                        <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-30 p-2">
                            <div className="grid grid-cols-1 gap-1 max-h-60 overflow-y-auto">
                                {characters.map((char) => (
                                    <button
                                        key={char}
                                        onClick={() => toggleCharacter(char)}
                                        className={`w-full flex items-center justify-between p-2 rounded-lg text-sm font-medium transition-colors ${selectedCharacters.includes(char) ? 'bg-purple-100 text-purple-700' : 'hover:bg-gray-50 text-gray-700'}`}
                                    >
                                        <span>{char}</span>
                                        {selectedCharacters.includes(char) && <Sparkles size={14} />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                
                {/* Generate Button (Inline) */}
                 <button 
                    onClick={handleGenerate}
                    disabled={!story.trim() || isGenerating}
                    className="h-[72px] px-8 rounded-2xl bg-[#8b5cf6] text-white font-bold shadow-lg shadow-purple-500/30 hover:bg-[#7c3aed] hover:scale-105 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shrink-0"
                  >
                    <Sparkles size={24} />
                    <span className="text-lg">Generate</span>
                  </button>
              </div>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex bg-gray-100 p-1 rounded-xl">
                    <button 
                        onClick={() => setColorMode('bw')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${colorMode === 'bw' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        B/W Manga
                    </button>
                    <button 
                        onClick={() => setColorMode('colored')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${colorMode === 'colored' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Colored Manga
                    </button>
                </div>
              </div>

              <textarea
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Once upon a time in a futuristic Tokyo..."
                className="w-full h-64 p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all resize-none text-gray-700 placeholder:text-gray-400"
              />
              
              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <span>Be descriptive for better results!</span>
                <span>{story.length} chars</span>
              </div>

              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-center gap-2">
                    <AlertCircle size={16} />
                    {error}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button 
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl text-gray-600 font-medium hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
