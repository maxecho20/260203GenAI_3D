import React, { useEffect } from 'react';
import { useStore } from './store';
import { ThemeMode } from './types';
import Layout from './components/Layout';
import Sidebar from './components/Sidebar';
import SceneCanvas from './components/SceneCanvas';
import ControlPanel from './components/ControlPanel';

const App: React.FC = () => {
  const { theme } = useStore();

  // Handle global class for Tailwind dark mode
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === ThemeMode.DARK) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <Layout>
      {/* Left Sidebar (30% on desktop, Top half on mobile) */}
      <aside className="w-full md:w-[350px] shrink-0 h-1/2 md:h-full z-10 relative">
        <Sidebar />
      </aside>

      {/* Right 3D Workspace (70% on desktop, Bottom half on mobile) */}
      <main className="flex-1 relative h-1/2 md:h-full">
        {/* 3D Scene */}
        <SceneCanvas />
        
        {/* Floating Controls */}
        <ControlPanel />
      </main>
    </Layout>
  );
};

export default App;