import React, { useRef } from 'react';
import { Wand2, RefreshCw, Undo2, Redo2, ImagePlus, X, Palette } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { Button } from './ui/Button';

interface ControlPanelProps {
  prompt: string;
  setPrompt: (val: string) => void;
  onEdit: () => void;
  onReset: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isProcessing: boolean;
  secondaryImage: string | null;
  onSetSecondaryImage: (base64: string | null) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  prompt, 
  setPrompt, 
  onEdit, 
  onReset,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  isProcessing,
  secondaryImage,
  onSetSecondaryImage
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onEdit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          onSetSecondaryImage(ev.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const applyFilter = (filterName: string) => {
    const filterPrompts: Record<string, string> = {
      'Sepia': 'Apply a warm sepia tone filter to the image.',
      'B&W': 'Convert the image to high contrast black and white.',
      'Vintage': 'Apply a vintage 90s aesthetic filter with slight grain.',
      'Cyberpunk': 'Apply a cyberpunk neon color palette filter.',
      'Oil Paint': 'Transform the image into an oil painting style.'
    };
    
    const text = filterPrompts[filterName] || '';
    setPrompt(prompt ? `${prompt}. ${text}` : text);
  };

  return (
    <GlassCard className="p-4 flex flex-col space-y-4">
      
      {/* History Controls */}
      <div className="flex space-x-2">
        <Button 
          variant="secondary" 
          onClick={onUndo} 
          disabled={!canUndo || isProcessing}
          className="px-3"
          title="Undo"
          icon={<Undo2 className="w-4 h-4" />}
        />
        <Button 
          variant="secondary" 
          onClick={onRedo} 
          disabled={!canRedo || isProcessing}
          className="px-3"
          title="Redo"
          icon={<Redo2 className="w-4 h-4" />}
        />
        <div className="flex-1" />
        <Button 
          variant="secondary" 
          onClick={onReset}
          disabled={isProcessing}
          className="px-3"
          title="Reset to Original"
          icon={<RefreshCw className="w-4 h-4" />}
        />
      </div>

      {/* Secondary Image Uploader */}
      <div>
        {!secondaryImage ? (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center space-x-2 py-3 border border-dashed border-glass-border rounded-xl bg-glass-100 hover:bg-glass-200 text-gray-400 hover:text-white transition-all duration-300 group"
          >
            <ImagePlus className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium">Add Reference / Source Image</span>
          </button>
        ) : (
          <div className="relative group overflow-hidden rounded-xl border border-glass-border">
            <img 
              src={secondaryImage} 
              alt="Reference" 
              className="w-full h-24 object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-xs text-white font-medium bg-black/50 px-2 py-1 rounded">Reference Image</span>
            </div>
            <button 
              onClick={() => onSetSecondaryImage(null)}
              className="absolute top-2 right-2 p-1.5 bg-red-500/80 text-white rounded-full hover:bg-red-500 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
        />
      </div>

      {/* Quick Filters */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-xs text-gray-400 uppercase tracking-wider font-semibold">
          <Palette className="w-3 h-3" />
          <span>Quick Filters</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {['Sepia', 'B&W', 'Vintage', 'Cyberpunk', 'Oil Paint'].map((filter) => (
            <button
              key={filter}
              onClick={() => applyFilter(filter)}
              disabled={isProcessing}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-glass-100 border border-glass-border hover:bg-indigo-500/20 hover:border-indigo-500/50 hover:text-white text-gray-300 transition-all duration-300 active:scale-95"
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Prompt Area */}
      <div className="relative">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe your edit... (e.g., 'Put the person from the reference image into the frame')"
          className="w-full h-32 bg-glass-100 border border-glass-border rounded-xl p-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none transition-all"
          disabled={isProcessing}
        />
        <div className="absolute bottom-3 right-3 text-xs text-gray-500">
          Press Enter to Generate
        </div>
      </div>

      <Button 
        variant="primary" 
        onClick={onEdit} 
        isLoading={isProcessing}
        disabled={!prompt.trim()}
        className="w-full"
        icon={<Wand2 className="w-4 h-4" />}
      >
        Generate Edit
      </Button>
    </GlassCard>
  );
};