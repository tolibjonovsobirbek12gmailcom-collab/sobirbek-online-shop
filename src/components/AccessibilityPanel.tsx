import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Accessibility, Volume2, VolumeX, Type, Keyboard, HelpCircle, X, Info } from 'lucide-react';
import { Language } from '../types';

// Speech synthesis core helper
export function speakText(text: string, lang: Language) {
  if (!('speechSynthesis' in window)) return;

  // Cancel any ongoing speaking to prevent overlapping voices
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();

  let voiceLang = 'en-US';
  if (lang === 'uz') {
    // Uzbek voice synthesis fallback strategy:
    // If native uz-UZ is absent (common on desktop), tr-TR (Turkish) reads Uzbek words 
    // with 95% phonetic accuracy and beautiful natural flow.
    const uzVoice = voices.find(v => v.lang.toLowerCase().includes('uz'));
    const trVoice = voices.find(v => v.lang.toLowerCase().includes('tr'));
    if (uzVoice) {
      utterance.voice = uzVoice;
      voiceLang = 'uz-UZ';
    } else if (trVoice) {
      utterance.voice = trVoice;
      voiceLang = 'tr-TR';
    } else {
      voiceLang = 'ru-RU';
    }
  } else if (lang === 'ru') {
    const ruVoice = voices.find(v => v.lang.toLowerCase().includes('ru'));
    if (ruVoice) utterance.voice = ruVoice;
    voiceLang = 'ru-RU';
  } else {
    const enVoice = voices.find(v => v.lang.toLowerCase().includes('en'));
    if (enVoice) utterance.voice = enVoice;
    voiceLang = 'en-US';
  }

  utterance.lang = voiceLang;
  utterance.rate = 1.05; // Slightly faster for slick navigation
  utterance.pitch = 1.0;

  window.speechSynthesis.speak(utterance);
}

interface AccessibilityPanelProps {
  currentLanguage: Language;
}

