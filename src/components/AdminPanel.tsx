import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Edit2, Check, X, ShieldAlert, Package, CircleDollarSign, BarChart3, Languages, Sparkles, Zap } from 'lucide-react';
import { Product, TranslationDictionary, Language } from '../types';

const DEMO_PRODUCTS = [
  {
    name: 'iPhone 15 Pro Max',
    category: 'phones',
    price: '1199',
    stock: '12',
    descUz: 'A17 Pro chipiga ega, titan korpusli va 5x optik yaqinlashtiruvchi kamerali eng kuchli smartfon.',
    descRu: 'Самый мощный смартфон с чипом A17 Pro, титановым корпусом и камерой с 5-кратным оптическим зумом.',
    descEn: 'The most powerful smartphone featuring the A17 Pro chip, titanium design, and a 5x optical zoom camera.',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'MacBook Pro M3 Max',
    category: 'laptops',
    price: '2499',
    stock: '6',
    descUz: 'Dasturchilar va dizaynerlar uchun eng ilg\'or noutbuk. Kuchli sovutish tizimi va Liquid Retina XDR displeyi.',
    descRu: 'Самый передовой ноутбук для программистов и дизайнеров. Мощная система охлаждения и дисплей Liquid Retina XDR.',
    descEn: 'The ultimate laptop for developers and designers. Features powerful cooling and a Liquid Retina XDR display.',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'AirPods Pro 2 USB-C',
    category: 'audio',
    price: '249',
    stock: '25',
    descUz: 'Faol shovqinni bekor qiluvchi va moslashuvchan audio xususiyatlariga ega simsiz quloqchinlar.',
    descRu: 'Беспроводные наушники с активным шумоподавлением и адаптивным звуком.',
    descEn: 'Wireless earbuds featuring Active Noise Cancellation and Adaptive Audio technology.',
    image: 'https://images.unsplash.com/photo-1588449668338-d13417f16af7?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Apple Watch Ultra 2',
    category: 'wearables',
    price: '799',
    stock: '8',
    descUz: 'Ekstremal sport va sarguzashtlar uchun mo\'ljallangan, juda chidamli va eng yorqin ekranli aqlli soat.',
    descRu: 'Прочные умные часы с самым ярким дисплеем, созданные для экстремального спорта и приключений.',
    descEn: 'Highly durable smartwatch with the brightest display, designed for extreme sports and outdoor adventures.',
    image: 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Samsung S24 Ultra',
    category: 'phones',
    price: '1299',
    stock: '15',
    descUz: 'Galaxy AI sun\'iy intellekt tizimi va o\'rnatilgan S Pen qalamchasi bilan jihozlangan flagman smartfon.',
    descRu: 'Флагманский смартфон со встроенным ИИ Galaxy AI и стилусом S Pen.',
    descEn: 'Flagship smartphone featuring built-in Galaxy AI and integrated S Pen stylus.',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Sony WH-1000XM5',
    category: 'audio',
    price: '399',
    stock: '18',
    descUz: 'Bozorda eng yaxshi shovqinni to\'suvchi tizimga ega premium simsiz quloqchinlar.',
    descRu: 'Премиальные беспроводные наушники с лучшей на рынке системой шумоподавления.',
    descEn: 'Premium wireless over-ear headphones with industry-leading noise cancellation.',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'ASUS ROG G14',
    category: 'laptops',
    price: '1599',
    stock: '5',
    descUz: 'Geymerlar uchun juda ixcham va o\'ta kuchli o\'yin noutbuki. AMD Ryzen 9 va RTX 4070 grafik kartasi.',
    descRu: 'Компактный и невероятно мощный игровой ноутбук. Процессор AMD Ryzen 9 и графика RTX 4070.',
    descEn: 'Compact and extremely powerful gaming laptop. Features AMD Ryzen 9 and RTX 4070 graphics.',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80'
  }
];


