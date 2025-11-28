
import { CategoryDefinition, Product, UserRole, PrintableLogo } from './types';

export const DEFAULT_CATEGORIES: CategoryDefinition[] = [
  { 
    id: 'Dental Tools', 
    name: { en: 'Dental Tools', ar: 'أدوات الأسنان' },
    subcategories: [] 
  },
  { 
    id: 'Pharmacy Tools', 
    name: { en: 'Pharmacy Tools', ar: 'أدوات الصيدلة' },
    subcategories: []
  },
  { 
    id: 'Lab Coats & Scrubs', 
    name: { en: 'Lab Coats & Scrubs', ar: 'البالطو والسكراب' },
    subcategories: []
  },
  {
    id: 'Engineering Tools',
    name: { en: 'Engineering Tools', ar: 'أدوات هندسية' },
    subcategories: [
      { id: 'civil', name: { en: 'Civil Engineering', ar: 'هندسة مدني' } },
      { id: 'architecture', name: { en: 'Architecture', ar: 'هندسة عمارة' } },
      { id: 'mechatronics', name: { en: 'Mechatronics', ar: 'ميكاترونكس' } },
      { id: 'telecom', name: { en: 'Electronics & Telecom', ar: 'اتصالات وإلكترونيات' } }
    ]
  },
  {
    id: 'Nursing Supplies',
    name: { en: 'Nursing Supplies', ar: 'مستلزمات التمريض' },
    subcategories: []
  },
  {
    id: 'Physical Therapy',
    name: { en: 'Physical Therapy', ar: 'العلاج الطبيعي' },
    subcategories: []
  }
];

export const INITIAL_LOGOS: PrintableLogo[] = [
  { id: 'l1', name: 'Tooth Icon', url: 'https://cdn-icons-png.flaticon.com/512/2905/2905891.png' },
  { id: 'l2', name: 'Caduceus', url: 'https://cdn-icons-png.flaticon.com/512/4006/4006185.png' },
  { id: 'l3', name: 'Faculty Eagle', url: 'https://cdn-icons-png.flaticon.com/512/2883/2883226.png' },
];

export const PRINTING_PRICES = {
  NAME: 50,
  LOGO: 50
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'High-Speed Handpiece',
    price: 1200,
    buyPrice: 800,
    category: 'Dental Tools',
    description: 'Premium turbine handpiece with LED light.',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'p2',
    name: 'Dental Scaler Kit',
    price: 450,
    buyPrice: 200,
    category: 'Dental Tools',
    description: 'Professional ultrasonic scaler tips set.',
    image: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'p-wax',
    name: 'Wax Carving Blocks (Blue)',
    price: 80,
    buyPrice: 40,
    category: 'Dental Tools',
    description: 'Pack of 10 blue wax fingers for dental anatomy carving.',
    keywords: 'wax cavuo, واكس كافيو, صابون, نحت, ازرق, blue, carving', 
    image: 'https://m.media-amazon.com/images/I/51n+W+4+lUL._AC_UF1000,1000_QL80_.jpg' 
  },
  {
    id: 'p3',
    name: 'Digital Thermometer',
    price: 150,
    buyPrice: 80,
    category: 'Pharmacy Tools',
    description: 'Fast reading digital thermometer.',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'p4',
    name: 'Classic Lab Coat',
    price: 300,
    buyPrice: 150,
    category: 'Lab Coats & Scrubs',
    description: 'Base Model for Customization.',
    image: 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'p5',
    name: 'T-Square 80cm',
    price: 120,
    buyPrice: 80,
    category: 'Engineering Tools',
    subcategory: 'architecture',
    description: 'Professional acrylic T-Square for drafting.',
    image: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'p6',
    name: 'Digital Multimeter',
    price: 350,
    buyPrice: 200,
    category: 'Engineering Tools',
    subcategory: 'telecom',
    description: 'Advanced multimeter for electronics.',
    image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'p7',
    name: 'Stethoscope Lite',
    price: 250,
    buyPrice: 150,
    category: 'Nursing Supplies',
    description: 'Lightweight stethoscope for nurses.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'p8',
    name: 'Resistance Bands Set',
    price: 200,
    buyPrice: 100,
    category: 'Physical Therapy',
    description: 'Set of 5 latex resistance bands.',
    image: 'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'st1',
    name: 'Premium Notebook A4',
    price: 85,
    buyPrice: 40,
    category: 'Stationery',
    description: 'High quality paper, 200 pages.',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'st2',
    name: 'Pastel Highlighters Set',
    price: 60,
    buyPrice: 30,
    category: 'Stationery',
    description: 'Pack of 6 soft pastel colors.',
    image: 'https://images.unsplash.com/photo-1518640027989-a30d5d7e498e?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'st3',
    name: 'Sticky Notes Neon',
    price: 25,
    buyPrice: 10,
    category: 'Stationery',
    description: '4 Colors pad.',
    image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'st4',
    name: 'Uni-Ball Gel Pen',
    price: 20,
    buyPrice: 12,
    category: 'Stationery',
    description: 'Smooth writing black gel pen.',
    image: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'st5',
    name: 'Study Planner',
    price: 45,
    buyPrice: 20,
    category: 'Stationery',
    description: 'Organize your tasks efficiently.',
    image: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=300&q=80'
  }
];

export const CREDENTIALS = {
  [UserRole.ADMIN]: { user: 'admin', pass: 'ahmed472005' },
};

export const DEFAULT_SETTINGS = {
  contactPhone: '+20 123 456 7890',
  paymentNumber: '01223547913',
  instapayNumber: '01223547913',
  logoUrl: '',
  telegramBotToken: '8521221792:AAEVmlhznqQHjzbimIk1_0IyhKKPOVP9GhI',
  telegramChatId: '5364604628, 1978060471',
  founderImageUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
};