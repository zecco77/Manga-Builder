import React, { useState, useRef } from 'react';
import { DraggablePanel } from './DraggablePanel';
import { Plus, User, Sparkles, Upload, Loader2, Image as ImageIcon, ArrowLeft, Trash2 } from 'lucide-react';
import { generateImage } from '../services/imageService';

interface Character {
  id: string;
  name: string;
  src: string | null;
}

interface CharactersPanelProps {
  onSelectCharacter: (url: string) => void;
  onClose: () => void;
  initialPosition?: { x: number; y: number };
}

export const CharactersPanel: React.FC<CharactersPanelProps> = ({ 
  onSelectCharacter, 
  onClose, 
  initialPosition 
}) => {
  
  const [characters, setCharacters] = useState<Character[]>([
    { id: '1', name: 'Anime Girl', src: 'https://img.freepik.com/free-photo/anime-girl-winking-showing-peace-sign_23-2152020062.jpg?t=st=1770661041~exp=1770664641~hmac=4466a26c104e73d2ebba4645a8bffafd9eeed673675bfdeaa41e2816786f5af5&w=2000' },
    { id: '2', name: 'Sketch', src: 'https://img.freepik.com/free-vector/hand-drawn-anime-coloring-pages-illustration_52683-160559.jpg?t=st=1770661093~exp=1770664693~hmac=104d926f2ffd35b176c6945807017fa8e81dd08a7c843afc6714bce4199f01fd&w=2000' },
  ]);

  const [view, setView] = useState<'list' | 'generate' | 'upload'>('list');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
        const imageUrl = await generateImage(prompt + ", anime character design, manga style, white background, full body character sheet");
        const newChar: Character = {
            id: Date.now().toString(),
            name: prompt.split(' ')[0].substring(0, 10) || 'New Char',
            src: imageUrl
        };
        setCharacters([newChar, ...characters]);
        setView('list');
        setPrompt('');
    } catch (error: any) {
        console.error("Failed to generate character", error);
        setError(error.message || "Failed to generate character. Please try again.");
    } finally {
        setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setUploadPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const confirmUpload = () => {
      if (uploadPreview) {
          const newChar: Character = {
              id: Date.now().toString(),
              name: 'Uploaded',
              src: uploadPreview
          };
          setCharacters([newChar, ...characters]);
          setUploadPreview(null);
          setView('list');
      }
  };

  const deleteCharacter = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setCharacters(characters.filter(c => c.id !== id));
  };

  return (
    <DraggablePanel title="Characters" onClose={onClose} initialPosition={initialPosition}>
      <div className="min-w-[280px]">
        
        {view === 'list' && (
            <>
                <div className="grid grid-cols-2 gap-2 mb-4">
                    <button 
                        onClick={() => setView('generate')}
                        className="flex items-center justify-center gap-2 bg-[#686de0] hover:bg-[#535cbe] text-white py-2.5 rounded-xl transition-colors shadow-lg shadow-[#686de0]/30"
                    >
                        <Sparkles size={16} />
                        <span className="text-xs font-bold">Generate</span>
                    </button>
                    <button 
                        onClick={() => setView('upload')}
                        className="flex items-center justify-center gap-2 bg-[#2c2c2e] hover:bg-[#3a3a3c] text-white py-2.5 rounded-xl transition-colors border border-white/10"
                    >
                        <Upload size={16} />
                        <span className="text-xs font-bold">Upload</span>
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                    {characters.map((char) => (
                        <button
                            key={char.id}
                            onClick={() => char.src && onSelectCharacter(char.src)}
                            className="group relative aspect-square rounded-xl overflow-hidden bg-white/5 border border-white/5 hover:border-white/20 transition-all"
                        >
                            {char.src ? (
                                <>
                                    <img src={char.src} alt={char.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60"></div>
                                </>
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-white/20 group-hover:text-white/40">
                                    <User size={32} />
                                </div>
                            )}
                            
                            <span className="absolute bottom-2 left-2 text-[10px] font-bold text-white/80 drop-shadow-md truncate max-w-[80%]">
                                {char.name}
                            </span>

                            <div 
                                onClick={(e) => deleteCharacter(char.id, e)}
                                className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white/50 hover:text-red-400 hover:bg-black/80 opacity-0 group-hover:opacity-100 transition-all"
                            >
                                <Trash2 size={12} />
                            </div>
                        </button>
                    ))}
                </div>
            </>
        )}

        {view === 'generate' && (
            <div className="animate-in slide-in-from-right-4 duration-200">
                <button onClick={() => setView('list')} className="flex items-center gap-1 text-white/50 hover:text-white text-xs mb-3 transition-colors">
                    <ArrowLeft size={12} /> Back
                </button>
                
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe your character (e.g. A cyberpunk samurai with neon armor)..."
                    className="w-full h-24 bg-black/20 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#686de0] resize-none mb-3"
                />
                
                {error && (
                    <div className="mb-3 p-2 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-xs flex items-center gap-2">
                        <span>{error}</span>
                    </div>
                )}
                
                <button 
                    onClick={handleGenerate}
                    disabled={!prompt.trim() || isGenerating}
                    className="w-full flex items-center justify-center gap-2 bg-[#686de0] hover:bg-[#535cbe] disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-xl transition-colors shadow-lg shadow-[#686de0]/30"
                >
                    {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    <span className="text-sm font-bold">{isGenerating ? 'Generating...' : 'Create Character'}</span>
                </button>
            </div>
        )}

        {view === 'upload' && (
            <div className="animate-in slide-in-from-right-4 duration-200">
                <button onClick={() => { setView('list'); setUploadPreview(null); }} className="flex items-center gap-1 text-white/50 hover:text-white text-xs mb-3 transition-colors">
                    <ArrowLeft size={12} /> Back
                </button>

                {!uploadPreview ? (
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full aspect-square border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 text-white/30 hover:text-white/60 hover:border-white/30 hover:bg-white/5 transition-all cursor-pointer mb-3"
                    >
                        <Upload size={32} />
                        <span className="text-xs font-medium">Click to upload image</span>
                        <input 
                            type="file" 
                            ref={fileInputRef}
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileUpload}
                        />
                    </div>
                ) : (
                    <div className="w-full aspect-square rounded-xl overflow-hidden mb-3 relative group">
                        <img src={uploadPreview} alt="Preview" className="w-full h-full object-cover" />
                        <button 
                            onClick={() => setUploadPreview(null)}
                            className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white hover:bg-red-500 transition-colors"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                )}

                <button 
                    onClick={confirmUpload}
                    disabled={!uploadPreview}
                    className="w-full flex items-center justify-center gap-2 bg-[#686de0] hover:bg-[#535cbe] disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-xl transition-colors shadow-lg shadow-[#686de0]/30"
                >
                    <ImageIcon size={16} />
                    <span className="text-sm font-bold">Add to Library</span>
                </button>
            </div>
        )}

      </div>
    </DraggablePanel>
  );
};