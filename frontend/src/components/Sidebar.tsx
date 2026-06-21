import React from 'react';
import { MessageSquare, Box } from 'lucide-react';
import clsx from 'clsx';

interface SidebarProps {
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  return (
    <div
      className={clsx(
        "fixed left-0 top-0 h-full w-64 bg-sidebar border-r border-border transition-transform duration-300 z-10 flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="p-4 mt-16">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Workspaces</h3>
        <div className="space-y-1 mb-6">
          <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-200">
            <Box size={16} />
            <span>NexusLink / Vault AI</span>
          </button>
        </div>

        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Recent</h3>
        <div className="space-y-1">
          <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-200">
            <MessageSquare size={16} />
            <span className="truncate">Auth integration</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-200">
            <MessageSquare size={16} />
            <span className="truncate">Fix responsive layout</span>
          </button>
        </div>
      </div>
    </div>
  );
};
