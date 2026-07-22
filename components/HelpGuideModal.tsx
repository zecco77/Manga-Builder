import React from 'react';
import { X, MousePointer2, Type, MessageCircle, Image as ImageIcon, LayoutTemplate, Wand2, Layers, Download, Circle, Move, Sparkles, PenTool, Upload } from 'lucide-react';

interface HelpGuideModalProps {
  onClose: () => void;
}

export const HelpGuideModal: React.FC<HelpGuideModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#1c1c1e] w-full max-w-2xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="bg-[#686de0] text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">?</span>
            How to use Manga Builder
          </h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          <div className="space-y-8">

            <section>
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-wider mb-4">Limitless Imagination</h3>
              <p className="text-white/70 text-sm mb-4 leading-relaxed">
                Manga Builder empowers your creativity with three core capabilities, allowing you to bring any story to life:
              </p>
              <div className="space-y-3">
                <GuideRow icon={Sparkles} title="1. Generate with AI" desc="Instantly generate complete manga pages, panels, or individual characters using advanced AI." />
                <GuideRow icon={PenTool} title="2. Draw from Zero" desc="Draw and design your manga from the ground up using our comprehensive suite of digital brushes and tools." />
                <GuideRow icon={Upload} title="3. Digitize & Narrate" desc="Upload your traditional paper manga to digitize it, add dynamic speech bubbles, and narrate your unique story." />
              </div>
            </section>
            
            <section>
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-wider mb-4">Core Interface</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <GuideCard 
                  icon={Circle} 
                  title="Circular Menu" 
                  desc="The floating circular menu is your main toolkit. Hover over it to expand and access tools like Draw, Text, Bubbles, Characters, Effects, and Layers." 
                />
                <GuideCard 
                  icon={Move} 
                  title="Draggable Panels" 
                  desc="All tool panels (Bubbles, Text, Layers, etc.) can be dragged around the screen. Click and hold the top header of any panel to move it out of your way." 
                />
              </div>
            </section>

            <section>
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-wider mb-4">Basic Navigation</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <GuideCard 
                  icon={MousePointer2} 
                  title="Pan & Zoom" 
                  desc="Click and drag on the background to pan around. Use the zoom controls in the bottom left to get closer." 
                />
                <GuideCard 
                  icon={LayoutTemplate} 
                  title="Layouts" 
                  desc="Change panel layouts from the top menu. Adjust padding and gaps to fit your style." 
                />
              </div>
            </section>

            <section>
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-wider mb-4">Adding Content</h3>
              <div className="space-y-3">
                <GuideRow icon={Wand2} title="AI Generation" desc="Click the floating wand icon to generate full manga pages or individual characters using AI." />
                <GuideRow icon={ImageIcon} title="Characters & Assets" desc="Use the Characters panel to add generated images or upload your own assets." />
                <GuideRow icon={MessageCircle} title="Speech Bubbles" desc="Add various types of speech bubbles (speak, think, shout) from the Bubbles panel." />
                <GuideRow icon={Type} title="Text" desc="Add floating text or sound effects. Double-click any text or bubble to edit its content." />
              </div>
            </section>

            <section>
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-wider mb-4">Editing & Layers</h3>
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <ul className="space-y-3 text-sm text-white/70">
                  <li className="flex items-start gap-2">
                    <span className="text-[#686de0] mt-0.5">•</span>
                    <span><strong>Select:</strong> Click any element to select it. You can then move, resize, or rotate it.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#686de0] mt-0.5">•</span>
                    <span><strong>Layers:</strong> Use the Layers panel to reorder elements (bring to front / send to back), lock them, or hide them.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#686de0] mt-0.5">•</span>
                    <span><strong>Delete:</strong> Press the Delete or Backspace key to remove the selected element.</span>
                  </li>
                </ul>
              </div>
            </section>

          </div>
        </div>

        <div className="p-6 border-t border-white/10 bg-black/20 flex justify-end">
          <button 
            onClick={onClose}
            className="bg-[#686de0] hover:bg-[#535cbe] text-white px-6 py-2.5 rounded-xl font-bold transition-colors"
          >
            Got it, let's create!
          </button>
        </div>
      </div>
    </div>
  );
};

const GuideCard = ({ icon: Icon, title, desc }: any) => (
  <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex flex-col gap-2">
    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white mb-1">
      <Icon size={16} />
    </div>
    <h4 className="text-white font-bold text-sm">{title}</h4>
    <p className="text-white/50 text-xs leading-relaxed">{desc}</p>
  </div>
);

const GuideRow = ({ icon: Icon, title, desc }: any) => (
  <div className="flex items-start gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white shrink-0">
      <Icon size={20} />
    </div>
    <div>
      <h4 className="text-white font-bold text-sm mb-1">{title}</h4>
      <p className="text-white/50 text-xs leading-relaxed">{desc}</p>
    </div>
  </div>
);
