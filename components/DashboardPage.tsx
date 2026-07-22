import React from 'react';
import { 
  Search, Home, BookOpen, Users, Settings, LogOut, 
  PenTool, Sparkles, Layout, Image as ImageIcon, 
  Share2, Printer, Download, Heart, MessageCircle,
  ChevronRight, Star
} from 'lucide-react';

interface DashboardPageProps {
  onOpenEditor: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onOpenEditor }) => {
  return (
    <div className="w-full h-screen bg-[#FFFDF5] text-black font-serif overflow-hidden flex selection:bg-yellow-200">
      
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r-2 border-black p-6 flex flex-col bg-[#FFFDF5]">
        {/* Logo */}
        <div className="mb-10 px-2">
          <h1 className="text-3xl font-black tracking-tighter">Manga Builder.</h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          <NavItem icon={<Home size={20} />} label="Overview" active />
          <NavItem icon={<BookOpen size={20} />} label="My Stories" />
          <NavItem icon={<Users size={20} />} label="Community" />
          <NavItem icon={<Heart size={20} />} label="Favorites" />
          <NavItem icon={<Settings size={20} />} label="Settings" />
        </nav>

        {/* Pro Plan Promo */}
        <div className="mt-auto mb-8 p-4 border-2 border-black rounded-xl bg-[#A0C4FF] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden group cursor-pointer hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all">
            <div className="relative z-10">
                <div className="w-10 h-10 bg-white border-2 border-black rounded-full flex items-center justify-center mb-3">
                    <Star size={20} className="fill-yellow-400 text-black" />
                </div>
                <h3 className="font-bold text-lg leading-tight mb-1">Upgrade to PRO</h3>
                <p className="text-xs font-sans opacity-80 mb-3">Get unlimited AI generation & export options.</p>
                <button className="w-full py-2 bg-black text-white font-bold text-xs rounded-lg hover:bg-gray-800 transition-colors">
                    Get Started
                </button>
            </div>
            {/* Decor */}
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/20 rounded-full" />
        </div>

        {/* Logout */}
        <button className="flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-black/5 rounded-xl transition-colors">
            <LogOut size={20} />
            <span>Log out</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        
        {/* Header / Search */}
        <header className="flex items-center justify-between mb-10">
            <div className="relative w-full max-w-xl">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search size={20} className="text-black/40" />
                </div>
                <input 
                    type="text" 
                    placeholder="Search anything..." 
                    className="w-full bg-white border-2 border-black rounded-full py-3 pl-12 pr-6 font-sans text-sm focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-shadow"
                />
            </div>
            
            <div className="flex items-center gap-4 ml-8">
                <div className="flex items-center gap-2 px-4 py-2 border-2 border-black rounded-full bg-[#FDFFB6] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer hover:translate-y-[-1px] transition-transform">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-xs font-bold font-sans">System Online</span>
                </div>
            </div>
        </header>

        {/* Creation Scenarios */}
        <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black">Start Creating</h2>
                <button className="text-sm font-bold underline decoration-2 underline-offset-2 hover:text-blue-600">See all modes</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Scenario 1: AI Prompt */}
                <CreationCard 
                    title="AI Storyteller"
                    description="Write a prompt, get a full manga page instantly."
                    icon={<Sparkles size={24} />}
                    color="bg-[#FFB7B2]"
                    onClick={onOpenEditor}
                    tag="New"
                />
                
                {/* Scenario 2: Sketch to Manga */}
                <CreationCard 
                    title="Sketch to Life"
                    description="Upload your rough sketches and let AI finish them."
                    icon={<PenTool size={24} />}
                    color="bg-[#A0C4FF]"
                    onClick={onOpenEditor}
                />

                {/* Scenario 3: Manual Editor */}
                <CreationCard 
                    title="Pro Editor"
                    description="Start from scratch with professional tools."
                    icon={<Layout size={24} />}
                    color="bg-[#CAFFBF]"
                    onClick={onOpenEditor}
                    tag="Popular"
                />
            </div>
        </section>

        {/* Recent Projects */}
        <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black">Recent Masterpieces</h2>
                <button className="text-sm font-bold underline decoration-2 underline-offset-2 hover:text-blue-600">View all</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <ProjectCard 
                    title="The Lost City"
                    author="You"
                    image="https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=2574&auto=format&fit=crop"
                    price="$40"
                    tag="Draft"
                />
                <ProjectCard 
                    title="Cyber Punk 2099"
                    author="You"
                    image="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop"
                    price="$45"
                    tag="Published"
                />
                <ProjectCard 
                    title="Magic Academy"
                    author="You"
                    image="https://static.vecteezy.com/system/resources/previews/046/947/104/mp4/a-young-witch-studies-a-spellbook-in-an-enchanted-forest-surrounded-by-oversized-mushrooms-and-vibrant-flora-with-anime-style-free-video.mp4"
                    isVideo
                    price="$35"
                    tag="Editing"
                />
            </div>
        </section>

        {/* Community / Publish Section */}
        <section>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black">Community Hits</h2>
                <button className="text-sm font-bold underline decoration-2 underline-offset-2 hover:text-blue-600">Explore</button>
            </div>
            
            <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row gap-8 items-center">
                <div className="flex-1">
                    <div className="inline-block px-3 py-1 bg-yellow-300 border-2 border-black rounded-full text-xs font-bold mb-4">
                        Featured Artist
                    </div>
                    <h3 className="text-3xl font-black mb-2">Neon Samurai Vol. 1</h3>
                    <p className="text-gray-600 font-sans mb-6">
                        "A breathtaking visual journey through a neon-soaked feudal Japan." - Community Review
                    </p>
                    <div className="flex gap-4">
                        <button className="px-6 py-2 bg-black text-white font-bold rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2">
                            Read Now <ChevronRight size={16} />
                        </button>
                        <button className="px-6 py-2 bg-white border-2 border-black text-black font-bold rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2">
                            <Heart size={16} /> 2.4k
                        </button>
                    </div>
                </div>
                <div className="w-full md:w-1/3 aspect-video bg-gray-100 border-2 border-black rounded-xl overflow-hidden relative shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <img 
                        src="https://images.unsplash.com/photo-1614726365723-49cfae92782f?q=80&w=2574&auto=format&fit=crop" 
                        alt="Featured" 
                        className="w-full h-full object-cover"
                    />
                </div>
            </div>
        </section>

      </main>

      {/* Right Sidebar (Stats & Actions) */}
      <aside className="w-80 flex-shrink-0 border-l-2 border-black bg-[#FFFDF5] p-6 hidden xl:flex flex-col gap-8">
        
        {/* User Profile */}
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full border-2 border-black overflow-hidden bg-yellow-200">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
            </div>
            <div>
                <h3 className="font-black text-lg leading-none">Basith Ali</h3>
                <p className="text-xs text-gray-500 font-sans mt-1">Level 12 Creator</p>
            </div>
        </div>

        {/* Latest Learned / Progress */}
        <div>
            <h3 className="font-black text-lg mb-4">Project Status</h3>
            <div className="space-y-4">
                <ProgressCard 
                    title="Chapter 4: The Reveal" 
                    progress={75} 
                    icon={<PenTool size={16} />} 
                    color="bg-[#FFB7B2]"
                />
                <ProgressCard 
                    title="Character Sheets" 
                    progress={30} 
                    icon={<Users size={16} />} 
                    color="bg-[#CAFFBF]"
                />
                <ProgressCard 
                    title="Marketing Assets" 
                    progress={100} 
                    icon={<Share2 size={16} />} 
                    color="bg-[#A0C4FF]"
                />
            </div>
        </div>

        {/* Quick Actions (Export/Print) */}
        <div className="bg-white border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="font-black text-lg mb-4">Publishing</h3>
            
            <div className="space-y-3">
                <button className="w-full flex items-center justify-between p-3 bg-gray-50 border-2 border-black rounded-lg hover:bg-gray-100 transition-colors group">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#FFB7B2] border-2 border-black rounded-md">
                            <Share2 size={16} />
                        </div>
                        <span className="font-bold text-sm">Publish to Community</span>
                    </div>
                    <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>

                <button className="w-full flex items-center justify-between p-3 bg-gray-50 border-2 border-black rounded-lg hover:bg-gray-100 transition-colors group">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#FDFFB6] border-2 border-black rounded-md">
                            <Download size={16} />
                        </div>
                        <span className="font-bold text-sm">Export PDF/CBZ</span>
                    </div>
                    <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>

                <button className="w-full flex items-center justify-between p-3 bg-gray-50 border-2 border-black rounded-lg hover:bg-gray-100 transition-colors group">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#CAFFBF] border-2 border-black rounded-md">
                            <Printer size={16} />
                        </div>
                        <span className="font-bold text-sm">Print on Demand</span>
                    </div>
                    <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
            </div>
        </div>

      </aside>

    </div>
  );
};

