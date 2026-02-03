import React, { useState } from 'react';
import { useStore } from '../store';
import { ThemeMode, CameraState, LightData } from '../types';
import clsx from 'clsx';
import { Camera, Lightbulb, Plus, Trash2, Power } from 'lucide-react';

const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
  theme: ThemeMode;
  disabled?: boolean;
}> = ({ label, value, min, max, step = 1, unit = "", onChange, theme, disabled }) => (
  <div className={clsx("mb-4 transition-opacity", disabled && "opacity-50 pointer-events-none")}>
    <div className="flex justify-between mb-1">
      <label className={clsx("text-xs font-medium uppercase tracking-wider", theme === ThemeMode.DARK ? "text-gray-300" : "text-gray-600")}>
        {label}
      </label>
      <span className={clsx("text-xs font-mono", theme === ThemeMode.DARK ? "text-primary" : "text-blue-600")}>
        {value}{unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      disabled={disabled}
      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-indigo-500"
    />
  </div>
);

const ControlPanel: React.FC = () => {
  const { 
    theme,
    // Camera
    horizontalAngle, verticalAngle, distance, zoom, setCameraParam,
    // Lights
    lights, selectedLightId, selectLight, addLight, removeLight, updateLight
  } = useStore();

  const [activeTab, setActiveTab] = useState<'camera' | 'lighting'>('camera');

  const activeLight = lights.find(l => l.id === selectedLightId);

  return (
    <div className={clsx(
      "absolute right-4 top-4 rounded-2xl w-80 max-w-[calc(100%-2rem)] shadow-2xl backdrop-blur-md border transition-colors duration-300 z-10 flex flex-col overflow-hidden max-h-[90vh]",
      theme === ThemeMode.DARK 
        ? "bg-glass-dark border-gray-700/50 text-white" 
        : "bg-glass-light border-white/50 text-gray-900"
    )}>
      {/* Tabs */}
      <div className="flex border-b border-gray-500/10">
        <button
          onClick={() => setActiveTab('camera')}
          className={clsx(
            "flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors",
            activeTab === 'camera' 
              ? (theme === ThemeMode.DARK ? "bg-white/10 text-white" : "bg-black/5 text-black")
              : "opacity-60 hover:opacity-100"
          )}
        >
          <Camera size={14} /> Camera
        </button>
        <button
          onClick={() => setActiveTab('lighting')}
          className={clsx(
            "flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors",
            activeTab === 'lighting' 
              ? (theme === ThemeMode.DARK ? "bg-white/10 text-white" : "bg-black/5 text-black")
              : "opacity-60 hover:opacity-100"
          )}
        >
          <Lightbulb size={14} /> Lighting
        </button>
      </div>

      <div className="p-5 overflow-y-auto custom-scrollbar">
        
        {/* === CAMERA CONTROLS === */}
        {activeTab === 'camera' && (
          <div className="animate-fade-in">
             <Slider
              label="Horizontal (Orbit)"
              value={horizontalAngle}
              min={-180}
              max={180}
              unit="°"
              theme={theme}
              onChange={(v) => setCameraParam('horizontalAngle', v)}
            />
            <Slider
              label="Vertical (Tilt)"
              value={verticalAngle}
              min={-90}
              max={90}
              unit="°"
              theme={theme}
              onChange={(v) => setCameraParam('verticalAngle', v)}
            />
            <Slider
              label="Distance"
              value={distance}
              min={2}
              max={10}
              step={0.1}
              unit="m"
              theme={theme}
              onChange={(v) => setCameraParam('distance', v)}
            />
            <Slider
              label="Zoom"
              value={zoom}
              min={0.5}
              max={3.0}
              step={0.1}
              unit="x"
              theme={theme}
              onChange={(v) => setCameraParam('zoom', v)}
            />
          </div>
        )}

        {/* === LIGHTING CONTROLS === */}
        {activeTab === 'lighting' && (
          <div className="animate-fade-in">
            {/* Light List */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold opacity-70">SCENE LIGHTS ({lights.length})</span>
                <button 
                  onClick={addLight}
                  className="p-1 rounded bg-indigo-500 hover:bg-indigo-600 text-white transition-colors"
                  title="Add Light"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="space-y-1">
                {lights.map(light => (
                  <div 
                    key={light.id}
                    onClick={() => selectLight(light.id)}
                    className={clsx(
                      "flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-xs transition-colors border",
                      selectedLightId === light.id
                        ? "border-orange-500 bg-orange-500/10 text-orange-500 font-medium"
                        : "border-transparent hover:bg-gray-500/10 opacity-70 hover:opacity-100",
                      !light.enabled && "opacity-50"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <div className={clsx("w-2 h-2 rounded-full", !light.enabled && "grayscale")} style={{ backgroundColor: light.color }} />
                      {light.name}
                      {!light.enabled && <span className="text-[9px] px-1 bg-gray-500/30 rounded uppercase">Off</span>}
                    </div>
                    {lights.length > 1 && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeLight(light.id); }}
                        className="hover:text-red-500 p-1"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Light Params */}
            {activeLight ? (
              <div className="pt-4 border-t border-gray-500/20">
                 <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-orange-500 uppercase">Selected Light Settings</span>
                    
                    {/* Toggle Switch */}
                    <button
                      onClick={() => updateLight(activeLight.id, { enabled: !activeLight.enabled })}
                      className={clsx(
                        "flex items-center gap-1.5 text-xs px-2 py-1 rounded-md transition-colors font-medium",
                        activeLight.enabled 
                          ? "bg-green-500/10 text-green-500 border border-green-500/20"
                          : "bg-gray-500/10 text-gray-500 border border-gray-500/20"
                      )}
                    >
                      <Power size={12} />
                      {activeLight.enabled ? "ON" : "OFF"}
                    </button>
                 </div>

                 <div className={clsx("transition-opacity duration-300", !activeLight.enabled && "opacity-40 pointer-events-none")}>
                   <div className="flex items-center justify-between mb-4">
                     <span className="text-xs font-medium opacity-80">Color</span>
                     <input 
                        type="color" 
                        value={activeLight.color}
                        onChange={(e) => updateLight(activeLight.id, { color: e.target.value })}
                        className="w-full max-w-[50px] h-6 rounded cursor-pointer bg-transparent border-0 p-0"
                      />
                   </div>

                   <Slider
                    label="Horizontal Angle"
                    value={activeLight.horizontalAngle}
                    min={-180}
                    max={180}
                    unit="°"
                    theme={theme}
                    onChange={(v) => updateLight(activeLight.id, { horizontalAngle: v })}
                    disabled={!activeLight.enabled}
                  />
                   <Slider
                    label="Vertical Angle"
                    value={activeLight.verticalAngle}
                    min={0}
                    max={90}
                    unit="°"
                    theme={theme}
                    onChange={(v) => updateLight(activeLight.id, { verticalAngle: v })}
                    disabled={!activeLight.enabled}
                  />
                  <Slider
                    label="Intensity"
                    value={activeLight.intensity}
                    min={0}
                    max={5}
                    step={0.1}
                    theme={theme}
                    onChange={(v) => updateLight(activeLight.id, { intensity: v })}
                    disabled={!activeLight.enabled}
                  />
                   <Slider
                    label="Distance"
                    value={activeLight.distance}
                    min={2}
                    max={20}
                    step={0.5}
                    unit="m"
                    theme={theme}
                    onChange={(v) => updateLight(activeLight.id, { distance: v })}
                    disabled={!activeLight.enabled}
                  />
                </div>
              </div>
            ) : (
              <div className="text-center py-4 text-xs opacity-50">
                Select a light to edit properties
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="px-5 pb-3 text-[10px] opacity-40 text-center">
        {activeTab === 'camera' 
          ? "Drag space to rotate scene" 
          : "Orange ring controls selected light angle"}
      </div>
    </div>
  );
};

export default ControlPanel;