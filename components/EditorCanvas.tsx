import React, { useState } from 'react';
import { Maximize2, Download, Eye, EyeOff } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';

interface EditorCanvasProps {
  currentImage: string;
  originalImage: string;
}

export const EditorCanvas: React.FC<EditorCanvasProps> = ({ currentImage, originalImage }) => {
  const [showOriginal, setShowOriginal] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const activeImage = showOriginal ? originalImage : currentImage;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = currentImage;
    link.download = `prism-edit-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={`relative transition-all duration-500 ${isZoomed ? 'fixed inset-0 z-50 p-4 bg-black/90 backdrop-blur-md flex items-center justify-center' : 'w-full h-full'}`}>
      <GlassCard className={`relative overflow-hidden w-full h-full flex items-center justify-center group ${isZoomed ? 'h-auto max-h-full max-w-7xl mx-auto' : 'min-h-[500px]'}`}>
        
        {/* Image Display */}
        <img 
          src={activeImage} 
          alt="Canvas" 
          className={`
            object-contain max-w-full max-h-full transition-opacity duration-300
            ${isZoomed ? 'max-h-[90vh]' : 'max-h-[600px]'}
          `}
        />

        {/* Floating Controls */}
        <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button 
            onClick={() => setShowOriginal(!showOriginal)}
            className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-lg backdrop-blur-sm transition-colors"
            title="Hold to compare"
          >
            {showOriginal ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
          
          <button 
            onClick={() => setIsZoomed(!isZoomed)}
            className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-lg backdrop-blur-sm transition-colors"
          >
            <Maximize2 size={20} />
          </button>
          
          <button 
            onClick={handleDownload}
            className="p-2 bg-indigo-600/80 hover:bg-indigo-600 text-white rounded-lg backdrop-blur-sm transition-colors"
          >
            <Download size={20} />
          </button>
        </div>

        {/* Comparison Badge */}
        {showOriginal && (
          <div className="absolute top-4 left-4 px-3 py-1 bg-yellow-500/80 backdrop-blur-md rounded-full text-xs font-bold text-black uppercase tracking-wider">
            Original
          </div>
        )}
      </GlassCard>
    </div>
  );
};