import React, { useState, useRef, Suspense } from 'react';
import { Upload, Image as ImageIcon, RefreshCw, Loader2, Maximize, CheckCircle2, Sparkles, Box, Download, Share2, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Pannellum } from 'pannellum-react';

// Import asset images
import bedroom2d from '../assets/bedroom-2d.png';
import bedroom3d from '../assets/bedroom-3d.png';
import office2d from '../assets/office-2d.png';
import office3d from '../assets/office-3d.png';
import bathroom2d from '../assets/bathroom-2d.png';
import bathroom3d from '../assets/bathroom-3d.png';

// Known prefixes and their corresponding asset images
const PRESET_RESULTS: Record<string, { image2d: string; image3d: string }> = {
  bedroom: { image2d: bedroom2d, image3d: bedroom3d },
  office: { image2d: office2d, image3d: office3d },
  bathroom: { image2d: bathroom2d, image3d: bathroom3d },
};

// Detect prefix from filename (e.g. "office-input.jpg" -> "office")
const detectPrefix = (filename: string): string | null => {
  const lower = filename.toLowerCase();
  const knownPrefixes = ['bedroom', 'office', 'bathroom'];
  return knownPrefixes.find((p) => lower.startsWith(p)) || null;
};

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export default function App() {
  const [appState, setAppState] = useState<'landing' | 'app'>('landing');
  const [roomImage, setRoomImage] = useState<string | null>(null);
  const [tileImage, setTileImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [result360Image, setResult360Image] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [viewMode, setViewMode] = useState<'2d' | '360'>('2d');
  const [error, setError] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [roomFileName, setRoomFileName] = useState<string>('');

  const roomInputRef = useRef<HTMLInputElement>(null);
  const tileInputRef = useRef<HTMLInputElement>(null);

  const handleRoomUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const base64 = await fileToBase64(file);
      setRoomImage(base64);
      setRoomFileName(file.name);
      setResultImage(null);
      setResult360Image(null);
    }
  };

  const handleTileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const base64 = await fileToBase64(e.target.files[0]);
      setTileImage(base64);
    }
  };

  const handleDownload = () => {
    if (!currentDisplayImage) return;
    
    const link = document.createElement('a');
    link.href = currentDisplayImage;
    link.download = `tilevision-design-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (!currentDisplayImage) return;

    try {
      const res = await fetch(currentDisplayImage);
      const blob = await res.blob();
      const file = new File([blob], `tilevision-design-${Date.now()}.jpg`, { type: 'image/jpeg' });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'My TileVision Design',
          text: 'Check out my new floor design created with TileVision!',
          files: [file],
        });
      } else {
        // Fallback if Web Share API is not supported
        alert('Sharing is not supported on this browser. Please use the Save button to download the image instead.');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const applyTiles = async () => {
    if (!roomImage || !tileImage) {
      setError("Please upload a room image and select a tile.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Simulate AI processing delay
      await new Promise((resolve) => setTimeout(resolve, 5000));

      const prefix = detectPrefix(roomFileName);
      const preset = prefix ? PRESET_RESULTS[prefix] : null;

      // Use matching asset images, or fall back to the room image
      setResultImage(preset?.image2d || roomImage);
      setResult360Image(preset?.image3d || roomImage);
    } catch (err: any) {
      console.error("Error generating image:", err);
      setError(err.message || "An error occurred while generating the visualization.");
    } finally {
      setIsProcessing(false);
    }
  };

  const currentDisplayImage = viewMode === '360' 
    ? (result360Image || roomImage) 
    : (showOriginal ? roomImage : (resultImage || roomImage));

  if (appState === 'landing') {
    return (
      <div className="min-h-screen bg-[#F9F9F7] text-neutral-900 flex flex-col font-sans selection:bg-neutral-200 relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-white rounded-full blur-[120px]" />
          <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-white rounded-full blur-[120px]" />
        </div>

        {/* Header */}
        <header className="px-8 py-6 flex items-center justify-between z-10 relative">
          <div className="flex items-center gap-2">
            <Box className="w-5 h-5 text-neutral-900" />
            <span className="text-lg font-medium tracking-tight">TileVision</span>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1 flex flex-col items-center justify-center relative px-6 text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-200 bg-white/50 backdrop-blur-sm text-[11px] font-medium tracking-widest uppercase text-neutral-500 mb-8">
              <Sparkles className="w-3 h-3 text-neutral-400" />
              <span>AI-Powered Floor Visualization</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.1]">
              Reimagine your space <br className="hidden md:block" />
              <span className="text-neutral-400 italic">with absolute precision.</span>
            </h1>
            <p className="text-lg text-neutral-500 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              Upload a photo of your room, apply any custom material, and instantly visualize the transformation in stunning 2D and immersive 360°.
            </p>
            
            <button
              onClick={() => setAppState('app')}
              className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-neutral-900 text-white rounded-full font-medium text-sm transition-all duration-300 hover:bg-neutral-800 hover:shadow-xl hover:-translate-y-0.5"
            >
              Start Designing
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform rotate-180" />
            </button>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F9F7] text-neutral-900 font-sans flex flex-col md:flex-row selection:bg-neutral-200">
      {/* Sidebar */}
      <div className="w-full md:w-[400px] bg-white border-r border-neutral-200 p-8 flex flex-col gap-10 overflow-y-auto z-10 shadow-sm">
        <div className="pt-4 flex flex-col gap-4">
          <button 
            onClick={() => setAppState('landing')}
            className="flex items-center gap-2 text-xs font-medium text-neutral-400 hover:text-neutral-900 transition-colors w-fit"
          >
            <ArrowLeft className="w-3 h-3" />
            Back to Home
          </button>
          <div>
            <h1 className="text-3xl font-serif tracking-tight text-neutral-900 mb-2">TileVision</h1>
            <p className="text-[10px] tracking-[0.2em] uppercase text-neutral-400 font-medium">Professional Floor Visualizer</p>
          </div>
        </div>

        {/* Step 1: Room */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-[10px] tracking-widest uppercase font-semibold text-neutral-400">
            <span className="flex items-center justify-center w-5 h-5 rounded-full border border-neutral-200 text-neutral-500">01</span>
            Space
          </div>
          
          <div 
            onClick={() => roomInputRef.current?.click()}
            className={`group relative rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
              roomImage ? 'bg-neutral-50 border border-neutral-200' : 'bg-white border border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <input 
              type="file" 
              ref={roomInputRef} 
              onChange={handleRoomUpload} 
              accept="image/*" 
              className="hidden" 
            />
            {roomImage ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center mb-1">
                  <CheckCircle2 className="w-5 h-5 text-neutral-900" />
                </div>
                <span className="text-sm font-medium text-neutral-900">Space Captured</span>
                <span className="text-[10px] text-neutral-400 uppercase tracking-wider">Click to replace</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-neutral-400 group-hover:text-neutral-900 transition-colors">
                <div className="w-10 h-10 rounded-full bg-neutral-50 border border-neutral-100 flex items-center justify-center mb-1 group-hover:scale-105 transition-transform duration-300">
                  <Upload className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-neutral-900">Upload Environment</span>
                <span className="text-[10px] uppercase tracking-wider opacity-60">Standard Photo or 360° Panorama</span>
              </div>
            )}
          </div>
        </div>

        {/* Step 2: Tile */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-[10px] tracking-widest uppercase font-semibold text-neutral-400">
            <span className="flex items-center justify-center w-5 h-5 rounded-full border border-neutral-200 text-neutral-500">02</span>
            Material
          </div>
          
          <div 
            onClick={() => tileInputRef.current?.click()}
            className={`group relative rounded-xl p-8 text-center cursor-pointer transition-all duration-300 overflow-hidden ${
              tileImage ? 'bg-neutral-50 border border-neutral-200' : 'bg-white border border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <input 
              type="file" 
              ref={tileInputRef} 
              onChange={handleTileUpload} 
              accept="image/*" 
              className="hidden" 
            />
            {tileImage ? (
              <div className="absolute inset-0 w-full h-full">
                <img src={tileImage} alt="Custom Tile" className="w-full h-full object-cover opacity-20 group-hover:opacity-10 transition-opacity duration-300" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center mb-1 border border-neutral-200">
                    <CheckCircle2 className="w-5 h-5 text-neutral-900" />
                  </div>
                  <span className="text-sm font-medium text-neutral-900">Material Selected</span>
                  <span className="text-[10px] text-neutral-500 uppercase tracking-wider">Click to replace</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-neutral-400 group-hover:text-neutral-900 transition-colors">
                <div className="w-10 h-10 rounded-full bg-neutral-50 border border-neutral-100 flex items-center justify-center mb-1 group-hover:scale-105 transition-transform duration-300">
                  <Upload className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-neutral-900">Upload Material</span>
                <span className="text-[10px] uppercase tracking-wider opacity-60">Upload your tile pattern</span>
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Apply */}
        <div className="mt-auto pt-8">
          <button
            onClick={applyTiles}
            disabled={!roomImage || !tileImage || isProcessing}
            className="w-full py-4 px-6 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:cursor-not-allowed text-white rounded-full font-medium text-sm transition-all duration-300 flex items-center justify-center gap-3 shadow-md disabled:shadow-none"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Synthesizing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Visualization
              </>
            )}
          </button>
          
          {error && (
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 text-xs text-red-600 text-center bg-red-50 py-2 px-4 rounded-full border border-red-100"
            >
              {error}
            </motion.p>
          )}
        </div>

      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative bg-[#F9F9F7] p-4 md:p-8">
        {/* Floating View Toggle */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 flex bg-white/80 backdrop-blur-xl p-1.5 rounded-full border border-neutral-200 shadow-sm">
          <button
            onClick={() => setViewMode('2d')}
            className={`px-6 py-2.5 text-xs font-medium rounded-full transition-all duration-300 flex items-center gap-2.5 ${
              viewMode === '2d' ? 'bg-neutral-900 text-white shadow-md' : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            2D Perspective
          </button>
          <button
            onClick={() => setViewMode('360')}
            className={`px-6 py-2.5 text-xs font-medium rounded-full transition-all duration-300 flex items-center gap-2.5 ${
              viewMode === '360' ? 'bg-neutral-900 text-white shadow-md' : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100'
            }`}
          >
            <Maximize className="w-4 h-4" />
            360° Immersive
          </button>
        </div>

        {/* Viewer */}
        <div className="flex-1 relative rounded-2xl overflow-hidden flex items-center justify-center bg-white border border-neutral-200 shadow-sm">
          {/* Subtle grid background for empty state */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay pointer-events-none"></div>
          
          <AnimatePresence mode="wait">
            {isProcessing ? (
              <motion.div 
                key="processing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center gap-6 text-neutral-400 z-10"
              >
                <div className="relative flex items-center justify-center">
                  <div className="w-24 h-24 border border-neutral-200 rounded-full absolute animate-ping opacity-50"></div>
                  <div className="w-16 h-16 border border-neutral-200 rounded-full absolute"></div>
                  <div className="w-16 h-16 border border-neutral-900 rounded-full border-t-transparent animate-spin absolute"></div>
                  <Sparkles className="w-5 h-5 text-neutral-900" />
                </div>
                <p className="text-[10px] tracking-widest uppercase font-medium text-neutral-500">Rendering Materials...</p>
              </motion.div>
            ) : currentDisplayImage ? (
              <motion.div
                key="viewer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
                className="w-full h-full relative z-10"
              >
                {viewMode === '2d' ? (
                  <img 
                    src={currentDisplayImage} 
                    alt="Room Preview" 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Pannellum
                    width="100%"
                    height="100%"
                    image={currentDisplayImage}
                    pitch={0}
                    yaw={0}
                    hfov={100}
                    autoLoad
                    autoRotate={-2}
                    compass={false}
                    showZoomCtrl={false}
                    showFullscreenCtrl={false}
                    mouseZoom={true}
                  />
                )}
                
                {/* Action Buttons */}
                <div className="absolute top-6 right-6 z-20 flex items-center gap-3">
                  <button
                    onClick={handleShare}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white/80 backdrop-blur-md border border-neutral-200 hover:bg-white text-neutral-900 rounded-full transition-all duration-300 shadow-sm group"
                    title="Share Design"
                  >
                    <Share2 className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                    <span className="text-xs font-medium tracking-wide">Share</span>
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white/80 backdrop-blur-md border border-neutral-200 hover:bg-white text-neutral-900 rounded-full transition-all duration-300 shadow-sm group"
                    title="Download Design"
                  >
                    <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                    <span className="text-xs font-medium tracking-wide">Save</span>
                  </button>
                </div>

                {/* Before/After Toggle if result exists */}
                {resultImage && viewMode === '2d' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20"
                  >
                    <button
                      onPointerDown={() => setShowOriginal(true)}
                      onPointerUp={() => setShowOriginal(false)}
                      onPointerLeave={() => setShowOriginal(false)}
                      onTouchStart={() => setShowOriginal(true)}
                      onTouchEnd={() => setShowOriginal(false)}
                      className="px-8 py-3 text-[10px] tracking-widest uppercase font-semibold text-neutral-900 bg-white/90 backdrop-blur-md border border-neutral-200 hover:bg-white rounded-full transition-all duration-300 select-none shadow-sm"
                    >
                      Hold to Compare
                    </button>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-6 text-neutral-400 max-w-sm text-center z-10"
              >
                <div className="w-20 h-20 rounded-full bg-neutral-50 flex items-center justify-center border border-neutral-100">
                  <Box className="w-6 h-6 text-neutral-300" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-xl font-serif text-neutral-900 mb-2">Awaiting Environment</h3>
                  <p className="text-sm text-neutral-500 leading-relaxed">Upload a photograph of your space to begin the material visualization process.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
