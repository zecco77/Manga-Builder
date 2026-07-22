import React, { useEffect, useRef } from 'react';
import { ChevronRight, Search, Command } from 'lucide-react';

interface MainMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ isOpen, onClose, onLogout }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const menuItems = [
    { label: 'File', hasSubmenu: true },
    { label: 'Edit', hasSubmenu: true },
    { label: 'View', hasSubmenu: true },
    { label: 'Insert', hasSubmenu: true },
    { label: 'Page', hasSubmenu: true },
    { label: 'Layer', hasSubmenu: true },
  ];

  const secondaryItems = [
    { label: 'Preferences', hasSubmenu: true },
    { label: 'Help', hasSubmenu: false },
  ];

  return (
    <div 
      ref={menuRef}
      className="absolute top-14 left-0 w-60 bg-[#2c2c2e] rounded-lg shadow-2xl border border-white/10 text-white/90 text-[13px] font-medium z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
    >
      {/* Main Items */}
      <div className="py-1.5 border-b border-white/10">
        {menuItems.map((item) => (
          <button key={item.label} className="w-full px-4 py-1.5 flex items-center justify-between hover:bg-[#686de0] hover:text-white group transition-colors">
            <span>{item.label}</span>
            {item.hasSubmenu && <ChevronRight size={12} className="text-white/50 group-hover:text-white" />}
          </button>
        ))}
      </div>

      {/* Secondary Items */}
      <div className="py-1.5 border-b border-white/10">
        {secondaryItems.map((item) => (
          <button key={item.label} className="w-full px-4 py-1.5 flex items-center justify-between hover:bg-[#686de0] hover:text-white group transition-colors">
            <span>{item.label}</span>
            {item.hasSubmenu && <ChevronRight size={12} className="text-white/50 group-hover:text-white" />}
          </button>
        ))}
      </div>

      {/* Logout */}
      <div className="py-1.5">
        <button 
          onClick={onLogout}
          className="w-full px-4 py-1.5 text-left text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
        >
          Log out
        </button>
      </div>

    </div>
  );
};
