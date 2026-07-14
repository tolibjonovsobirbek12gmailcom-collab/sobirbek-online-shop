import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User as UserIcon, ShieldAlert, KeyRound, ShoppingBag, UserCheck, Sparkles, AlertCircle } from 'lucide-react';
import { Language, TranslationDictionary, User } from '../types';

interface AuthScreenProps {
  currentLanguage: Language;
  t: TranslationDictionary;
  onAuthSuccess: (user: User) => void;
  isDarkMode: boolean;
}

export default function AuthScreen({ currentLanguage, t, onAuthSuccess, isDarkMode }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [adminKey, setAdminKey] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Helper to load users from localStorage
  const getRegisteredUsers = (): any[] => {
    const saved = localStorage.getItem('sobirbek_shop_registered_users');
    let users = saved ? JSON.parse(saved) : null;
    if (!users) {
      // Seed an initial demo admin account
      users = [
        { id: 'usr-1', email: 'sobirbek@shop.uz', password: 'admin', name: 'Sobirbek', role: 'admin' },
        { id: 'usr-2', email: 'mijoz@shop.uz', password: '123', name: 'ism', role: 'customer' }
      ];
      localStorage.setItem('sobirbek_shop_registered_users', JSON.stringify(users));
    } else {
      // Migrate "Tolib" to "ism" if present to avoid login issues for existing localStorage
      let migrated = false;
      users = users.map((u: any) => {
        if (u.name === 'Tolib' && u.password === '123') {
          migrated = true;
          return { ...u, name: 'ism' };
        }
        return u;
      });
      if (migrated) {
        localStorage.setItem('sobirbek_shop_registered_users', JSON.stringify(users));
      }
    }
    return users;
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const users = getRegisteredUsers();

    if (isLogin) {
      // Login Logic (Check both name or email for compatibility)
      const foundUser = users.find(u => 
        (u.name.toLowerCase() === name.trim().toLowerCase() || u.email.toLowerCase() === name.trim().toLowerCase()) && 
        u.password === password
      );
      if (foundUser) {
        onAuthSuccess({
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email || `${foundUser.name.toLowerCase()}@shop.uz`,
          role: foundUser.role as 'customer' | 'admin'
        });
      } else {
        setErrorMessage(t.invalidCredentials);
      }
    } else {
      // Register Logic
      if (!name.trim() || !password) {
        setErrorMessage(t.validationFields || "Iltimos, barcha maydonlarni to'ldiring");
        return;
      }

      const nameExists = users.some(u => u.name.toLowerCase() === name.trim().toLowerCase());
      if (nameExists) {
        setErrorMessage(t.userRegistered);
        return;
      }

      // Check admin key
      if (role === 'admin') {
        if (adminKey !== 'admin123') {
          setErrorMessage(t.wrongAdminKey);
          return;
        }
      }

      // Register new user
      const newUser = {
        id: `usr-${Date.now()}`,
        email: `${name.trim().toLowerCase()}@shop.uz`,
        password: password,
        name: name.trim(),
        role: role
      };

      const updatedUsers = [...users, newUser];
      localStorage.setItem('sobirbek_shop_registered_users', JSON.stringify(updatedUsers));

      setSuccessMessage(t.successRegistered);
      setIsLogin(true);
      // Clean up fields
      setAdminKey('');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-850 rounded-2xl shadow-xl overflow-hidden p-6 sm:p-8 relative"
      >
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
        
        {/* Brand Header */}
        <div className="text-center mb-6">
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-2xl mx-auto shadow-md shadow-blue-500/20 mb-3"
          >
            S
          </motion.div>
          <h2 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-zinc-50 uppercase">
            {t.appName}
          </h2>
          <p className="text-xs text-gray-400 dark:text-zinc-500 mt-1 max-w-xs mx-auto">
            {isLogin ? t.loginTitle : t.registerTitle}
          </p>
        </div>

        {/* Info alerts */}
        <AnimatePresence mode="wait">
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/40 rounded-xl text-xs font-semibold flex items-center gap-2 mb-4"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMessage}</span>
            </motion.div>
          )}

          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-xs font-semibold flex items-center gap-2 mb-4"
            >
              <UserCheck className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{successMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {isLogin && (
          <div className="mb-4 p-2.5 bg-gray-50 dark:bg-zinc-950/40 border border-gray-200/50 dark:border-zinc-800/60 rounded-xl text-[11px] text-gray-500 dark:text-zinc-400">
            🛍️ <strong className="text-gray-800 dark:text-zinc-200">Mijoz (Buyer):</strong> ism (Parol: 123)
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          
          {/* Name/Username Field (Always rendered) */}
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1.5">
              {t.usernameLabel}
            </label>
            <div className="relative flex items-center bg-gray-50 dark:bg-zinc-950 px-3 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-800">
              <UserIcon className="w-4 h-4 text-gray-400 mr-2.5 shrink-0" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sobirbek"
                className="w-full bg-transparent text-xs text-gray-800 dark:text-zinc-100 placeholder-gray-400 outline-none"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1.5">
              {t.passwordLabel}
            </label>
            <div className="relative flex items-center bg-gray-50 dark:bg-zinc-950 px-3 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-800">
              <Lock className="w-4 h-4 text-gray-400 mr-2.5 shrink-0" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent text-xs text-gray-800 dark:text-zinc-100 placeholder-gray-400 outline-none"
              />
            </div>
          </div>

          {/* Role selection & Admin verification key (Only for Register) */}
          <AnimatePresence>
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1.5">
                    {t.roleLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('customer')}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-1.5 ${
                        role === 'customer'
                          ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                          : 'bg-gray-50 dark:bg-zinc-950 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-900'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{t.roleCustomer.split(' ')[0]}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('admin')}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-1.5 ${
                        role === 'admin'
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                          : 'bg-gray-50 dark:bg-zinc-950 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-900'
                      }`}
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{t.roleAdmin.split(' ')[0]}</span>
                    </button>
                  </div>
                </div>

                {role === 'admin' && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-150 dark:border-indigo-900/40 rounded-xl"
                  >
                    <label className="block text-xs font-black text-indigo-900 dark:text-indigo-400 mb-1 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>{t.adminKeyLabel}</span>
                    </label>
                    <input
                      type="password"
                      required={role === 'admin'}
                      value={adminKey}
                      onChange={(e) => setAdminKey(e.target.value)}
                      placeholder={t.adminKeyPlaceholder}
                      className="w-full text-xs px-3 py-2 border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 outline-none rounded-lg focus:ring-1 focus:ring-indigo-500"
                    />
                    <span className="block text-[9px] text-indigo-500 mt-1 leading-none font-mono">
                      🔑 {t.adminKeyHint}
                    </span>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action button */}
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/15 mt-2 cursor-pointer"
          >
            <span>{isLogin ? t.loginBtn : t.registerBtn}</span>
          </button>
        </form>

        {/* Toggle link */}
        <div className="text-center mt-5 border-t border-gray-100 dark:border-zinc-800/80 pt-4">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setErrorMessage(null);
              setSuccessMessage(null);
            }}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline transition-all cursor-pointer"
          >
            {isLogin ? t.noAccountText : t.haveAccountText}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