export default function AccessibilityPanel({ currentLanguage }: AccessibilityPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isTtsEnabled, setIsTtsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('sobirbek_accessibility_tts');
    return saved ? JSON.parse(saved) : false;
  });
  const [textScale, setTextScale] = useState<'normal' | 'large' | 'extra'>(() => {
    return (localStorage.getItem('sobirbek_accessibility_scale') as 'normal' | 'large' | 'extra') || 'normal';
  });
  const [showKeyboardGuide, setShowKeyboardGuide] = useState(false);

  // Expose state globally for other components (like ProductCard, etc.) to read easily
  useEffect(() => {
    (window as any).isTtsEnabled = isTtsEnabled;
  }, [isTtsEnabled]);

  // Sync TTS preferences
  useEffect(() => {
    localStorage.setItem('sobirbek_accessibility_tts', JSON.stringify(isTtsEnabled));
    if (isTtsEnabled) {
      const welcomeText = currentLanguage === 'uz'
        ? "Ovozli ekran o'quvchi yordamchisi yoqildi. Istalgan element ustiga sichqonchani olib boring yoki tab tugmasini bosing."
        : currentLanguage === 'ru'
        ? "Голосовой помощник включен. Наведите мышь на любой элемент или используйте кнопку Tab."
        : "Voice reader enabled. Hover over any element or press the tab key to hear it read.";
      speakText(welcomeText, currentLanguage);
    } else {
      window.speechSynthesis.cancel();
    }
  }, [isTtsEnabled, currentLanguage]);

  // Sync text scaling to html element
  useEffect(() => {
    localStorage.setItem('sobirbek_accessibility_scale', textScale);
    const root = document.documentElement;
    if (textScale === 'large') {
      root.style.fontSize = '112.5%'; // 18px base
    } else if (textScale === 'extra') {
      root.style.fontSize = '125%'; // 20px base
    } else {
      root.style.fontSize = ''; // Default 16px
    }
  }, [textScale]);

  // Read current page status and guides
  const readPageGuide = () => {
    const guideText = currentLanguage === 'uz'
      ? "Sobirbek onlayn do'koniga xush kelibsiz. Bizda premium smartfonlar, noutbuklar va gadjetlar mavjud. Narxlar o'zgarishi jadvallari va jonli savdo xabarlaridan foydalanishingiz mumkin. Savollaringiz bo'lsa, ekran ostidagi sun'iy intellekt yordamchisiga murojaat qiling."
      : currentLanguage === 'ru'
      ? "Добро пожаловать в онлайн магазин Собирбек. У нас есть премиальные смартфоны, ноутбуки и гаджеты. Вы можете следить за графиками цен и уведомлениями о покупках. Если есть вопросы, обратитесь к ИИ-консультанту внизу."
      : "Welcome to Sobirbek online store. We offer premium smartphones, laptops, and smart wearables. Explore our live price analysis tools. For any inquiries, chat with our virtual AI Assistant at the bottom of the screen.";
    speakText(guideText, currentLanguage);
  };

  // Global hotkeys handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ALT key shortcuts
      if (e.altKey) {
        const key = e.key.toLowerCase();
        if (key === 'a') {
          e.preventDefault();
          setIsTtsEnabled(prev => !prev);
        } else if (key === 't') {
          e.preventDefault();
          setTextScale(prev => prev === 'normal' ? 'large' : prev === 'large' ? 'extra' : 'normal');
        } else if (key === 'h') {
          e.preventDefault();
          readPageGuide();
        } else if (key === 's') {
          e.preventDefault();
          const searchInput = document.getElementById('search-input');
          if (searchInput) {
            searchInput.focus();
            if (isTtsEnabled) speakText(currentLanguage === 'uz' ? 'Qidiruv maydoniga o\'tildi' : 'Поиск активирован', currentLanguage);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTtsEnabled, textScale, currentLanguage]);

  // Global Hover reader event listeners setup
  useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => {
      if (!isTtsEnabled) return;
      
      const target = e.target as HTMLElement;
      // Traverse up to find closest element with aria-label, title, or specifically marked for TTS reader
      const ttsElement = target.closest('[data-tts]') || target.closest('[aria-label]') || target.closest('button') || target.closest('h1') || target.closest('h2') || target.closest('h3') || target.closest('p');
      
      if (ttsElement) {
        const lastRead = (window as any).lastTtsReadId;
        const currentId = ttsElement.id || ttsElement.className || ttsElement.textContent?.substring(0, 30);
        
        // Prevent double reading the same element repeatedly during slight mouse motion
        if (lastRead === currentId) return;
        (window as any).lastTtsReadId = currentId;

        let textToRead = '';
        if (ttsElement.hasAttribute('data-tts')) {
          textToRead = ttsElement.getAttribute('data-tts') || '';
        } else if (ttsElement.hasAttribute('aria-label')) {
          textToRead = ttsElement.getAttribute('aria-label') || '';
        } else {
          // Read clean text content
          textToRead = ttsElement.textContent?.trim() || '';
        }

        if (textToRead && textToRead.length < 300) {
          speakText(textToRead, currentLanguage);
        }
      }
    };

    const handleFocus = (e: FocusEvent) => {
      if (!isTtsEnabled) return;
      const target = e.target as HTMLElement;
      let textToRead = target.getAttribute('data-tts') || target.getAttribute('aria-label') || target.textContent || '';
      if (textToRead && textToRead.length < 300) {
        speakText(textToRead.trim(), currentLanguage);
      }
    };

    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('focusin', handleFocus);

    return () => {
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('focusin', handleFocus);
    };
  }, [isTtsEnabled, currentLanguage]);

  return (
    <div className="fixed bottom-6 left-6 z-[100] font-sans" id="accessibility-widget-container">
      <AnimatePresence>
        {/* Main Floating Trigger Button */}
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setIsOpen(true);
              if (isTtsEnabled) {
                speakText(currentLanguage === 'uz' ? "Maxsus imkoniyatlar paneli ochildi" : "Панель специальных возможностей открыта", currentLanguage);
              }
            }}
            className="flex items-center justify-center w-12 h-12 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 border border-indigo-400/20 cursor-pointer"
            id="accessibility-panel-trigger"
            title="Maxsus imkoniyatlar paneli (Accessibility Panel)"
            data-tts={currentLanguage === 'uz' ? "Maxsus imkoniyatlar panelini ochish" : "Открыть панель специальных возможностей"}
          >
            <Accessibility className="w-6 h-6 animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {/* Accessibility Control Drawer */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            className="w-[320px] bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-5 flex flex-col gap-4 overflow-hidden"
            id="accessibility-drawer"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Accessibility className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-black text-gray-900 dark:text-zinc-100 tracking-tight">
                  {currentLanguage === 'uz' ? "MAXSUS IMKONIYATLAR" : "СПЕЦ. ВОЗМОЖНОСТИ"}
                </h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 hover:text-gray-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Accessibility Core Controls */}
            <div className="space-y-4">
              
              {/* Voice Reader Toggle */}
              <div className="flex flex-col gap-1.5 p-3.5 bg-gray-50 dark:bg-zinc-950/40 rounded-xl border border-gray-100 dark:border-zinc-800/60">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {isTtsEnabled ? (
                      <Volume2 className="w-4.5 h-4.5 text-emerald-500 animate-bounce" />
                    ) : (
                      <VolumeX className="w-4.5 h-4.5 text-gray-400" />
                    )}
                    <span className="text-xs font-bold text-gray-800 dark:text-zinc-200">
                      {currentLanguage === 'uz' ? "Ovozli Yordamchi" : "Голосовой Помощник"}
                    </span>
                  </div>
                  
                  {/* Styled Switch Toggle */}
                  <button
                    onClick={() => setIsTtsEnabled(!isTtsEnabled)}
                    className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none cursor-pointer ${
                      isTtsEnabled ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-zinc-800'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full transition-transform shadow-xs ${
                        isTtsEnabled ? 'transform translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 dark:text-zinc-500 leading-normal">
                  {currentLanguage === 'uz' 
                    ? "Sichqoncha yo'naltirilsa matnlarni o'zbek/rus tilida o'qiydi." 
                    : "Читает тексты на узбекском/русском языке при наведении мыши."}
                </p>
              </div>

              {/* Font Size Adjuster */}
              <div className="flex flex-col gap-2 p-3.5 bg-gray-50 dark:bg-zinc-950/40 rounded-xl border border-gray-100 dark:border-zinc-800/60">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-zinc-200">
                  <Type className="w-4.5 h-4.5 text-indigo-500" />
                  <span>{currentLanguage === 'uz' ? "Matn Kattaligi" : "Размер Шрифта"}</span>
                </div>
                
                <div className="grid grid-cols-3 gap-1.5 mt-1">
                  {(['normal', 'large', 'extra'] as const).map((scale) => (
                    <button
                      key={scale}
                      onClick={() => setTextScale(scale)}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all cursor-pointer uppercase ${
                        textScale === scale
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs shadow-indigo-500/20'
                          : 'bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {scale === 'normal' ? '100%' : scale === 'large' ? '115%' : '130%'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Page Reader Guide Button */}
              <button
                onClick={readPageGuide}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-indigo-100/50 dark:border-indigo-950/50"
              >
                <Info className="w-4 h-4" />
                <span>{currentLanguage === 'uz' ? "Sayt Haqida Ovozli Ma'lumot" : "Озвучить информацию о сайте"}</span>
              </button>

              {/* Hotkeys Guide Collapse */}
              <div>
                <button
                  onClick={() => setShowKeyboardGuide(!showKeyboardGuide)}
                  className="w-full flex items-center justify-between text-xs font-bold text-gray-500 dark:text-zinc-400 py-1.5 px-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Keyboard className="w-4 h-4" />
                    {currentLanguage === 'uz' ? "Tezkor Klaviatura Tugmalari" : "Горячие клавиши"}
                  </span>
                  <span>{showKeyboardGuide ? "−" : "+"}</span>
                </button>
                
                <AnimatePresence>
                  {showKeyboardGuide && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <ul className="mt-2 space-y-1.5 p-3.5 bg-gray-50 dark:bg-zinc-950/20 border border-gray-100 dark:border-zinc-850 rounded-xl text-[10px] text-gray-600 dark:text-zinc-400 font-medium font-mono">
                        <li className="flex justify-between items-center">
                          <span>Ovoz yordamchi:</span>
                          <kbd className="bg-white dark:bg-zinc-850 px-1.5 py-0.5 rounded border border-gray-200 dark:border-zinc-700 font-bold">Alt + A</kbd>
                        </li>
                        <li className="flex justify-between items-center">
                          <span>Matn kattaligi:</span>
                          <kbd className="bg-white dark:bg-zinc-850 px-1.5 py-0.5 rounded border border-gray-200 dark:border-zinc-700 font-bold">Alt + T</kbd>
                        </li>
                        <li className="flex justify-between items-center">
                          <span>Sayt ma'lumoti:</span>
                          <kbd className="bg-white dark:bg-zinc-850 px-1.5 py-0.5 rounded border border-gray-200 dark:border-zinc-700 font-bold">Alt + H</kbd>
                        </li>
                        <li className="flex justify-between items-center">
                          <span>Qidiruvga o'tish:</span>
                          <kbd className="bg-white dark:bg-zinc-850 px-1.5 py-0.5 rounded border border-gray-200 dark:border-zinc-700 font-bold">Alt + S</kbd>
                        </li>
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
