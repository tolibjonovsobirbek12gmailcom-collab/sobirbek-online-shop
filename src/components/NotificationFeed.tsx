import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Trash2, Sparkles, ShoppingBag, Clock, AlertTriangle } from 'lucide-react';
import { SalesNotification, TranslationDictionary } from '../types';

interface NotificationFeedProps {
  notifications: SalesNotification[];
  onClearAll: () => void;
  onSimulate: () => void;
  t: TranslationDictionary;
}

export default function NotificationFeed({
  notifications,
  onClearAll,
  onSimulate,
  t
}: NotificationFeedProps) {
  
  // Format dynamic time difference helper
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm h-full flex flex-col justify-between" id="notifications-sidebar">
      <div>
        <div className="flex items-center justify-between border-b border-gray-150 dark:border-zinc-800/80 pb-3 mb-3">
          <div className="flex items-center gap-1.5">
            <div className="relative">
              <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-pulse" />
              {notifications.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
              )}
            </div>
            <h3 className="font-bold text-gray-900 dark:text-zinc-100 text-xs uppercase tracking-wider">
              {t.notificationsTitle}
            </h3>
          </div>
          <div className="flex items-center gap-1">
            {notifications.length > 0 && (
              <button
                onClick={onClearAll}
                className="p-1 hover:bg-red-50 dark:hover:bg-red-950/25 text-gray-400 hover:text-red-500 rounded transition-colors"
                title={t.clearAll}
                id="clear-notifications-btn"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={onSimulate}
              className="px-2 py-1 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded text-[10px] font-bold transition-all flex items-center gap-1"
              title={t.simulatePurchase}
              id="simulate-purchase-btn"
            >
              <Sparkles className="w-3 h-3" />
              <span>{t.simulatePurchase}</span>
            </button>
          </div>
        </div>

        <div className="max-h-[380px] overflow-y-auto space-y-2 pr-1">
          <AnimatePresence initial={false}>
            {notifications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-8 px-3 border border-dashed border-gray-200 dark:border-zinc-800 rounded-lg"
              >
                <ShoppingBag className="w-6 h-6 text-gray-300 dark:text-zinc-700 mx-auto mb-2" />
                <p className="text-[11px] text-gray-400 dark:text-zinc-500 max-w-[180px] mx-auto leading-normal">
                  {t.noNotifications}
                </p>
              </motion.div>
            ) : (
              notifications.map((notif) => (
                <motion.div
                  key={notif.id}
                  layout
                  initial={{ opacity: 0, x: -10, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  exit={{ opacity: 0, x: 10, height: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className="bg-gray-50/70 dark:bg-zinc-950/40 border border-gray-150 dark:border-zinc-800/60 p-2.5 rounded-lg flex items-start gap-2.5 hover:border-blue-100 dark:hover:border-blue-950/50 transition-colors"
                >
                  <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 p-1.5 rounded mt-0.5 shrink-0">
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-bold text-gray-900 dark:text-zinc-100 truncate">
                        {notif.customerName}
                      </span>
                      <span className="text-[9px] font-mono text-gray-400 dark:text-zinc-500 flex items-center gap-0.5 shrink-0">
                        <Clock className="w-3 h-3" />
                        {formatTime(notif.timestamp)}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                      {t.notificationText} <span className="font-semibold text-blue-600 dark:text-blue-400">{notif.productName}</span>
                    </p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-[11px] font-black text-gray-900 dark:text-zinc-100">
                        ${notif.price}
                      </span>
                      <span className="text-[8px] px-1 py-0.2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 font-bold rounded">
                        SOTILDI
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Warning alerting panel based on Design HTML */}
      <div className="bg-red-50 dark:bg-red-950/15 p-2.5 rounded border border-red-100 dark:border-red-900/30 mt-3.5 flex gap-2">
        <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5 animate-bounce" />
        <div className="flex-1">
          <p className="text-[9px] text-red-600 dark:text-red-400 font-black uppercase tracking-wider leading-none mb-1">
            DIQQAT! / WARNING!
          </p>
          <p className="text-[10px] text-red-800 dark:text-red-300 leading-tight">
            Narxlar o'zgarishini kuzatib boring. Mahsulotlar narxi bozordagi holatga qarab yangilanadi.
          </p>
        </div>
      </div>

      {notifications.length > 0 && (
        <div className="border-t border-gray-150 dark:border-zinc-850 pt-2.5 mt-3 flex items-center justify-between text-[10px] text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider">
          <span>JAMI SAVDOLAR:</span>
          <span className="font-mono font-black text-gray-700 dark:text-zinc-300">
            {notifications.length} TA
          </span>
        </div>
      )}
    </div>
  );
}

