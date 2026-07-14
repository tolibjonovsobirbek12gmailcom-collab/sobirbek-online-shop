export type Language = 'uz' | 'ru' | 'en';

export interface PriceRecord {
  date: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  category: string; // 'phones' | 'laptops' | 'audio' | 'wearables'
  price: number;
  oldPrice?: number; // to calculate fluctuations easily
  priceHistory: PriceRecord[];
  description: {
    uz: string;
    ru: string;
    en: string;
  };
  image: string;
  rating: number;
  stock: number;
  salesCount: number;
}

export interface SalesNotification {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  price: number;
  timestamp: string; // ISO String
}

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  store: string;
  admin: string;
  all: string;
  phones: string;
  laptops: string;
  audio: string;
  wearables: string;
  searchPlaceholder: string;
  priceLabel: string;
  buyNow: string;
  outOfStock: string;
  soldCount: string;
  priceTrend: string;
  priceUp: string;
  priceDown: string;
  priceStable: string;
  notificationsTitle: string;
  noNotifications: string;
  addProductTitle: string;
  productNameInput: string;
  categorySelect: string;
  priceInput: string;
  stockInput: string;
  descUzInput: string;
  descRuInput: string;
  descEnInput: string;
  imageUrlInput: string;
  submitAdd: string;
  deleteProduct: string;
  editPrice: string;
  updatePriceBtn: string;
  priceHistoryTitle: string;
  salesLogTitle: string;
  clearAll: string;
  simulatePurchase: string;
  successAdded: string;
  successDeleted: string;
  successPriceUpdated: string;
  successPurchased: string;
  validationFields: string;
  currentPrice: string;
  newPrice: string;
  cancel: string;
  customerNameLabel: string;
  notificationText: string;
  loginTitle: string;
  registerTitle: string;
  emailLabel: string;
  usernameLabel: string;
  passwordLabel: string;
  roleLabel: string;
  roleCustomer: string;
  roleAdmin: string;
  adminKeyLabel: string;
  adminKeyPlaceholder: string;
  adminKeyHint: string;
  loginBtn: string;
  registerBtn: string;
  noAccountText: string;
  haveAccountText: string;
  logoutBtn: string;
  invalidCredentials: string;
  successRegistered: string;
  wrongAdminKey: string;
  welcomeBack: string;
  userRegistered: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}
