import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ShoppingBag, SlidersHorizontal, Sparkles, Bell, Plus, Trash2, Calendar, LayoutGrid, AlertCircle, ShoppingCart } from 'lucide-react';

import { Product, SalesNotification, Language, User } from './types';
import { INITIAL_PRODUCTS, TRANSLATIONS, MOCK_NAMES } from './data';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import NotificationFeed from './components/NotificationFeed';
import AdminPanel from './components/AdminPanel';
import CanvasSlideshow from './components/CanvasSlideshow';
import AiAssistant from './components/AiAssistant';
import AccessibilityPanel from './components/AccessibilityPanel';
import AuthScreen from './components/AuthScreen';

export default function App() {
  // --- Persistent States ---
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('sobirbek_shop_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('sobirbek_shop_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [notifications, setNotifications] = useState<SalesNotification[]>(() => {
    const saved = localStorage.getItem('sobirbek_shop_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentLanguage, setCurrentLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('sobirbek_shop_lang');
    return (saved as Language) || 'uz'; // Default is Uzbek as the user asked in Uzbek
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('sobirbek_shop_dark');
    return saved ? JSON.parse(saved) : false;
  });

  // --- Active Tab & Filter States ---
  const [activeTab, setActiveTab] = useState<'store' | 'admin'>('store');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // --- Alert / Message States ---
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // --- Live Toast State ---
  const [toastNotification, setToastNotification] = useState<SalesNotification | null>(null);

  // --- Real-time Clock State for Status Footer ---
  const [timeString, setTimeString] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Sync to LocalStorage ---
  useEffect(() => {
    localStorage.setItem('sobirbek_shop_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('sobirbek_shop_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('sobirbek_shop_lang', currentLanguage);
  }, [currentLanguage]);

  useEffect(() => {
    localStorage.setItem('sobirbek_shop_dark', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('sobirbek_shop_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('sobirbek_shop_current_user');
    }
    if (activeTab === 'admin' && currentUser?.role !== 'admin') {
      setActiveTab('store');
    }
  }, [currentUser, activeTab]);

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('store');
  };

  // Translate helper
  const t = useMemo(() => TRANSLATIONS[currentLanguage], [currentLanguage]);

  // --- Notification Auto-Clear Helper ---
  useEffect(() => {
    if (toastNotification) {
      const timer = setTimeout(() => {
        setToastNotification(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toastNotification]);

  // Helper for triggers
  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(null), 3500);
  };

  // --- Product management actions ---
  const handleAddProduct = (newProdData: Omit<Product, 'id' | 'priceHistory' | 'salesCount' | 'rating'>) => {
    const newId = `prod-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];
    
    const newProduct: Product = {
      ...newProdData,
      id: newId,
      salesCount: 0,
      rating: 4.5 + Math.random() * 0.5, // random robust rating
      priceHistory: [
        { date: today, price: newProdData.price }
      ]
    };

    setProducts(prev => [newProduct, ...prev]);
    triggerSuccess(t.successAdded);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
    triggerSuccess(t.successDeleted);
  };

  const handleUpdatePrice = (productId: string, newPrice: number) => {
    const today = new Date().toISOString().split('T')[0];

    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const updatedHistory = [...p.priceHistory];
        
        // Prevent duplicate logs on the exact same date for easier plotting, just update or push
        const existingIndex = updatedHistory.findIndex(h => h.date === today);
        if (existingIndex !== -1) {
          updatedHistory[existingIndex] = { date: today, price: newPrice };
        } else {
          updatedHistory.push({ date: today, price: newPrice });
        }

        return {
          ...p,
          oldPrice: p.price, // save current as old price for fluctuation tracking
          price: newPrice,
          priceHistory: updatedHistory
        };
      }
      return p;
    }));

    triggerSuccess(t.successPriceUpdated);
  };

  // --- Purchase Logic ---
  const handlePurchase = (productId: string, customerName: string) => {
    let targetProduct: Product | undefined;

    setProducts(prev => prev.map(p => {
      if (p.id === productId && p.stock > 0) {
        targetProduct = p;
        return {
          ...p,
          stock: p.stock - 1,
          salesCount: p.salesCount + 1
        };
      }
      return p;
    }));

    if (!targetProduct) {
      triggerError("Kechirasiz, ushbu mahsulot sotuvda tugab qoldi!");
      return;
    }

    // Create a sales notification
    const newNotification: SalesNotification = {
      id: `sales-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      productId: targetProduct.id,
      productName: targetProduct.name,
      customerName: customerName,
      price: targetProduct.price,
      timestamp: new Date().toISOString()
    };

    setNotifications(prev => [newNotification, ...prev]);
    setToastNotification(newNotification);
  };

  // --- Sale Simulation Logic ---
  const handleSimulatePurchase = () => {
    // Filter active in-stock products
    const availableProducts = products.filter(p => p.stock > 0);
    if (availableProducts.length === 0) {
      triggerError("Simulyatsiya qilish uchun omborda mahsulotlar qolmadi!");
      return;
    }

    // Random choice
    const randomProduct = availableProducts[Math.floor(Math.random() * availableProducts.length)];
    const randomName = MOCK_NAMES[Math.floor(Math.random() * MOCK_NAMES.length)];

    handlePurchase(randomProduct.id, randomName);
  };

  // --- Filtering Products for Client Storefront ---
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.description[currentLanguage]?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.description['en']?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory, currentLanguage]);

  // --- High Density Metrics Calculations ---
  const totalProducts = products.length;
  const totalSales = products.reduce((acc, curr) => acc + curr.salesCount, 0);
  const lowStockCount = products.filter(p => p.stock <= 3).length;
  const priceLogsCount = products.reduce((acc, curr) => acc + (curr.priceHistory?.length || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-100 transition-colors duration-300 flex flex-col justify-between">
      
      <div>
        {/* Header Navigation */}
        <Header
          currentLanguage={currentLanguage}
          onLanguageChange={setCurrentLanguage}
          isDarkMode={isDarkMode}
          onThemeToggle={() => setIsDarkMode(!isDarkMode)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          t={t}
          unreadNotifications={toastNotification ? 1 : 0}
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8">
          
          {!currentUser ? (
            <AuthScreen
              currentLanguage={currentLanguage}
              t={t}
              onAuthSuccess={(user) => {
                setCurrentUser(user);
                triggerSuccess(`${t.welcomeBack}${user.name}!`);
              }}
              isDarkMode={isDarkMode}
            />
          ) : (
            <>
              {/* High Density Metric Cards Board */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-850 p-4 rounded-xl shadow-xs">
                  <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider">
                    {currentLanguage === 'uz' ? 'JAMI MAHSULOTLAR' : currentLanguage === 'ru' ? 'ВСЕГО ТОВАРОВ' : 'TOTAL PRODUCTS'}
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black tracking-tight">{totalProducts}</span>
                    <span className="text-xs text-blue-600 dark:text-blue-400 font-bold">FAOL</span>
                  </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-850 p-4 rounded-xl shadow-xs">
                  <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider">
                    {currentLanguage === 'uz' ? 'SOTILGAN JAMI' : currentLanguage === 'ru' ? 'ВСЕГО ПРОДАНО' : 'TOTAL SOLD'}
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black tracking-tight text-blue-600 dark:text-blue-400">{totalSales}</span>
                    <span className="text-xs text-gray-400 font-bold">DONA</span>
                  </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-850 p-4 rounded-xl shadow-xs">
                  <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider">
                    {currentLanguage === 'uz' ? 'KAM QOLGAN' : currentLanguage === 'ru' ? 'МАЛО НА СКЛАДЕ' : 'LOW STOCK'}
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className={`text-2xl font-black tracking-tight ${lowStockCount > 0 ? 'text-red-500' : ''}`}>{lowStockCount}</span>
                    <span className={`text-xs font-bold ${lowStockCount > 0 ? 'text-red-500 animate-pulse' : 'text-gray-400'}`}>
                      {lowStockCount > 0 ? 'DIQQAT' : 'STABIL'}
                    </span>
                  </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-850 p-4 rounded-xl shadow-xs">
                  <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider">
                    {currentLanguage === 'uz' ? 'NARX O\'ZGARISHLARI' : currentLanguage === 'ru' ? 'ИЗМЕНЕНИЯ ЦЕН' : 'PRICE UPDATES'}
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">{priceLogsCount}</span>
                    <span className="text-xs text-gray-400 font-bold">TA</span>
                  </div>
                </div>
              </div>

              <AnimatePresence mode="wait">
              {activeTab === 'store' ? (
                <motion.div
                  key="storefront"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6 sm:space-y-8"
                >
                  {/* Interactive HTML5 Canvas Slideshow Presentation */}
                  <CanvasSlideshow isDarkMode={isDarkMode} currentLanguage={currentLanguage} />

                  {/* Dynamic Search & Categorization Bar */}
                  <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 p-4 sm:p-5 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
                    
                    {/* Search input */}
                    <div className="relative w-full md:max-w-md flex items-center bg-gray-50 dark:bg-zinc-950 px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-800">
                      <Search className="w-5 h-5 text-gray-400 dark:text-zinc-500 mr-2.5" />
                      <input
                        id="search-input"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t.searchPlaceholder}
                        className="w-full bg-transparent text-sm text-gray-800 dark:text-zinc-100 placeholder-gray-400 outline-none"
                      />
                    </div>

                    {/* Categorization Tabs */}
                    <div className="flex flex-wrap gap-1.5 w-full md:w-auto items-center justify-start md:justify-end">
                      <button
                        id="cat-all"
                        onClick={() => setSelectedCategory('all')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border ${
                          selectedCategory === 'all'
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-gray-100 dark:bg-zinc-950 border-gray-100 dark:border-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {t.all}
                      </button>
                      <button
                        id="cat-phones"
                        onClick={() => setSelectedCategory('phones')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border ${
                          selectedCategory === 'phones'
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-gray-100 dark:bg-zinc-950 border-gray-100 dark:border-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {t.phones}
                      </button>
                      <button
                        id="cat-laptops"
                        onClick={() => setSelectedCategory('laptops')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border ${
                          selectedCategory === 'laptops'
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-gray-100 dark:bg-zinc-950 border-gray-100 dark:border-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {t.laptops}
                      </button>
                      <button
                        id="cat-audio"
                        onClick={() => setSelectedCategory('audio')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border ${
                          selectedCategory === 'audio'
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-gray-100 dark:bg-zinc-950 border-gray-100 dark:border-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {t.audio}
                      </button>
                      <button
                        id="cat-wearables"
                        onClick={() => setSelectedCategory('wearables')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border ${
                          selectedCategory === 'wearables'
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-gray-100 dark:bg-zinc-950 border-gray-100 dark:border-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {t.wearables}
                      </button>
                    </div>
                  </div>

                  {/* Grid Storefront with Side Notifications panel */}
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                    
                    {/* Catalog (3/4 on desktop) */}
                    <div className="lg:col-span-3">
                      <motion.div
                        layout
                        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                      >
                        <AnimatePresence>
                          {filteredProducts.length === 0 ? (
                            <div className="col-span-full py-16 text-center bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 rounded-2xl">
                              <AlertCircle className="w-12 h-12 text-gray-300 dark:text-zinc-700 mx-auto mb-4" />
                              <h4 className="text-base font-bold text-gray-900 dark:text-zinc-50">Mahsulot topilmadi</h4>
                              <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                                Siz qidirayotgan mahsulot nomi yoki tavsifida xatolik bo'lishi mumkin. Qidiruv so'zini o'zgartirib ko'ring.
                              </p>
                            </div>
                          ) : (
                            filteredProducts.map((product) => (
                              <ProductCard
                                key={product.id}
                                product={product}
                                currentLanguage={currentLanguage}
                                t={t}
                                onBuy={handlePurchase}
                                currentUser={currentUser}
                              />
                            ))
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </div>

                    {/* Notifications Sidebar Panel (1/4 on desktop) */}
                    <div className="lg:col-span-1 lg:sticky lg:top-28">
                      <NotificationFeed
                        notifications={notifications}
                        onClearAll={() => setNotifications([])}
                        onSimulate={handleSimulatePurchase}
                        t={t}
                      />
                    </div>

                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="admin"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <AdminPanel
                    products={products}
                    currentLanguage={currentLanguage}
                    t={t}
                    onAddProduct={handleAddProduct}
                    onDeleteProduct={handleDeleteProduct}
                    onUpdatePrice={handleUpdatePrice}
                    successMessage={successMsg}
                    errorMessage={errorMsg}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

      </main>
      </div>

      {/* High Density Status Footer */}
      <footer className="mt-12 h-10 bg-slate-900 dark:bg-zinc-950 flex items-center justify-between px-6 shrink-0 text-white text-[10px] uppercase tracking-widest border-t border-zinc-800">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-bold text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ONLINE
          </span>
          <span className="text-gray-400 hidden sm:inline">SERVER: SOBIRBEK-DC1</span>
        </div>
        <div className="flex gap-4">
          <span className="text-gray-400">CLOCK: {timeString || 'LIVE'}</span>
          <span className="font-bold text-blue-400 hover:underline cursor-pointer hidden sm:inline">INFO</span>
        </div>
      </footer>

      {/* Real-time Order Toaster (Popup) */}
      <AnimatePresence>
        {toastNotification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-5 right-5 z-50 max-w-sm w-full bg-emerald-600 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-500"
          >
            <div className="bg-white/20 p-2 rounded-xl">
              <ShoppingCart className="w-5 h-5 text-white animate-bounce" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold font-mono tracking-wide uppercase">Yangi Sotuv! (New Sale!)</span>
                <span className="text-[10px] font-mono opacity-80">Jonli xabar</span>
              </div>
              <p className="text-xs font-semibold mt-1">
                <strong>{toastNotification.customerName}</strong> {t.notificationText} <span className="underline">{toastNotification.productName}</span>
              </p>
              <p className="text-[11px] font-black mt-0.5">${toastNotification.price}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Assistant Virtual Consultant */}
      <AiAssistant products={products} currentLanguage={currentLanguage} />

      {/* Accessibility Controls & Screen Reader */}
      <AccessibilityPanel currentLanguage={currentLanguage} />
    </div>
  );
}
