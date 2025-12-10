import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';

interface ImageUploaderProps {
  onImageSelect: (base64: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          onImageSelect(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-10 p-4">
      <GlassCard className={`
        relative p-12 text-center cursor-pointer border-dashed border-2 
        transition-all duration-300
        ${isDragging ? 'border-indigo-400 bg-glass-200 scale-105' : 'border-glass-border hover:border-glass-300'}
      `}>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        
        <div 
          className="flex flex-col items-center justify-center space-y-4"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <div className="w-20 h-20 rounded-full bg-glass-100 flex items-center justify-center mb-4 ring-4 ring-glass-200">
            <Upload className="w-10 h-10 text-indigo-300" />
          </div>
          
          <h3 className="text-2xl font-bold text-white tracking-tight">
            Upload an Image
          </h3>
          <p className="text-gray-400 max-w-sm mx-auto">
            Drag and drop your image here, or click to browse.
            <br />
            <span className="text-sm opacity-60">Supports JPG, PNG, WEBP</span>
          </p>
        </div>
      </GlassCard>

      <div className="mt-8 flex justify-center space-x-8 text-gray-500 text-sm">
        <div className="flex items-center space-x-2">
          <ImageIcon className="w-4 h-4" />
          <span>High Resolution Support</span>
        </div>
        <div className="flex items-center space-x-2">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
          <span>AI Powered Editing</span>
        </div>
      </div>
    </div>
  );
};