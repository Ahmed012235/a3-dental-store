
export enum UserRole {
  GUEST = 'GUEST',
  ADMIN = 'ADMIN'
}

export type Category = string;

export interface SubCategoryDefinition {
  id: string;
  name: { en: string; ar: string };
  iconUrl?: string;
}

export interface CategoryDefinition {
  id: string;
  name: { en: string; ar: string };
  iconUrl?: string; 
  subcategories?: SubCategoryDefinition[];
}

export interface PrintableLogo {
  id: string;
  name: string;
  url: string;
}

export interface ScrubConfig {
  type: 'COAT' | 'SCRUB';
  size: string;
  height: string; 
  printedName?: string;
  logoId?: string;
  namePos?: { x: number, y: number };
  logoPos?: { x: number, y: number };
  nameSize?: number;
  logoSize?: number;
  previewImage?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  buyPrice: number;
  category: string;
  subcategory?: string;
  description: string;
  image: string;
  keywords?: string;
}

export interface CartItem extends Product {
  quantity: number;
  scrubConfig?: ScrubConfig;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  studentCode: string;
  address: string;
  items: CartItem[];
  total: number;
  paymentMethod: 'COD' | 'WALLET' | 'INSTAPAY';
  paymentReceipt?: string;
  date: string;
  status: 'PENDING' | 'PRINTED' | 'COMPLETED';
  isFreeShipping: boolean;
}

export interface AppState {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  categories: CategoryDefinition[];
  printableLogos: PrintableLogo[];
  currentUser: UserRole;
  view: 'HOME' | 'CART' | 'LOGIN' | 'ADMIN_DASHBOARD';
  language: 'en' | 'ar';
  settings: {
    contactPhone: string;
    paymentNumber: string;
    instapayNumber: string;
    logoUrl: string;
    telegramBotToken: string;
    telegramChatId: string;
    founderImageUrl: string;
  };
}