// --- Sub-components ---

const NavItem = ({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) => (
    <button className={`
        w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-2
        ${active 
            ? 'bg-black text-white border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]' 
            : 'bg-transparent text-gray-600 border-transparent hover:bg-black/5 hover:border-black/10'
        }
    `}>
        {icon}
        <span className="font-bold text-sm">{label}</span>
    </button>
);

const CreationCard = ({ title, description, icon, color, onClick, tag }: any) => (
    <div 
        onClick={onClick}
        className="bg-white border-2 border-black rounded-2xl p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer relative overflow-hidden group"
    >
        <div className={`w-12 h-12 ${color} border-2 border-black rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
            {icon}
        </div>
        {tag && (
            <div className="absolute top-4 right-4 px-2 py-1 bg-black text-white text-[10px] font-bold uppercase rounded-md">
                {tag}
            </div>
        )}
        <h3 className="font-black text-xl mb-2">{title}</h3>
        <p className="text-sm text-gray-600 font-sans leading-relaxed">{description}</p>
    </div>
);

const ProjectCard = ({ title, author, image, price, tag, isVideo }: any) => (
    <div className="bg-white border-2 border-black rounded-2xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group">
        <div className="h-40 w-full bg-gray-100 border-b-2 border-black relative overflow-hidden">
            {isVideo ? (
                 <video src={image} className="w-full h-full object-cover" autoPlay muted loop />
            ) : (
                <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            )}
            <div className="absolute top-3 left-3 px-2 py-1 bg-white border-2 border-black rounded-md text-[10px] font-bold uppercase">
                {tag}
            </div>
        </div>
        <div className="p-4">
            <h3 className="font-black text-lg truncate">{title}</h3>
            <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-gray-200 border border-black overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${author}`} alt={author} />
                    </div>
                    <span className="text-xs font-bold text-gray-500">{author}</span>
                </div>
                <span className="font-black text-sm">{price}</span>
            </div>
        </div>
    </div>
);

const ProgressCard = ({ title, progress, icon, color }: any) => (
    <div className="bg-white border-2 border-black rounded-xl p-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center gap-3 mb-2">
            <div className={`p-1.5 ${color} border-2 border-black rounded-md`}>
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm truncate">{title}</h4>
            </div>
            <span className="text-xs font-black">{progress}%</span>
        </div>
        <div className="w-full h-2 bg-gray-100 rounded-full border border-black overflow-hidden">
            <div 
                className={`h-full ${color}`} 
                style={{ width: `${progress}%` }}
            />
        </div>
    </div>
);

