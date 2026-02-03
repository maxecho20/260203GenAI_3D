import React from 'react';
import { Sun, Moon, Box } from 'lucide-react';
import { useStore } from '../store';
import { ThemeMode } from '../types';
import clsx from 'clsx';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { theme, toggleTheme } = useStore();

  return (
    <div className={clsx(
      "flex flex-col h-screen w-full overflow-hidden transition-colors duration-300",
      theme === ThemeMode.DARK ? "bg-slate-950 text-white" : "bg-gray-100 text-gray-900"
    )}>
      {/* Navigation Bar */}
      <nav className={clsx(
        "h-16 px-6 flex items-center justify-between border-b shrink-0 z-20 relative",
        theme === ThemeMode.DARK ? "bg-slate-900/80 border-gray-800 backdrop-blur-md" : "bg-white/80 border-gray-200 backdrop-blur-md"
      )}>
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2 rounded-lg text-white">
            <Box size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight">3D-GenAI-Cam</span>
        </div>
        
        <button
          onClick={toggleTheme}
          className={clsx(
            "p-2 rounded-full transition-colors",
            theme === ThemeMode.DARK ? "bg-gray-800 hover:bg-gray-700 text-yellow-400" : "bg-gray-200 hover:bg-gray-300 text-slate-700"
          )}
          aria-label="Toggle Theme"
        >
          {theme === ThemeMode.DARK ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {children}
      </div>
    </div>
  );
};

export default Layout;