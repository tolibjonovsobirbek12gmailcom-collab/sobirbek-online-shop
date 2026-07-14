import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, ArrowDown, ArrowUp, ShoppingCart, History, Calendar, Check, Volume2 } from 'lucide-react';
import { Product, TranslationDictionary, Language, User } from '../types';
import { speakText } from './AccessibilityPanel';

interface ProductCardProps {
  product: Product;
  currentLanguage: Language;
  t: TranslationDictionary;
  onBuy: (productId: string, customerName: string) => void;
  currentUser: User | null;
  key?: React.Key;
}

export default function ProductCard({
  product,
  currentLanguage,
  t,
  onBuy,
  currentUser
}: ProductCardProps) {
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [customName, setCustomName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  const [isPurchased, setIsPurchased] = useState(false);

  const { id, name, category, price, oldPrice, priceHistory, description, image, rating, stock, salesCount } = product;
  const productDesc = description[currentLanguage] || description['en'];

  const handleSpeakProduct = (e: React.MouseEvent) => {
    e.stopPropagation();
    const categoryLabel = getCategoryLabel(category);
    const stockStatus = stock > 0 
      ? (currentLanguage === 'uz' ? `Omborda jami ${stock} dona bor` : currentLanguage === 'ru' ? `В наличии на складе ${stock} штук` : `In stock: ${stock} items available`)
      : (currentLanguage === 'uz' ? 'Hozircha sotuvda qolmadi' : currentLanguage === 'ru' ? 'Нет в наличии' : 'Out of stock');
      
    const text = currentLanguage === 'uz'
      ? `${name}. Kategoriya: ${categoryLabel}. Narxi: ${price} dollar. ${stockStatus}. Tavsifi: ${productDesc}`
      : currentLanguage === 'ru'
      ? `${name}. Категория: ${categoryLabel}. Цена: ${price} долларов. ${stockStatus}. Описание: ${productDesc}`
      : `${name}. Category: ${categoryLabel}. Price: ${price} dollars. ${stockStatus}. Description: ${productDesc}`;
      
    speakText(text, currentLanguage);
  };

  // Calculate price fluctuation direction
  const isPriceDown = oldPrice && price < oldPrice;
  const isPriceUp = oldPrice && price > oldPrice;

  // Render Category Badge
  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'phones': return t.phones;
      case 'laptops': return t.laptops;
      case 'audio': return t.audio;
      case 'wearables': return t.wearables;
      default: return cat;
    }
  };

  // Build SVG Sparkline coordinates based on priceHistory
  const getSparklinePoints = () => {
    if (!priceHistory || priceHistory.length < 2) return '';
    const prices = priceHistory.map(h => h.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;

    const width = 120;
    const height = 32;
    const padding = 2;

    return prices.map((p, idx) => {
      const x = (idx / (prices.length - 1)) * (width - padding * 2) + padding;
      const y = height - ((p - minPrice) / priceRange) * (height - padding * 2) - padding;
      return `${x},${y}`;
    }).join(' ');
  };

  const handleBuyClick = () => {
    if (currentUser) {
      onBuy(id, currentUser.name);
      setIsPurchased(true);
      setTimeout(() => {
        setIsPurchased(false);
      }, 2500);
    } else {
      setShowNameInput(true);
    }
  };

  const handleConfirmBuy = (e: React.FormEvent) => {
    e.preventDefault();
    const buyerName = customName.trim() || 'Sardorbek';
    onBuy(id, buyerName);
    setIsPurchased(true);
    setCustomName('');
    setShowNameInput(false);

    // Reset purchased status after 2 seconds
    setTimeout(() => {
      setIsPurchased(false);
    }, 2500);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-indigo-100 dark:hover:border-indigo-950 transition-all duration-300 flex flex-col h-full group"
      id={`product-card-${id}`}
    >
      {/* Product Image Panel */}
      <div className="relative aspect-video w-full overflow-hidden bg-gray-50 dark:bg-zinc-950 flex items-center justify-center">
        <img
          src={image}
          alt={name}
          referrerPolicy="no-referrer"
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Category badge */}
        <div 
          className="absolute top-3 left-3 bg-white/90 dark:bg-zinc-900/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 border border-gray-100 dark:border-zinc-800 shadow-sm"
          data-tts={currentLanguage === 'uz' ? `Kategoriya: ${getCategoryLabel(category)}` : `Категория: ${getCategoryLabel(category)}`}
        >
          {getCategoryLabel(category)}
        </div>

        {/* Rating badge */}
        <div 
          className="absolute top-3 right-3 bg-white/90 dark:bg-zinc-900/95 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-semibold text-amber-500 border border-gray-100 dark:border-zinc-800 shadow-sm flex items-center gap-1"
          data-tts={currentLanguage === 'uz' ? `Reyting: 5 balldan ${rating.toFixed(1)} ball` : `Рейтинг: ${rating.toFixed(1)} из 5`}
        >
          <Star className="w-3.5 h-3.5 fill-amber-500" />
          <span>{rating.toFixed(1)}</span>
        </div>

        {/* Price Fluctuation Alert Overlay */}
        {oldPrice && oldPrice !== price && (
          <div className={`absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold shadow-md ${
            isPriceDown 
              ? 'bg-emerald-500/90 dark:bg-emerald-600/95 text-white' 
              : 'bg-rose-500/90 dark:bg-rose-600/95 text-white'
          }`}>
            {isPriceDown ? (
              <>
                <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                <span>-{Math.round(((oldPrice - price) / oldPrice) * 100)}%</span>
              </>
            ) : (
              <>
                <ArrowUp className="w-3.5 h-3.5 animate-bounce" />
                <span>+{Math.round(((price - oldPrice) / oldPrice) * 100)}%</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Product Content */}
      <div className="p-5 flex-1 flex flex-col justify-between" data-tts={currentLanguage === 'uz' ? `${name}, narxi ${price} dollar.` : `${name}, цена ${price} долларов.`}>
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold text-gray-900 dark:text-zinc-50 tracking-tight leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex-1">
              {name}
            </h3>
            <button
              type="button"
              onClick={handleSpeakProduct}
              className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors shrink-0 cursor-pointer"
              title={currentLanguage === 'uz' ? "Ovozli o'qish" : currentLanguage === 'ru' ? "Озвучить описание" : "Listen description"}
              aria-label={currentLanguage === 'uz' ? `${name} haqida ovozli ma'lumotni eshitish` : `Прослушать информацию о товаре ${name}`}
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-gray-500 dark:text-zinc-400 mt-2 line-clamp-2 min-h-[2rem]">
            {productDesc}
          </p>

          {/* Stock & Sales Info */}
          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-zinc-500 mt-3 border-t border-gray-100 dark:border-zinc-800/60 pt-3">
            <span>
              {t.soldCount} <strong className="text-gray-700 dark:text-zinc-300">{salesCount}</strong>
            </span>
            <span>
              Omborda: <strong className={stock > 3 ? "text-emerald-600 dark:text-emerald-500" : "text-rose-500 font-bold"}>{stock > 0 ? stock : t.outOfStock}</strong>
            </span>
          </div>

          {/* Custom SVG Price Trend Line */}
          <div className="mt-4 bg-gray-50 dark:bg-zinc-950/40 p-2.5 rounded-xl border border-gray-100/80 dark:border-zinc-800/40 flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 uppercase tracking-wider">{t.priceTrend}</span>
              <span className={`text-xs font-semibold flex items-center gap-1 ${
                isPriceDown ? 'text-emerald-500' : isPriceUp ? 'text-rose-500' : 'text-gray-500 dark:text-zinc-400'
              }`}>
                {isPriceDown ? t.priceDown : isPriceUp ? t.priceUp : t.priceStable}
              </span>
            </div>
            
            {/* SVG Sparkline */}
            {priceHistory && priceHistory.length >= 2 ? (
              <div className="flex items-center gap-2">
                <svg className="w-24 h-8 overflow-visible" viewBox="0 0 120 32">
                  <polyline
                    fill="none"
                    stroke={isPriceDown ? "#10b981" : isPriceUp ? "#ef4444" : "#2563eb"}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={getSparklinePoints()}
                  />
                  {/* Glowing end point */}
                  {(() => {
                    const points = getSparklinePoints().split(' ');
                    const lastPoint = points[points.length - 1];
                    if (!lastPoint) return null;
                    const [lx, ly] = lastPoint.split(',');
                    return (
                      <circle
                        cx={lx}
                        cy={ly}
                        r="3.5"
                        fill={isPriceDown ? "#10b981" : isPriceUp ? "#ef4444" : "#2563eb"}
                        className="animate-ping"
                      />
                    );
                  })()}
                </svg>
                <button
                  onClick={() => setShowHistoryModal(true)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                  title={t.priceHistoryTitle}
                >
                  <History className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <span className="text-xs text-gray-400 dark:text-zinc-600 italic">No logs</span>
            )}
          </div>
        </div>

        {/* Pricing & Buying Action Footer */}
        <div className="mt-5 pt-3 border-t border-gray-100 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            {oldPrice && oldPrice !== price && (
              <span className="text-xs text-gray-400 dark:text-zinc-500 line-through">
                ${oldPrice}
              </span>
            )}
            <span className="text-2xl font-black text-gray-900 dark:text-zinc-50 tracking-tight">
              ${price}
            </span>
          </div>

          {/* Quick Buy Interaction */}
          <div className="flex-1 max-w-[130px]">
            <AnimatePresence mode="wait">
              {showNameInput ? (
                <motion.form
                  key="buyer-form"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onSubmit={handleConfirmBuy}
                  className="flex flex-col gap-1 w-full absolute bottom-4 right-4 z-10 bg-white dark:bg-zinc-800 p-3 rounded-xl border border-gray-200 dark:border-zinc-700 shadow-xl max-w-[200px]"
                >
                  <label className="text-[10px] font-bold text-gray-500 dark:text-zinc-400">
                    {t.customerNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Sardorbek"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full text-xs px-2 py-1 border border-gray-200 dark:border-zinc-700 rounded bg-gray-50 dark:bg-zinc-900 text-gray-800 dark:text-zinc-200 outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <div className="flex gap-1.5 mt-1">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-[10px] py-1 rounded font-bold transition-all"
                    >
                      Ok
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNameInput(false)}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-gray-700 dark:text-zinc-300 text-[10px] py-1 rounded transition-all"
                    >
                      {t.cancel}
                    </button>
                  </div>
                </motion.form>
              ) : isPurchased ? (
                <motion.button
                  key="purchased-btn"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/10"
                  disabled
                >
                  <Check className="w-4 h-4" />
                  <span>Sotildi!</span>
                </motion.button>
              ) : (
                <motion.button
                  key="buy-btn"
                  whileHover={stock > 0 ? { scale: 1.02 } : {}}
                  whileTap={stock > 0 ? { scale: 0.98 } : {}}
                  onClick={handleBuyClick}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md ${
                    stock > 0
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/10 cursor-pointer'
                      : 'bg-gray-100 dark:bg-zinc-800 text-gray-400 dark:text-zinc-600 cursor-not-allowed shadow-none'
                  }`}
                  disabled={stock <= 0}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{stock > 0 ? t.buyNow : t.outOfStock}</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Detailed Price History Graph Modal */}
      <AnimatePresence>
        {showHistoryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 max-w-md w-full shadow-2xl relative"
            >
              <h4 className="text-lg font-bold text-gray-900 dark:text-zinc-50 flex items-center gap-2 mb-4">
                <History className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>{name} - {t.priceHistoryTitle}</span>
              </h4>

              {/* Main SVG Chart with grids */}
              <div className="h-44 bg-gray-50 dark:bg-zinc-950/60 rounded-xl border border-gray-100 dark:border-zinc-800/80 p-4 relative flex flex-col justify-between">
                {/* Horizontal gridlines */}
                <div className="absolute inset-x-0 inset-y-4 flex flex-col justify-between pointer-events-none opacity-20">
                  <div className="border-t border-dashed border-gray-400 dark:border-zinc-600 w-full" />
                  <div className="border-t border-dashed border-gray-400 dark:border-zinc-600 w-full" />
                  <div className="border-t border-dashed border-gray-400 dark:border-zinc-600 w-full" />
                </div>

                {/* SVG Polyline Chart inside modal */}
                <div className="w-full h-28 relative mt-1">
                  {priceHistory && priceHistory.length >= 2 && (
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 350 100">
                      {/* Drawing graph */}
                      {(() => {
                        const prices = priceHistory.map(h => h.price);
                        const minPrice = Math.min(...prices);
                        const maxPrice = Math.max(...prices);
                        const priceRange = maxPrice - minPrice || 1;

                        const width = 350;
                        const height = 100;
                        const padding = 6;

                        const pointsStr = prices.map((p, idx) => {
                          const x = (idx / (prices.length - 1)) * (width - padding * 2) + padding;
                          const y = height - ((p - minPrice) / priceRange) * (height - padding * 2) - padding;
                          return `${x},${y}`;
                        }).join(' ');

                        return (
                          <>
                            {/* Area under line */}
                            <path
                              d={`M ${padding},100 L ${pointsStr} L ${width - padding},100 Z`}
                              fill={isPriceDown ? "url(#grad-green)" : isPriceUp ? "url(#grad-red)" : "url(#grad-blue)"}
                              opacity="0.15"
                            />
                            {/* Gradients */}
                            <defs>
                              <linearGradient id="grad-green" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#10b981" />
                                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                              </linearGradient>
                              <linearGradient id="grad-red" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#ef4444" />
                                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                              </linearGradient>
                              <linearGradient id="grad-blue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#2563eb" />
                                <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                              </linearGradient>
                            </defs>
                            {/* Line */}
                            <polyline
                              fill="none"
                              stroke={isPriceDown ? "#10b981" : isPriceUp ? "#ef4444" : "#2563eb"}
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={pointsStr}
                            />
                            {/* Circles on dots */}
                            {prices.map((p, idx) => {
                              const x = (idx / (prices.length - 1)) * (width - padding * 2) + padding;
                              const y = height - ((p - minPrice) / priceRange) * (height - padding * 2) - padding;
                              return (
                                <g key={idx} className="group/dot">
                                  <circle
                                    cx={x}
                                    cy={y}
                                    r="4"
                                    fill={isPriceDown ? "#10b981" : isPriceUp ? "#ef4444" : "#2563eb"}
                                    className="stroke-white dark:stroke-zinc-900"
                                    strokeWidth="1.5"
                                  />
                                </g>
                              );
                            })}
                          </>
                        );
                      })()}
                    </svg>
                  )}
                </div>

                {/* Min/Max indicators */}
                <div className="flex justify-between text-[10px] font-mono text-gray-400 dark:text-zinc-500 mt-2">
                  <span>{priceHistory[0]?.date}</span>
                  <span>{priceHistory[priceHistory.length - 1]?.date}</span>
                </div>
              </div>

              {/* Table of historic updates */}
              <div className="mt-4 max-h-36 overflow-y-auto border border-gray-100 dark:border-zinc-800 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-zinc-800/80 border-b border-gray-100 dark:border-zinc-800 text-gray-500 dark:text-zinc-400 font-bold">
                      <th className="p-2 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Sana (Date)
                      </th>
                      <th className="p-2 text-right">Narxi (Price)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...priceHistory].reverse().map((log, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-50 dark:border-zinc-800/50 hover:bg-gray-50/50 dark:hover:bg-zinc-800/30 text-gray-700 dark:text-zinc-300 transition-colors"
                      >
                        <td className="p-2 font-mono">{log.date}</td>
                        <td className="p-2 text-right font-bold">${log.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="px-4 py-2 bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 rounded-xl text-xs font-semibold transition-colors"
                >
                  Yopish
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