interface AdminPanelProps {
  products: Product[];
  currentLanguage: Language;
  t: TranslationDictionary;
  onAddProduct: (product: Omit<Product, 'id' | 'priceHistory' | 'salesCount' | 'rating'>) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdatePrice: (productId: string, newPrice: number) => void;
  successMessage: string | null;
  errorMessage: string | null;
}

export default function AdminPanel({
  products,
  currentLanguage,
  t,
  onAddProduct,
  onDeleteProduct,
  onUpdatePrice,
  successMessage,
  errorMessage
}: AdminPanelProps) {
  // Add Product Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('phones');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [descUz, setDescUz] = useState('');
  const [descRu, setDescRu] = useState('');
  const [descEn, setDescEn] = useState('');
  const [image, setImage] = useState('');

  // Edit Price State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [newPriceVal, setNewPriceVal] = useState('');

  const handleAutofill = () => {
    const randomIndex = Math.floor(Math.random() * DEMO_PRODUCTS.length);
    const demo = DEMO_PRODUCTS[randomIndex];
    setName(demo.name);
    setCategory(demo.category);
    setPrice(demo.price);
    setStock(demo.stock);
    setDescUz(demo.descUz);
    setDescRu(demo.descRu);
    setDescEn(demo.descEn);
    setImage(demo.image);
  };

  const handleQuickAdd = () => {
    const randomIndex = Math.floor(Math.random() * DEMO_PRODUCTS.length);
    const demo = DEMO_PRODUCTS[randomIndex];
    onAddProduct({
      name: demo.name,
      category: demo.category as any,
      price: parseFloat(demo.price),
      oldPrice: parseFloat(demo.price),
      stock: parseInt(demo.stock),
      description: {
        uz: demo.descUz,
        ru: demo.descRu,
        en: demo.descEn
      },
      image: demo.image
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !stock) {
      alert(t.validationFields);
      return;
    }

    // Default high-quality tech placeholder images if none provided
    let finalImage = image.trim();
    if (!finalImage) {
      if (category === 'phones') finalImage = 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&auto=format&fit=crop&q=80';
      else if (category === 'laptops') finalImage = 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80';
      else if (category === 'audio') finalImage = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80';
      else finalImage = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';
    }

    let finalDescUz = descUz.trim();
    let finalDescRu = descRu.trim();
    let finalDescEn = descEn.trim();

    const fallbackUz = "Yangi yuqori sifatli mahsulot, so'nggi texnologiyalar asosida ishlab chiqarilgan.";
    const fallbackRu = "Новый высококачественный продукт, созданный по последнему слову техники.";
    const fallbackEn = "New high-quality product, designed using the latest technology.";

    if (!finalDescUz && !finalDescRu && !finalDescEn) {
      finalDescUz = fallbackUz;
      finalDescRu = fallbackRu;
      finalDescEn = fallbackEn;
    } else {
      const anyDesc = finalDescUz || finalDescRu || finalDescEn;
      if (!finalDescUz) finalDescUz = anyDesc;
      if (!finalDescRu) finalDescRu = anyDesc;
      if (!finalDescEn) finalDescEn = anyDesc;
    }

    onAddProduct({
      name,
      category,
      price: parseFloat(price),
      oldPrice: parseFloat(price),
      stock: parseInt(stock),
      description: {
        uz: finalDescUz,
        ru: finalDescRu,
        en: finalDescEn
      },
      image: finalImage
    });

    // Reset Form
    setName('');
    setCategory('phones');
    setPrice('');
    setStock('');
    setDescUz('');
    setDescRu('');
    setDescEn('');
    setImage('');
  };

  const handleEditPriceStart = (prod: Product) => {
    setEditingProductId(prod.id);
    setNewPriceVal(prod.price.toString());
  };

  const handleEditPriceSave = (productId: string) => {
    const val = parseFloat(newPriceVal);
    if (!isNaN(val) && val > 0) {
      onUpdatePrice(productId, val);
      setEditingProductId(null);
      setNewPriceVal('');
    } else {
      alert(t.validationFields);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto" id="admin-panel">
      
      {/* Alert Messages banner */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60 rounded-xl text-xs font-bold flex items-center gap-2"
          >
            <span>✓ {successMessage}</span>
          </motion.div>
        )}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-4 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 rounded-xl text-xs font-bold flex items-center gap-2"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Add Product Form */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-150 dark:border-zinc-800 pb-3 mb-5">
              <h3 className="text-xs font-black text-gray-900 dark:text-zinc-50 flex items-center gap-1.5 uppercase tracking-wider">
                <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{t.addProductTitle}</span>
              </h3>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleAutofill}
                  className="px-2 py-1 text-[10px] font-black bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/40 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all flex items-center gap-1 cursor-pointer"
                  title="Formani tasodifiy ma'lumotlar bilan to'ldirish"
                >
                  <Zap className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                  <span>TO'LDIRISH</span>
                </button>
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="px-2 py-1 text-[10px] font-black bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/40 rounded hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-all flex items-center gap-1 cursor-pointer"
                  title="Do'konga tasodifiy mahsulotni darhol qo'shish"
                >
                  <Sparkles className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span>DEMO QO'SHISH</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1.5">{t.productNameInput}</label>
                <input
                  id="admin-input-name"
                  type="text"
                  required
                  placeholder="iPhone 15 Pro Max, MacBook, vb."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 border border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Category & Price & Stock */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1.5">{t.categorySelect}</label>
                  <select
                    id="admin-select-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs px-2.5 py-2.5 border border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="phones">{t.phones}</option>
                    <option value="laptops">{t.laptops}</option>
                    <option value="audio">{t.audio}</option>
                    <option value="wearables">{t.wearables}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1.5">{t.priceInput}</label>
                  <input
                    id="admin-input-price"
                    type="number"
                    min="1"
                    required
                    placeholder="999"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 border border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1.5">{t.stockInput}</label>
                  <input
                    id="admin-input-stock"
                    type="number"
                    min="1"
                    required
                    placeholder="10"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 border border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Descriptions in 3 Languages */}
              <div className="space-y-3.5 border-t border-gray-100 dark:border-zinc-800 pt-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <Languages className="w-4 h-4" />
                  <span>Koʻp tillilik tavsifi (Descriptions)</span>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 dark:text-zinc-500 mb-1">{t.descUzInput} (Ixtiyoriy)</label>
                  <textarea
                    id="admin-input-desc-uz"
                    rows={2}
                    placeholder="O'zbekcha tavsif..."
                    value={descUz}
                    onChange={(e) => setDescUz(e.target.value)}
                    className="w-full text-xs px-3.5 py-2 border border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 dark:text-zinc-500 mb-1">{t.descRuInput} (Ixtiyoriy)</label>
                  <textarea
                    id="admin-input-desc-ru"
                    rows={2}
                    placeholder="Описание на русском..."
                    value={descRu}
                    onChange={(e) => setDescRu(e.target.value)}
                    className="w-full text-xs px-3.5 py-2 border border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 dark:text-zinc-500 mb-1">{t.descEnInput} (Ixtiyoriy)</label>
                  <textarea
                    id="admin-input-desc-en"
                    rows={2}
                    placeholder="English description..."
                    value={descEn}
                    onChange={(e) => setDescEn(e.target.value)}
                    className="w-full text-xs px-3.5 py-2 border border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1.5">{t.imageUrlInput} (Ixtiyoriy)</label>
                <input
                  id="admin-input-image"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 border border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Submit btn */}
              <button
                id="admin-add-product-submit"
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/10 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.submitAdd}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Product Catalog List & Live Price Updates */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 dark:text-zinc-50 flex items-center gap-2 border-b border-gray-100 dark:border-zinc-800 pb-3 mb-5">
              <Package className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Mahsulotlarni Boshqarish & Narxlarni Sozlash</span>
            </h3>

            {/* Catalog list table */}
            <div className="overflow-x-auto border border-gray-100 dark:border-zinc-800/80 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-zinc-800/60 border-b border-gray-100 dark:border-zinc-800/80 text-gray-500 dark:text-zinc-400 font-bold">
                    <th className="p-3">Mahsulot nomi (Name)</th>
                    <th className="p-3 text-right">Soni (Stock)</th>
                    <th className="p-3 text-right">Narxi (Price)</th>
                    <th className="p-3 text-center">Harakatlar (Actions)</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr
                      key={prod.id}
                      className="border-b border-gray-50 dark:border-zinc-800/40 hover:bg-gray-50/40 dark:hover:bg-zinc-800/30 text-gray-800 dark:text-zinc-200 transition-colors"
                      id={`admin-product-row-${prod.id}`}
                    >
                      <td className="p-3 font-semibold flex items-center gap-2">
                        <img src={prod.image} className="w-8 h-8 rounded-lg object-cover" alt="" referrerPolicy="no-referrer" />
                        <div>
                          <span>{prod.name}</span>
                          <span className="block text-[10px] text-gray-400 font-normal capitalize">
                            {prod.category}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-right font-mono">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          prod.stock > 3 
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' 
                            : 'bg-rose-50 dark:bg-rose-950/20 text-rose-500'
                        }`}>
                          {prod.stock} ta
                        </span>
                      </td>
                      
                      {/* Price / Edit price cell */}
                      <td className="p-3 text-right font-mono font-bold text-gray-900 dark:text-zinc-100">
                        {editingProductId === prod.id ? (
                          <div className="flex items-center justify-end gap-1.5 max-w-[120px] ml-auto">
                            <span className="text-[10px] text-gray-400">$</span>
                            <input
                              type="number"
                              min="1"
                              className="w-16 px-1.5 py-1 text-xs text-right border border-gray-200 dark:border-zinc-700 rounded bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-50 outline-none"
                              value={newPriceVal}
                              onChange={(e) => setNewPriceVal(e.target.value)}
                            />
                          </div>
                        ) : (
                          <div className="flex flex-col items-end">
                            <span>${prod.price}</span>
                            {prod.oldPrice && prod.oldPrice !== prod.price && (
                              <span className={`text-[9px] font-bold flex items-center gap-0.5 ${
                                prod.price < prod.oldPrice ? 'text-emerald-500' : 'text-rose-500'
                              }`}>
                                {prod.price < prod.oldPrice ? '📉' : '📈'} {Math.round(((prod.price - prod.oldPrice) / prod.oldPrice) * 100)}%
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Actions buttons */}
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-2">
                          {editingProductId === prod.id ? (
                            <>
                              <button
                                onClick={() => handleEditPriceSave(prod.id)}
                                className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 text-emerald-600 dark:text-emerald-400 rounded-lg transition-colors cursor-pointer"
                                title={t.updatePriceBtn}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingProductId(null)}
                                className="p-1.5 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-100 text-gray-400 rounded-lg transition-colors cursor-pointer"
                                title={t.cancel}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleEditPriceStart(prod)}
                                className="p-1.5 bg-indigo-50 dark:bg-indigo-950/20 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                                title={t.editPrice}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onDeleteProduct(prod.id)}
                                className="p-1.5 bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100 text-rose-500 rounded-lg transition-colors cursor-pointer"
                                title={t.deleteProduct}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Price Alert Fluctuations description */}
            <div className="mt-5 p-4 bg-gray-50 dark:bg-zinc-950/30 border border-gray-100 dark:border-zinc-800/60 rounded-xl flex items-start gap-2.5">
              <CircleDollarSign className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-gray-900 dark:text-zinc-50">Narx o'zgarishi qanday ishlaydi?</h4>
                <p className="text-[11px] text-gray-500 dark:text-zinc-400 mt-1 leading-relaxed">
                  Har qanday mahsulot narxini o'zgartirganingizda, tizim ushbu o'zgarishni darhol qayd etadi, 
                  uning narx grafigini yangilaydi va xaridorda narxning oshganini 📈 (qizil) yoki tushganini 📉 (yashil) bildiradi.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
