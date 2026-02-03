import React from 'react';
import { useStore } from '../store';
import { ThemeMode, CameraState } from '../types';
import clsx from 'clsx';

const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
  theme: ThemeMode;
}> = ({ label, value, min, max, step = 1, unit = "", onChange, theme }) => (
  <div className="mb-4">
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
      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-indigo-500"
    />
  </div>
);

const ControlPanel: React.FC = () => {
  const { 
    horizontalAngle, verticalAngle, distance, zoom, 
    setCameraParam, theme 
  } = useStore();

  const handleParamChange = (key: keyof CameraState, value: number) => {
    setCameraParam(key, value);
  };

  return (
    <div className={clsx(
      "absolute right-4 top-4 p-5 rounded-2xl w-80 max-w-[calc(100%-2rem)] shadow-2xl backdrop-blur-md border transition-colors duration-300 z-10",
      theme === ThemeMode.DARK 
        ? "bg-glass-dark border-gray-700/50 text-white" 
        : "bg-glass-light border-white/50 text-gray-900"
    )}>
      <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
        Camera Parameters
      </h3>

      <Slider
        label="Horizontal (Orbit)"
        value={horizontalAngle}
        min={-180}
        max={180}
        unit="°"
        theme={theme}
        onChange={(v) => handleParamChange('horizontalAngle', v)}
      />

      <Slider
        label="Vertical (Tilt)"
        value={verticalAngle}
        min={-90}
        max={90}
        unit="°"
        theme={theme}
        onChange={(v) => handleParamChange('verticalAngle', v)}
      />

      <Slider
        label="Distance"
        value={distance}
        min={2}
        max={10}
        step={0.1}
        unit="m"
        theme={theme}
        onChange={(v) => handleParamChange('distance', v)}
      />

      <Slider
        label="Zoom"
        value={zoom}
        min={0.5}
        max={3.0}
        step={0.1}
        unit="x"
        theme={theme}
        onChange={(v) => handleParamChange('zoom', v)}
      />
      
      <div className="mt-2 text-[10px] opacity-60 text-center">
        Adjust sliders to move the yellow camera rig
      </div>
    </div>
  );
};

export default ControlPanel;