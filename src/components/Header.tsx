import React from 'react';
import { motion } from 'motion/react';
import { Sun, Moon, Settings, ShoppingBag, Bell, Download, LogOut } from 'lucide-react';
import { Language, TranslationDictionary, User } from '../types';

interface HeaderProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  isDarkMode: boolean;
  onThemeToggle: () => void;
  activeTab: 'store' | 'admin';
  onTabChange: (tab: 'store' | 'admin') => void;
  t: TranslationDictionary;
  unreadNotifications: number;
  currentUser: User | null;
  onLogout: () => void;
}

export default function Header({
  currentLanguage,
  onLanguageChange,
  isDarkMode,
  onThemeToggle,
  activeTab,
  onTabChange,
  t,
  unreadNotifications,
  currentUser,
  onLogout
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-4">
          
          {/* High Density Logo & Slogan */}
          <div className="flex items-center gap-3.5">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-sm shadow-blue-500/25 cursor-pointer"
              onClick={() => onTabChange('store')}
              id="header-logo"
            >
              S
            </motion.div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-blue-900 dark:text-blue-400 uppercase flex items-center gap-2">
                {t.appName}
                <span className="text-[10px] font-mono font-black px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 border border-blue-100 dark:border-blue-900/40">
                  LIVE
                </span>
              </h1>
              <p className="text-[11px] font-medium text-gray-400 dark:text-zinc-500 uppercase tracking-wider leading-none mt-0.5">
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Controls & Navigations */}
          <div className="flex flex-wrap items-center gap-4 justify-between md:justify-end">
            
            {/* High Density View Switcher Tabs */}
            <div className="flex bg-gray-100/80 dark:bg-zinc-900 p-0.5 rounded-lg border border-gray-200/60 dark:border-zinc-800/80">
              <button
                id="tab-store-btn"
                onClick={() => onTabChange('store')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-md transition-all ${
                  activeTab === 'store'
                    ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{t.store}</span>
              </button>
              {currentUser?.role === 'admin' && (
                <button
                  id="tab-admin-btn"
                  onClick={() => onTabChange('admin')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-md transition-all relative ${
                    activeTab === 'admin'
                      ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>{t.admin}</span>
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
                  )}
                </button>
              )}
            </div>

            {/* High Density Language Button Group */}
            <div className="flex bg-gray-100 dark:bg-zinc-900 p-0.5 rounded-lg border border-gray-200/60 dark:border-zinc-800/80 text-[11px] font-bold">
              <button
                onClick={() => onLanguageChange('uz')}
                className={`px-2.5 py-1.5 rounded transition-all ${
                  currentLanguage === 'uz'
                    ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200'
                }`}
              >
                UZB
              </button>
              <button
                onClick={() => onLanguageChange('ru')}
                className={`px-2.5 py-1.5 rounded transition-all ${
                  currentLanguage === 'ru'
                    ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200'
                }`}
              >
                RUS
              </button>
              <button
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1.5 rounded transition-all ${
                  currentLanguage === 'en'
                    ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200'
                }`}
              >
                ENG
              </button>
            </div>

            {/* Theme Toggle Button & Profile Summary */}
            <div className="flex items-center gap-3">
              
              <motion.button
                id="theme-toggle-btn"
                whileTap={{ scale: 0.95 }}
                onClick={onThemeToggle}
                className="p-1.5 rounded-lg bg-gray-100 dark:bg-zinc-900 border border-gray-200/60 dark:border-zinc-800/80 text-gray-500 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-850 transition-colors"
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </motion.button>

              {/* Standalone HTML download button */}
              <motion.a
                id="download-html-btn"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href="/sobirbek_shop_offline.html"
                download="sobirbek_shop_offline.html"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-sm shadow-emerald-500/20 cursor-pointer"
                title="Google / Offline yuklash uchun HTML fayl"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden md:inline">HTML Yuklab Olish</span>
              </motion.a>

              {currentUser && (
                <div className="flex items-center gap-2.5 border-l border-gray-200 dark:border-zinc-800 pl-4">
                  <div className="text-right">
                    <p className="text-xs font-bold text-gray-800 dark:text-zinc-200 leading-none">
                      {currentUser.name}
                    </p>
                    <p className="text-[10px] text-gray-400 dark:text-zinc-500 mt-1 leading-none font-semibold uppercase tracking-wider">
                      {currentUser.role === 'admin' ? t.roleAdmin.split(' ')[0] : t.roleCustomer.split(' ')[0]}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 rounded-full flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold text-xs shadow-sm">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  
                  {/* Logout Button */}
                  <motion.button
                    id="logout-btn"
                    whileTap={{ scale: 0.9 }}
                    onClick={onLogout}
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 transition-colors cursor-pointer"
                    title={t.logoutBtn}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </motion.button>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </header>
  );
}

