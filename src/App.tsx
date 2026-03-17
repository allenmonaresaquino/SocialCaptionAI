/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Send, 
  Copy, 
  Check, 
  RefreshCw, 
  Image as ImageIcon, 
  X, 
  Facebook, 
  Instagram, 
  Music2,
  Calendar,
  Type,
  Sparkles,
  Hash,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateCaptionFromText, generateCaptionFromImage, CaptionRequest } from './services/gemini';

interface CaptionResult {
  facebook: string;
  instagram: string;
  tiktok: string;
  hashtags: string[];
}

export default function App() {
  const [mainThought, setMainThought] = useState('');
  const [theme, setTheme] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [date, setDate] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CaptionResult | null>(null);
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const today = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    setDate(today);
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      let data;
      if (image) {
        data = await generateCaptionFromImage(image, imageMimeType);
      } else {
        const request: CaptionRequest = {
          mainThought,
          date,
          theme,
          additionalInfo
        };
        data = await generateCaptionFromText(request);
      }
      setResult(data);
    } catch (error: any) {
      console.error('Error generating caption:', error);
      
      let errorMessage = 'Failed to generate caption. Please try again.';
      
      // Check for API key errors
      if (error.message?.includes('API key not valid') || error.message?.includes('API_KEY_INVALID')) {
        errorMessage = 'Invalid API Key. Please ensure your GEMINI_API_KEY is correctly set in the AI Studio Secrets/Settings panel.';
      } else if (error.message?.includes('GEMINI_API_KEY is not configured')) {
        errorMessage = error.message;
      } else {
        try {
          // Try to parse JSON error from API if it's a string
          const parsed = JSON.parse(error.message);
          if (parsed.error?.message) errorMessage = parsed.error.message;
        } catch (e) {
          if (error.message) errorMessage = error.message;
        }
      }

      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const reset = () => {
    setMainThought('');
    setTheme('');
    setAdditionalInfo('');
    setImage(null);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0F172A] text-[#1A1A1A] dark:text-[#F1F5F9] font-sans selection:bg-indigo-100 dark:selection:bg-indigo-900/30 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-[#1E293B] border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <h1 className="font-bold text-xl tracking-tight leading-none">SocialCaption AI</h1>
              <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 mt-0.5">by Allen Aquino</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={reset}
              className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1"
            >
              <RefreshCw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Input Section */}
          <div className="space-y-6">
            <section className="bg-white dark:bg-[#1E293B] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-300">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Type className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                What's the story?
              </h2>
              
              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Main Thought / Event</label>
                  <textarea 
                    value={mainThought}
                    onChange={(e) => setMainThought(e.target.value)}
                    placeholder="e.g. My graduation day, a beautiful sunset at the beach..."
                    className="w-full p-3 bg-gray-50 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all min-h-[100px] resize-none text-sm dark:text-gray-200"
                    required={!image}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                      <input 
                        type="text" 
                        value={date}
                        readOnly
                        className="w-full pl-9 pr-3 py-2.5 bg-gray-100 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 dark:text-gray-400 cursor-not-allowed text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Theme</label>
                    <input 
                      type="text" 
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                      placeholder="e.g. Minimalist, Fun"
                      className="w-full px-3 py-2.5 bg-gray-50 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm dark:text-gray-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Additional Details</label>
                  <input 
                    type="text" 
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                    placeholder="e.g. Mention my best friend @Sarah"
                    className="w-full px-3 py-2.5 bg-gray-50 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm dark:text-gray-200"
                  />
                </div>

                <div className="pt-2">
                  <div className="flex items-center gap-2 mb-2">
                    <ImageIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-sm font-semibold">Or upload a photo</span>
                  </div>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-4 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 ${image ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                  >
                    {image ? (
                      <div className="relative w-full aspect-video rounded-lg overflow-hidden">
                        <img src={image} alt="Preview" className="w-full h-full object-cover" />
                        <button 
                          onClick={(e) => { e.stopPropagation(); setImage(null); }}
                          className="absolute top-2 right-2 bg-black/50 p-1 rounded-full text-white hover:bg-black/70"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">Click to upload or drag and drop</p>
                      </>
                    )}
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={loading || (!mainThought && !image)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none active:scale-[0.98]"
                >
                  {loading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Generate Captions
                    </>
                  )}
                </button>
              </form>
            </section>
          </div>

          {/* Result Section */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      Generated Ideas
                    </h2>
                    <button 
                      onClick={() => handleGenerate()}
                      className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                      title="Generate new idea"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Facebook */}
                  <ResultCard 
                    title="Facebook" 
                    icon={<Facebook className="w-5 h-5 text-[#1877F2]" />} 
                    content={result.facebook} 
                    onCopy={() => copyToClipboard(result.facebook, 'fb')}
                    isCopied={copiedType === 'fb'}
                  />

                  {/* Instagram */}
                  <ResultCard 
                    title="Instagram" 
                    icon={<Instagram className="w-5 h-5 text-[#E4405F]" />} 
                    content={result.instagram} 
                    onCopy={() => copyToClipboard(result.instagram, 'ig')}
                    isCopied={copiedType === 'ig'}
                  />

                  {/* TikTok */}
                  <ResultCard 
                    title="TikTok" 
                    icon={<Music2 className="w-5 h-5 text-[#000000] dark:text-white" />} 
                    content={result.tiktok} 
                    onCopy={() => copyToClipboard(result.tiktok, 'tt')}
                    isCopied={copiedType === 'tt'}
                  />

                  {/* Hashtags */}
                  <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors duration-300">
                    <div className="flex items-center gap-2 mb-3">
                      <Hash className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      <span className="font-bold text-sm">Suggested Hashtags</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.hashtags.map((tag, i) => (
                        <span key={i} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-medium border border-indigo-100 dark:border-indigo-900/50">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button 
                      onClick={() => copyToClipboard(result.hashtags.join(' '), 'tags')}
                      className="mt-4 w-full py-2 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-indigo-200 dark:hover:border-indigo-900 transition-all flex items-center justify-center gap-1"
                    >
                      {copiedType === 'tags' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedType === 'tags' ? 'Copied Tags' : 'Copy All Tags'}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl opacity-50">
                  <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-4">
                    <Sparkles className="w-8 h-8 text-gray-400 dark:text-gray-600" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium">Your AI-generated captions will appear here</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Fill in the details or upload a photo to start</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-xs text-gray-400 dark:text-gray-500 font-medium tracking-widest uppercase">
          Powered by Gemini AI • Built for Creators
        </p>
      </footer>
    </div>
  );
}

function ResultCard({ title, icon, content, onCopy, isCopied }: { 
  title: string, 
  icon: React.ReactNode, 
  content: string, 
  onCopy: () => void,
  isCopied: boolean 
}) {
  return (
    <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 group relative transition-colors duration-300">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-bold text-sm dark:text-gray-200">{title}</span>
        </div>
        <button 
          onClick={onCopy}
          className={`p-2 rounded-lg transition-all ${isCopied ? 'bg-green-50 dark:bg-green-900/20 text-green-600' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
        >
          {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-wrap">
        {content}
      </p>
      {isCopied && (
        <div className="absolute top-2 right-12 bg-green-600 text-white text-[10px] px-2 py-1 rounded font-bold animate-in fade-in slide-in-from-right-2">
          COPIED!
        </div>
      )}
    </div>
  );
}
