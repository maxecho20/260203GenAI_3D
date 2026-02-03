import React, { useRef } from 'react';
import { Upload, Image as ImageIcon, Sparkles, Loader2, Camera } from 'lucide-react';
import { useStore } from '../store';
import { ThemeMode } from '../types';
import { generateImageFromPrompt } from '../services/geminiService';
import clsx from 'clsx';

const Sidebar: React.FC = () => {
  const { 
    theme, 
    generatedPrompt, 
    uploadedImage, 
    setUploadedImage,
    isGenerating,
    setGenerating,
    generatedImage,
    setGeneratedImage
  } = useStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!uploadedImage) {
      alert("Please upload a reference image first.");
      return;
    }
    setGenerating(true);
    setGeneratedImage(null);
    try {
      const result = await generateImageFromPrompt(generatedPrompt, uploadedImage);
      setGeneratedImage(result);
    } catch (error) {
      console.error("Failed to generate", error);
      alert("Generation failed. Check console and API Key.");
    } finally {
      setGenerating(false);
    }
  };

  // Applied backdrop-blur and slight transparency for glass effect
  const panelClass = clsx(
    "h-full flex flex-col p-6 overflow-y-auto transition-colors duration-300 border-r backdrop-blur-md",
    theme === ThemeMode.DARK 
      ? "bg-slate-900/85 border-gray-800 text-white" 
      : "bg-white/85 border-gray-200 text-gray-900"
  );

  const cardClass = clsx(
    "rounded-xl p-4 mb-6 border",
    theme === ThemeMode.DARK ? "bg-slate-800/80 border-gray-700" : "bg-gray-50/80 border-gray-200"
  );

  return (
    <div className={panelClass}>
      {/* 1. Prompt Display */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 mb-2 text-primary font-semibold">
          <Camera size={18} />
          <span>Active Prompt</span>
        </div>
        <p className={clsx("text-sm font-mono leading-relaxed", theme === ThemeMode.DARK ? "text-gray-300" : "text-gray-600")}>
          {generatedPrompt}
        </p>
      </div>

      {/* 2. Image Upload */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2 opacity-80">Reference Image</label>
        <div 
          className={clsx(
            "relative border-2 border-dashed rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer transition-all hover:border-primary",
            theme === ThemeMode.DARK ? "border-gray-700 bg-slate-800/50" : "border-gray-300 bg-gray-50/50"
          )}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploadedImage ? (
            <img src={uploadedImage} alt="Reference" className="h-full w-full object-contain rounded-lg p-1" />
          ) : (
            <div className="text-center p-4">
              <Upload className="mx-auto mb-2 opacity-50" />
              <p className="text-xs opacity-60">Click to upload (JPG/PNG)</p>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*" 
          />
        </div>
      </div>

      {/* 3. Action Button */}
      <button
        onClick={handleGenerate}
        disabled={isGenerating || !uploadedImage}
        className={clsx(
          "w-full py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg",
          isGenerating || !uploadedImage
            ? "bg-gray-500 cursor-not-allowed opacity-50"
            : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-500/30"
        )}
      >
        {isGenerating ? (
          <>
            <Loader2 className="animate-spin" size={20} />
            Generating...
          </>
        ) : (
          <>
            <Sparkles size={20} />
            Generate with Gemini
          </>
        )}
      </button>

      {/* 4. Result Area */}
      {generatedImage && (
        <div className="mt-8 animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <ImageIcon size={18} className="text-green-500" />
            <span className="font-bold">Generated Result</span>
          </div>
          <div className={clsx("rounded-xl overflow-hidden shadow-2xl border", theme === ThemeMode.DARK ? "border-gray-700" : "border-gray-200")}>
            <img src={generatedImage} alt="Generated" className="w-full h-auto" />
          </div>
          <a 
            href={generatedImage} 
            download="genai-cam-result.png"
            className="block text-center text-xs mt-2 underline opacity-60 hover:opacity-100"
          >
            Download Image
          </a>
        </div>
      )}
      
      {!uploadedImage && (
         <div className="mt-auto text-xs opacity-40 text-center">
            Upload an image to start.<br/>
            Gemini 2.5 Flash will edit it based on your 3D angle.
         </div>
      )}
    </div>
  );
};

export default Sidebar;