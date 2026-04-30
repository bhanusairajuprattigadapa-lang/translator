import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Languages, Loader2, Copy, CheckCircle2 } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' },
  
];

function App() {
  const [text, setText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Debounce hook
  const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);
      return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
  };

  const debouncedText = useDebounce(text, 500);

  const translateText = async (textToTranslate, source, target) => {
    if (!textToTranslate.trim()) {
      setTranslatedText('');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(textToTranslate)}&langpair=${source}|${target}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Translation failed. Please try again later.');
      }

      const data = await response.json();
      if (data.responseStatus !== 200) {
        throw new Error(data.responseDetails || 'Translation error');
      }
      setTranslatedText(data.responseData.translatedText);
    } catch (err) {
      setError(err.message || 'An error occurred during translation.');
      setTranslatedText('');
    } finally {
      setLoading(false);
    }
  };

  // Auto-translate on debounce
  useEffect(() => {
    if (debouncedText) {
      translateText(debouncedText, sourceLang, targetLang);
    } else {
      setTranslatedText('');
    }
  }, [debouncedText, sourceLang, targetLang]);

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setText(translatedText);
    setTranslatedText(text);
  };

  const copyToClipboard = async () => {
    if (translatedText) {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50/50 to-blue-100 flex flex-col items-center justify-center p-4 md:p-8 font-sans selection:bg-indigo-200 selection:text-indigo-900">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3.5 bg-indigo-600/10 rounded-2xl mb-5 shadow-sm ring-1 ring-indigo-600/20">
            <Languages className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-3 flex items-center justify-center gap-3">
            <span className="text-3xl">🌍</span> Translator App
          </h1>
          <p className="text-slate-500 font-medium text-lg">Break language barriers instantly.</p>
        </div>

        {/* Main Interface Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-indigo-900/5 border border-white overflow-hidden transition-all duration-300">
          
          {/* Controls row */}
          <div className="flex flex-col md:flex-row items-center justify-between p-4 md:p-6 bg-slate-50/50 border-b border-slate-100 gap-4 relative">
            
            {/* Source Language Select */}
            <div className="w-full md:w-[42%] relative group">
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full appearance-none bg-white border border-slate-200 text-slate-700 font-medium text-sm md:text-base rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block p-3.5 px-5 transition-all shadow-sm cursor-pointer hover:border-indigo-300 hover:shadow-md outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.code})
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-5 text-slate-400 group-hover:text-indigo-500 transition-colors">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>

            {/* Swap Button */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:block">
              <button
                onClick={handleSwap}
                className="p-3 bg-white border border-slate-200 rounded-full text-indigo-500 hover:text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200 shadow-sm active:scale-90 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 group"
                aria-label="Swap languages"
              >
                <ArrowRightLeft className="w-5 h-5 group-hover:rotate-180 transition-transform duration-300" />
              </button>
            </div>
            
            {/* Mobile Swap Button */}
            <button
              onClick={handleSwap}
              className="md:hidden p-2.5 bg-white border border-slate-200 rounded-full text-indigo-500 hover:bg-indigo-50 transition-all duration-200 shadow-sm active:scale-95 group"
              aria-label="Swap languages"
            >
              <ArrowRightLeft className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
            </button>

            {/* Target Language Select */}
            <div className="w-full md:w-[42%] relative group">
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full appearance-none bg-indigo-50 border border-indigo-100 text-indigo-900 font-medium text-sm md:text-base rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block p-3.5 px-5 transition-all shadow-sm cursor-pointer hover:border-indigo-300 hover:shadow-md outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.code})
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-5 text-indigo-400 group-hover:text-indigo-600 transition-colors">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>

          {/* Text Areas */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 h-auto md:h-80">
            {/* Input Area */}
            <div className="p-5 md:p-7 flex flex-col h-64 md:h-full bg-white group hover:bg-slate-50/50 transition-colors">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text to translate..."
                className="flex-grow w-full bg-transparent resize-none outline-none text-slate-800 placeholder-slate-300 text-lg md:text-xl leading-relaxed"
                spellCheck="false"
              />
              <div className="flex justify-between items-center mt-4 pt-2">
                <span className="text-xs text-slate-400 font-medium bg-slate-100 px-2.5 py-1 rounded-full">
                  {text.length} / 500
                </span>
                {text.length > 0 && (
                  <button 
                    onClick={() => setText('')}
                    className="text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors px-2 py-1"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Output Area */}
            <div className="p-5 md:p-7 flex flex-col h-64 md:h-full bg-slate-50/40 relative">
              {loading && !translatedText && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[2px] z-10 transition-opacity">
                  <div className="flex flex-col items-center space-y-3 p-4 rounded-2xl bg-white shadow-xl shadow-indigo-100/50 text-indigo-600">
                    <Loader2 className="w-7 h-7 animate-spin" />
                    <span className="text-sm font-bold tracking-wide uppercase text-indigo-600/80">Translating</span>
                  </div>
                </div>
              )}
              
              {error ? (
                <div className="flex-grow flex items-center justify-center">
                  <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100 text-center max-w-[80%]">
                    {error}
                  </div>
                </div>
              ) : (
                <textarea
                  value={translatedText}
                  readOnly
                  placeholder="Translation will appear here..."
                  className="flex-grow w-full bg-transparent resize-none outline-none text-indigo-900 placeholder-indigo-200/60 text-lg md:text-xl leading-relaxed font-medium"
                />
              )}

              <div className="flex justify-between items-center mt-4 pt-2">
                <div className="text-xs font-medium text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {translatedText && 'Translation complete'}
                </div>
                {translatedText && !error && (
                  <button
                    onClick={copyToClipboard}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all active:scale-95 ${
                      copied 
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                        : 'bg-white text-slate-500 border border-slate-200 hover:text-indigo-600 hover:border-indigo-200 hover:shadow-sm'
                    }`}
                    title="Copy translation"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-xs font-bold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="text-xs font-bold">Copy</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Manual Translate Button */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => translateText(text, sourceLang, targetLang)}
            disabled={!text.trim() || loading}
            className="group relative flex items-center justify-center space-x-2 px-10 py-4 bg-indigo-600 text-white font-bold text-lg rounded-2xl hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus:ring-4 focus:ring-indigo-100 outline-none overflow-hidden"
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-0" />
            
            <div className="relative z-10 flex items-center space-x-2">
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>Translate Now</span>
                  <Languages className="w-5 h-5 opacity-80" />
                </>
              )}
            </div>
          </button>
        </div>
        
      </div>
    </div>
  );
}

export default App;
