import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  MessageSquare, 
  Send, 
  X, 
  Bot, 
  User, 
  Phone, 
  RefreshCw,
  HelpCircle,
  Smartphone,
  ChevronDown,
  Trash2,
  Volume2
} from 'lucide-react';
import { Product, Language } from '../types';
import { speakText } from './AccessibilityPanel';

interface AiAssistantProps {
  products: Product[];
  currentLanguage: Language;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AiAssistant({ products, currentLanguage }: AiAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content: `Assalomu alaykum! Men **Sobirbek Online Shop** do'konining aqlli AI maslahatchisiman. 🌟🤖\n\nSizga bugun yangi smartfon yoki noutbuk tanlashda, narxlarni solishtirishda va optimal modelni tanlashda yordam berishim mumkin. Qanday savolingiz bor?`,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const handleSpeakMessage = (text: string) => {
    // Strip markdown formatting symbols
    const cleanedText = text.replace(/\*\*/g, '');
    speakText(cleanedText, currentLanguage);
  };

  // Auto scroll to bottom when messages list grows
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Suggestion Prompts
  const suggestions = [
    {
      uz: "📱 Eng yaxshi smartfonlar qaysilar?",
      ru: "📱 Какие смартфоны лучшие?",
      en: "📱 What are the best smartphones?"
    },
    {
      uz: "💰 Arzonroq gadjetlar bormi?",
      ru: "💰 Есть ли гаджеты подешевле?",
      en: "💰 Are there cheaper gadgets?"
    },
    {
      uz: "📞 Do'kon bilan bog'lanish",
      ru: "📞 Связаться с магазином",
      en: "📞 Contact the store"
    },
    {
      uz: "📈 Narxlar tahlili qanday ishlaydi?",
      ru: "📈 Как работает анализ цен?",
      en: "📈 How does price analysis work?"
    }
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsgId = `user-${Date.now()}`;
    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    setError(null);

    try {
      // Build full conversation history for the AI API
      const apiMessages = [...messages, userMessage].map((msg) => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: apiMessages,
          products: products // Pass real-time updated products list
        })
      });

