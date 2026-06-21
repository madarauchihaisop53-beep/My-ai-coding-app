import React from 'react';
import { Menu, Settings, ArrowLeft } from 'lucide-react';
import clsx from 'clsx';

interface HeaderProps {
  isChatActive: boolean;
  onMenuClick: () => void;
  activeView: 'chat' | 'code';
}

export const Header: React.FC<HeaderProps> = ({ isChatActive, onMenuClick, activeView }) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-background border-b border-border z-20 px-4 flex items-center justify-between">
      <div className="flex items-center">
        <button
          onClick={onMenuClick}
          className="p-2 bg-white text-black border border-black rounded-md hover:bg-gray-50 transition-colors"
        >
          {isChatActive ? <ArrowLeft size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className="flex flex-col items-center">
        <div className="flex items-center space-x-2 bg-chatbg px-4 py-1.5 rounded-full border border-gray-200">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-sm font-medium text-gray-800">Omega AI</span>
        </div>

        {isChatActive && (
          <div className="flex space-x-1.5 mt-2">
            <div className={clsx("w-1.5 h-1.5 rounded-full transition-colors", activeView === 'chat' ? 'bg-primary' : 'bg-gray-300')} />
            <div className={clsx("w-1.5 h-1.5 rounded-full transition-colors", activeView === 'code' ? 'bg-primary' : 'bg-gray-300')} />
          </div>
        )}
      </div>

      <div className="flex items-center">
        <button className="p-2 bg-white text-black border border-black rounded-md hover:bg-gray-50 transition-colors">
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
};
