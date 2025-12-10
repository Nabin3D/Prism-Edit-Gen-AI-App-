import React, { useState } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { EditorCanvas } from './components/EditorCanvas';
import { ControlPanel } from './components/ControlPanel';
import { GlassCard } from './components/ui/GlassCard';
import { editImageWithGemini } from './services/geminiService';
import { AppState, EditHistoryItem } from './types';
import { History, Sparkles, ChevronLeft } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentImage: null,
    originalUploadedImage: null,
    secondaryImage: null,
    isProcessing: false,
    error: null,
    history: [],
    currentHistoryIndex: -1,
    prompt: '',
  });

  const handleImageSelect = (base64: string) => {
    const initialItem: EditHistoryItem = {
      id: Date.now().toString(),
      originalUrl: base64, // For the first item, input/output are conceptually the same source
      resultUrl: base64,
      prompt: 'Original Upload',
      timestamp: Date.now()
    };

    setState(prev => ({
      ...prev,
      currentImage: base64,
      originalUploadedImage: base64,
      history: [initialItem],
      currentHistoryIndex: 0,
      isProcessing: false,
      error: null,
      prompt: ''
    }));
  };

  const handleEdit = async () => {
    if (!state.currentImage || !state.prompt.trim()) return;

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      // Edit based on the current image
      const resultImage = await editImageWithGemini(
        state.currentImage, 
        state.prompt,
        state.secondaryImage
      );
      
      setState(prev => {
        // Truncate history if we are in the middle of the stack (branching)
        const historyUpToNow = prev.history.slice(0, prev.currentHistoryIndex + 1);
        
        const newItem: EditHistoryItem = {
          id: Date.now().toString(),
          originalUrl: prev.currentImage!,
          resultUrl: resultImage,
          prompt: prev.prompt,
          timestamp: Date.now()
        };

        const newHistory = [...historyUpToNow, newItem];

        return {
          ...prev,
          currentImage: resultImage,
          isProcessing: false,
          prompt: '',
          history: newHistory,
          currentHistoryIndex: newHistory.length - 1
        };
      });
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: err.message || "Something went wrong"
      }));
    }
  };

  const handleUndo = () => {
    if (state.currentHistoryIndex > 0) {
      const newIndex = state.currentHistoryIndex - 1;
      setState(prev => ({
        ...prev,
        currentHistoryIndex: newIndex,
        currentImage: prev.history[newIndex].resultUrl,
        error: null
      }));
    }
  };

  const handleRedo = () => {
    if (state.currentHistoryIndex < state.history.length - 1) {
      const newIndex = state.currentHistoryIndex + 1;
      setState(prev => ({
        ...prev,
        currentHistoryIndex: newIndex,
        currentImage: prev.history[newIndex].resultUrl,
        error: null
      }));
    }
  };

  const handleReset = () => {
    if (!state.originalUploadedImage || state.history.length === 0) return;
    
    // Jump back to the start of history
    setState(prev => ({
      ...prev,
      currentHistoryIndex: 0,
      currentImage: prev.history[0].resultUrl,
      error: null,
      prompt: '',
      secondaryImage: null // Also clear secondary image on full reset? Maybe optional.
    }));
  };

  const restoreHistoryItem = (item: EditHistoryItem) => {
    const index = state.history.findIndex(h => h.id === item.id);
    if (index !== -1) {
      setState(prev => ({
        ...prev,
        currentHistoryIndex: index,
        currentImage: item.resultUrl,
        error: null
      }));
    }
  };

  return (
    <div className="min-h-screen font-sans text-gray-100 pb-20">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-glass-100 backdrop-blur-lg border-b border-glass-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              Prism Edit AI
            </h1>
          </div>
          <div className="flex items-center space-x-4">
             {/* Optional Header Actions */}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-24 px-4 max-w-7xl mx-auto">
        {!state.currentImage ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center animate-fade-in-up">
            <div className="text-center mb-8">
              <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-purple-200">
                Reimagine Your Images
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                Upload a photo and use simple text prompts to edit, transform, or enhance it with the power of Gemini AI.
              </p>
            </div>
            <ImageUploader onImageSelect={handleImageSelect} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            
            {/* Left Sidebar (History) */}
            <div className="lg:col-span-3 hidden lg:block space-y-4">
               <GlassCard className="h-[calc(100vh-8rem)] sticky top-28 p-4 flex flex-col">
                  <div className="flex items-center space-x-2 mb-4 text-gray-300">
                    <History className="w-4 h-4" />
                    <span className="font-medium text-sm">Edit History</span>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide">
                    {state.history.slice().reverse().map((item, reverseIndex) => {
                      // Calculate actual index in original array
                      const actualIndex = state.history.length - 1 - reverseIndex;
                      const isActive = actualIndex === state.currentHistoryIndex;
                      
                      return (
                        <div 
                          key={item.id}
                          onClick={() => restoreHistoryItem(item)}
                          className={`
                            p-2 rounded-xl cursor-pointer transition-all duration-200 border border-transparent
                            ${isActive ? 'bg-glass-200 border-indigo-500/30 shadow-lg' : 'hover:bg-glass-100 opacity-70 hover:opacity-100'}
                          `}
                        >
                          <img 
                            src={item.resultUrl} 
                            alt="Thumbnail" 
                            className="w-full h-24 object-cover rounded-lg mb-2 bg-black/20"
                          />
                          <p className="text-xs text-gray-400 truncate font-mono">
                            {item.prompt}
                          </p>
                        </div>
                      );
                    })}
                  </div>
               </GlassCard>
            </div>

            {/* Main Canvas Area */}
            <div className="lg:col-span-6 flex flex-col space-y-6">
               {/* Mobile Back Button */}
               <button 
                 onClick={() => setState(prev => ({...prev, currentImage: null, originalUploadedImage: null}))}
                 className="lg:hidden flex items-center text-sm text-gray-400 hover:text-white mb-2"
               >
                 <ChevronLeft className="w-4 h-4 mr-1" />
                 Upload New
               </button>

               <EditorCanvas 
                 currentImage={state.currentImage}
                 originalImage={state.originalUploadedImage!}
               />
               
               {state.error && (
                 <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-sm animate-shake">
                   Error: {state.error}
                 </div>
               )}
            </div>

            {/* Right Sidebar (Controls) */}
            <div className="lg:col-span-3 space-y-6">
              <div className="sticky top-28 space-y-6">
                <ControlPanel 
                  prompt={state.prompt}
                  setPrompt={(val) => setState(prev => ({ ...prev, prompt: val }))}
                  onEdit={handleEdit}
                  onReset={handleReset}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  canUndo={state.currentHistoryIndex > 0}
                  canRedo={state.currentHistoryIndex < state.history.length - 1}
                  isProcessing={state.isProcessing}
                  secondaryImage={state.secondaryImage}
                  onSetSecondaryImage={(val) => setState(prev => ({ ...prev, secondaryImage: val }))}
                />
                
                <GlassCard className="p-6">
                   <h3 className="text-sm font-semibold text-gray-300 mb-3">Tips for best results</h3>
                   <ul className="text-xs text-gray-400 space-y-2 list-disc pl-4">
                     <li>For compositions, upload a reference image.</li>
                     <li>Use "Quick Filters" for instant styling.</li>
                     <li>Be specific (e.g., "Place the person from the reference image into the frame").</li>
                   </ul>
                </GlassCard>
                
                <button 
                  onClick={() => setState(prev => ({...prev, currentImage: null, originalUploadedImage: null}))}
                  className="w-full py-3 text-sm text-gray-500 hover:text-gray-300 transition-colors"
                >
                  Upload a different image
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;