      if (!response.ok) {
        throw new Error('API server error');
      }

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.message,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('AI chat assistance failed:', err);
      setError(
        currentLanguage === 'uz' 
          ? 'Tizimda ulanish xatoligi. Iltimos, settings bo\'limida GEMINI_API_KEY borligini tekshiring!' 
          : 'Ошибка соединения. Пожалуйста, проверьте наличие GEMINI_API_KEY!'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: `Assalomu alaykum! Men **Sobirbek Online Shop** do'konining aqlli AI maslahatchisiman. 🌟🤖\n\nSizga yangi smartfon yoki noutbuk tanlashda yordam bera olaman. Bizda qanday mahsulotlar borligini so'rang!`,
        timestamp: new Date()
      }
    ]);
    setError(null);
  };

  // Simple Markdown parser for stylish bubble text
  const renderMessageContent = (text: string) => {
    // Process bold (**text**)
    const boldRegex = /\*\*(.*?)\*\*/g;
    let parts = [];
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      parts.push(<strong key={match.index} className="font-extrabold text-blue-600 dark:text-blue-400">{match[1]}</strong>);
      lastIndex = boldRegex.lastIndex;
    }
    
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    if (parts.length === 0) {
      parts.push(text);
    }

    // Convert newlines to breaks
    return (
      <div className="whitespace-pre-wrap leading-relaxed text-[13px]">
        {parts.map((p, i) => {
          if (typeof p === 'string') {
            return p.split('\n').map((line, idx) => (
              <React.Fragment key={`${i}-${idx}`}>
                {line}
                {idx < p.split('\n').length - 1 && <br />}
              </React.Fragment>
            ));
          }
          return p;
        })}
      </div>
    );
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] font-sans" id="ai-assistant-wrapper">
      <AnimatePresence>
        {/* Floating Bubble Button */}
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full shadow-lg shadow-blue-500/20 border border-blue-500/30 font-bold text-xs tracking-wider cursor-pointer"
            id="ai-floating-bubble"
          >
            <div className="relative">
              <MessageSquare className="w-4 h-4 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full"></span>
            </div>
            <span>AI MASLAHATChI</span>
            <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-bounce" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {/* Chat Drawer Window */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20 }}
            className="w-[360px] sm:w-[400px] h-[550px] bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            id="ai-chat-window"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3.5 flex items-center justify-between border-b border-blue-700">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm tracking-wide flex items-center gap-1.5">
                    SOBIRBEK SMART AI
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-spin" style={{ animationDuration: '3s' }} />
                  </h4>
                  <p className="text-[10px] text-blue-100 font-medium">Virtual Smartfon Maslahatchisi • 24/7</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={handleClearHistory}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
                  title="Tarixni tozalash"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Contact Banner */}
            <div className="bg-blue-50/50 dark:bg-blue-950/15 border-b border-gray-100 dark:border-zinc-800/60 px-4 py-2 flex items-center justify-between text-[11px] text-blue-800 dark:text-blue-300">
              <div className="flex items-center gap-1.5 font-medium">
                <Phone className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Murojaat uchun:</span>
                <a href="tel:+998901652013" className="font-bold underline text-blue-600 dark:text-blue-400">
                  +99890 165 2013
                </a>
              </div>
              <div className="flex items-center gap-1 font-mono text-[9px] bg-blue-100/50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                <span>ONLINE</span>
              </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gray-50/30 dark:bg-zinc-950/20">
              {messages.map((msg) => {
                const isAi = msg.role === 'assistant';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 ${isAi ? 'justify-start' : 'justify-end'}`}
                  >
                    {isAi && (
                      <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center shrink-0 border border-blue-200/50 dark:border-blue-900/40">
                        <Bot className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      </div>
                    )}

                    <div
                      className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm shadow-xs relative group/bubble ${
                        isAi
                          ? 'bg-white dark:bg-zinc-850 text-gray-800 dark:text-zinc-200 rounded-tl-none border border-gray-150 dark:border-zinc-800/80'
                          : 'bg-blue-600 text-white rounded-tr-none'
                      }`}
                    >
                      {isAi && (
                        <button
                          type="button"
                          onClick={() => handleSpeakMessage(msg.content)}
                          className="absolute right-2 top-2 p-1 rounded bg-gray-50 hover:bg-gray-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-400 hover:text-blue-600 transition-colors opacity-70 md:opacity-0 md:group-hover/bubble:opacity-100 focus:opacity-100 cursor-pointer"
                          title="Ovozli o'qish"
                          aria-label="Javobni ovozli eshitish"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <div className={isAi ? "pr-5" : ""}>
                        {renderMessageContent(msg.content)}
                      </div>
                      <span
                        className={`block text-[9px] mt-1 text-right font-mono ${
                          isAi ? 'text-gray-400 dark:text-zinc-500' : 'text-blue-200'
                        }`}
                      >
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {!isAi && (
                      <div className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-950/60 flex items-center justify-center shrink-0 border border-indigo-200/50 dark:border-indigo-900/40">
                        <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Loader */}
              {isLoading && (
                <div className="flex gap-2.5 justify-start">
                  <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center shrink-0 border border-blue-200/50 dark:border-blue-900/40">
                    <Bot className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-bounce" />
                  </div>
                  <div className="bg-white dark:bg-zinc-850 px-4 py-3 rounded-2xl rounded-tl-none border border-gray-150 dark:border-zinc-800/80 flex items-center gap-1.5 shadow-xs">
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}

              {/* Error Box */}
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/15 border border-red-200/60 dark:border-red-900/40 rounded-xl text-xs text-red-600 dark:text-red-400 flex flex-col gap-1.5">
                  <p className="font-semibold">{error}</p>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Suggestions Drawer */}
            <div className="px-4 py-2 bg-gray-50/70 dark:bg-zinc-950/40 border-t border-gray-150 dark:border-zinc-800/60 flex gap-2 overflow-x-auto scrollbar-none shrink-0">
              {suggestions.map((s, idx) => {
                const text = s[currentLanguage] || s.uz;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(text)}
                    className="shrink-0 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-1.5 rounded-full text-[11px] font-semibold text-gray-600 dark:text-zinc-400 transition-all cursor-pointer shadow-2xs whitespace-nowrap"
                  >
                    {text}
                  </button>
                );
              })}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="p-3 bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 flex gap-2 items-center"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  currentLanguage === 'uz'
                    ? 'Savolingizni kiriting...'
                    : currentLanguage === 'ru'
                    ? 'Введите ваш вопрос...'
                    : 'Type your question...'
                }
                className="flex-1 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 focus:border-blue-500 focus:outline-hidden rounded-xl px-3.5 py-2.5 text-xs text-gray-800 dark:text-zinc-200 font-medium"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className={`w-9.5 h-9.5 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                  inputText.trim() && !isLoading
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-400 dark:bg-zinc-800 dark:text-zinc-600 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
