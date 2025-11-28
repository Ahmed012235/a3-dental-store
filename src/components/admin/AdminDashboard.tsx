import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Product, Order, CategoryDefinition, PrintableLogo } from '../../types';
import { Printer, Trash2, Edit2, Plus, Send, Eye, X, Upload, Sticker, ChevronRight, Package, Save } from 'lucide-react';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  categories: CategoryDefinition[];
  settings: { contactPhone: string; paymentNumber: string; instapayNumber: string; logoUrl: string; telegramBotToken: string; telegramChatId: string; founderImageUrl: string; };
  onUpdateSettings: (settings: any) => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onAddCategory: (category: CategoryDefinition) => void;
  onDeleteCategory: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: any) => void;
  onDeleteOrder: (id: string) => void;
  printableLogos: PrintableLogo[];
  onAddLogo: (logo: PrintableLogo) => void;
  onDeleteLogo: (id: string) => void;
}

interface ChatMessage { id: string; sender: 'bot' | 'user'; text: React.ReactNode; timestamp: Date; }

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  products, orders, categories, settings, onUpdateSettings, 
  onAddProduct, onUpdateProduct, onDeleteProduct,
  onAddCategory, onDeleteCategory,
  onUpdateOrderStatus, onDeleteOrder,
  printableLogos = [], onAddLogo, onDeleteLogo
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'PRODUCTS' | 'CATEGORIES' | 'ORDERS' | 'SETTINGS' | 'AI_CHAT'>('OVERVIEW');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isEditingMode, setIsEditingMode] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [viewReceiptOrder, setViewReceiptOrder] = useState<Order | null>(null);
  const [newCategory, setNewCategory] = useState({ nameEn: '', nameAr: '', iconUrl: '' });
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [newSubCategory, setNewSubCategory] = useState({ parentId: '', nameEn: '', nameAr: '', iconUrl: '' });
  const [tempSettings, setTempSettings] = useState(settings);
  const [newLogo, setNewLogo] = useState({ name: '', url: '' });
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 'welcome', sender: 'bot', text: 'مرحباً! أنا مساعد A3. كيف يمكنني مساعدتك اليوم؟', timestamp: new Date() }]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width; let height = img.height;
          const MAX_SIZE = 800;
          if (width > height) { if (width > MAX_SIZE) { height *= MAX_SIZE / width; width = MAX_SIZE; } } else { if (height > MAX_SIZE) { width *= MAX_SIZE / height; height = MAX_SIZE; } }
          canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          callback(dataUrl);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const now = new Date();
  let dailyRev = 0, monthlyRev = 0, yearlyRev = 0;
  const salesByDate: Record<string, number> = {};
  orders.forEach(o => {
      const d = new Date(o.date);
      if (d.getFullYear() === now.getFullYear()) {
          yearlyRev += o.total;
          if (d.getMonth() === now.getMonth()) { monthlyRev += o.total; if (d.getDate() === now.getDate()) dailyRev += o.total; }
      }
      const dateKey = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      salesByDate[dateKey] = (salesByDate[dateKey] || 0) + o.total;
  });
  const chartData = Object.keys(salesByDate).map(d => ({ name: d, sales: salesByDate[d] }));

  const processAICommand = async (text: string) => {
      setIsTyping(true); await new Promise(resolve => setTimeout(resolve, 500));
      let responseText: React.ReactNode = "عذراً لم أفهم.";
      const cleanText = text.toLowerCase();
      if (cleanText.includes('ارباح') || cleanText.includes('مبيعات')) { responseText = `إجمالي المبيعات اليوم: ${dailyRev.toLocaleString()} ج.م`; } 
      else if (cleanText.includes('اقسام') || cleanText.includes('تخصصات')) { const totalSubs = categories.reduce((acc, c) => acc + (c.subcategories?.length || 0), 0); responseText = `لديك ${categories.length} أقسام رئيسية و ${totalSubs} تخصصات فرعية.`; } 
      else { responseText = "يمكنني حساب الأرباح، البحث عن طالب، أو إخبارك عن المخزون."; }
      setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'bot', text: responseText, timestamp: new Date() }]);
      setIsTyping(false);
  };
  const handleSendMessage = (e: React.FormEvent) => { e.preventDefault(); if (!chatInput.trim()) return; setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text: chatInput, timestamp: new Date() }]); processAICommand(chatInput); setChatInput(''); };

  const handleCategorySubmit = (e: React.FormEvent) => { e.preventDefault(); onAddCategory({ id: newCategory.nameEn, name: { en: newCategory.nameEn, ar: newCategory.nameAr }, iconUrl: newCategory.iconUrl || undefined, subcategories: [] }); setNewCategory({ nameEn: '', nameAr: '', iconUrl: '' }); };
  const handleSubCategorySubmit = (e: React.FormEvent) => {
      e.preventDefault(); if (!newSubCategory.parentId) return;
      const parentCat = categories.find(c => c.id === newSubCategory.parentId); if (!parentCat) return;
      const newSub = { id: newSubCategory.nameEn.toLowerCase().replace(/\s+/g, '-'), name: { en: newSubCategory.nameEn, ar: newSubCategory.nameAr }, iconUrl: newSubCategory.iconUrl || undefined };
      const updatedCategory = { ...parentCat, subcategories: [...(parentCat.subcategories || []), newSub] };
      onDeleteCategory(parentCat.id); onAddCategory(updatedCategory); setNewSubCategory({ parentId: '', nameEn: '', nameAr: '', iconUrl: '' }); setExpandedCategory(parentCat.id);
  };
  const handleDeleteSubCategory = (parentId: string, subId: string) => {
      const parentCat = categories.find(c => c.id === parentId); if (!parentCat) return;
      const updatedCategory = { ...parentCat, subcategories: parentCat.subcategories?.filter(s => s.id !== subId) };
      onDeleteCategory(parentId); onAddCategory(updatedCategory); setExpandedCategory(parentId);
  };

  const handleProductSubmit = (e: React.FormEvent) => { e.preventDefault(); if (!editingProduct) return; if (isEditingMode && editingProduct.id) { onUpdateProduct(editingProduct as Product); } else { onAddProduct({ ...editingProduct as Product, id: `p-${Date.now()}` }); } setEditingProduct(null); setIsEditingMode(false); };
  const startEdit = (p: Product) => { setEditingProduct(p); setIsEditingMode(true); };
  const startAdd = () => { setEditingProduct({ name: '', price: 0, buyPrice: 0, category: categories[0]?.id, image: '', keywords: '' }); setIsEditingMode(false); };
  const availableSubcategories = categories.find(c => c.id === editingProduct?.category)?.subcategories || [];

  const toggleOrder = (id: string) => { const s = new Set(selectedOrders); if (s.has(id)) s.delete(id); else s.add(id); setSelectedOrders(s); };
  const handlePrint = () => { selectedOrders.forEach(id => onUpdateOrderStatus(id, 'PRINTED')); window.print(); };
  const ordersToPrint = orders.filter(o => selectedOrders.has(o.id));
  
  const handleTestNotification = async () => {
        const token = tempSettings.telegramBotToken; const chatIdsString = tempSettings.telegramChatId;
        if (!token || !chatIdsString) { alert("Please enter Bot Token and Chat ID first."); return; }
        const chatIds = chatIdsString.split(',').map(id => id.trim()).filter(Boolean);
        let successCount = 0; let errors = [];
        for (const chatId of chatIds) {
            try {
                const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: `🔔 Hello Manager!\nThis is a TEST message from A3 Dental Store.\nIf you see this, the connection is successful! ✅` }) });
                const data = await response.json(); if (data.ok) successCount++; else errors.push(`ID ${chatId}: ${data.description}`);
            } catch (e) { errors.push(`ID ${chatId}: Network Error`); }
        }
        if (successCount === chatIds.length) { alert("✅ Test Successful! Message sent to all IDs."); } else { alert(`⚠️ Sent to ${successCount}/${chatIds.length} IDs.\nErrors:\n${errors.join('\n')}`); }
  };
  const handleAddLogo = () => { if (!newLogo.name || !newLogo.url) return; onAddLogo({ id: `logo-${Date.now()}`, name: newLogo.name, url: newLogo.url }); setNewLogo({ name: '', url: '' }); };

  return (
    <div className="flex flex-col lg:flex-row gap-6 animate-fade-in">
      {/* Sidebar / Topbar */}
      <div className="w-full lg:w-64 shrink-0 bg-white/5 rounded-2xl border border-white/10 p-4 h-fit no-print">
        <div className="flex items-center gap-3 mb-4 lg:mb-8 px-2">
            <div className="w-8 h-8 lg:w-10 lg:h-10 bg-medical-600 rounded-lg flex items-center justify-center font-bold text-sm lg:text-base">A3</div>
            <div><h2 className="font-bold text-sm lg:text-base">ADMIN PANEL</h2><p className="text-[10px] text-gray-400">Super Manager</p></div>
        </div>
        <nav className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 custom-scrollbar">
          {['OVERVIEW', 'AI_CHAT', 'PRODUCTS', 'CATEGORIES', 'ORDERS', 'SETTINGS'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab as any)} className={`shrink-0 w-auto lg:w-full text-left px-4 py-2 lg:py-3 rounded-xl transition-all whitespace-nowrap text-sm ${activeTab === tab ? 'bg-medical-600 text-white' : 'hover:bg-white/5 text-gray-400'}`}>
                  {tab}
              </button>
          ))}
        </nav>
      </div>

      <div className="flex-1 min-w-0">
        {activeTab === 'OVERVIEW' && (
             <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10"><h3 className="text-gray-400 text-xs uppercase">Daily Sales</h3><div className="text-2xl md:text-3xl font-bold text-medical-400">{dailyRev.toLocaleString()} EGP</div></div>
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10"><h3 className="text-gray-400 text-xs uppercase">Monthly Sales</h3><div className="text-2xl md:text-3xl font-bold text-blue-400">{monthlyRev.toLocaleString()} EGP</div></div>
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10"><h3 className="text-gray-400 text-xs uppercase">Yearly Sales</h3><div className="text-2xl md:text-3xl font-bold text-purple-400">{yearlyRev.toLocaleString()} EGP</div></div>
                </div>
                <div className="bg-white/5 p-6 rounded-2xl border border-white/10 w-full">
                    <h3 className="font-bold mb-4">Financial Overview</h3>
                    <div style={{ width: '100%', height: 400 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#26A69A" stopOpacity={0.8}/><stop offset="95%" stopColor="#26A69A" stopOpacity={0}/></linearGradient></defs>
                                <XAxis dataKey="name" stroke="#666" fontSize={12}/><YAxis stroke="#666" fontSize={12}/>
                                <Tooltip contentStyle={{backgroundColor:'#000', border:'none'}}/>
                                <Area type="monotone" dataKey="sales" stroke="#26A69A" fill="url(#c)"/>
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
             </div>
        )}

        {activeTab === 'AI_CHAT' && (
            <div className="flex flex-col h-[70vh] md:h-[80vh] bg-white/5 border border-white/10 rounded-2xl" dir="rtl">
                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar">
                    {messages.map(m => (
                        <div key={m.id} className={`flex ${m.sender==='user'?'justify-end':'justify-start'}`}>
                            <div className={`p-3 md:p-4 rounded-2xl max-w-[85%] text-sm md:text-base ${m.sender==='user'?'bg-medical-600 text-white':'bg-[#1a1a1a] border border-white/10'}`}>{m.text}</div>
                        </div>
                    ))}
                    {isTyping && <div className="text-gray-500 text-sm pr-4">جاري الكتابة...</div>}
                    <div ref={chatEndRef}/>
                </div>
                <form onSubmit={handleSendMessage} className="p-3 bg-black/30 border-t border-white/10 flex gap-2">
                    <input className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm" value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="اكتب رسالتك..." />
                    <button className="bg-medical-600 p-3 rounded-xl"><Send size={18} className="rotate-180"/></button>
                </form>
            </div>
        )}

        {activeTab === 'PRODUCTS' && (
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between gap-4"><h2 className="text-xl md:text-2xl font-bold">Products</h2><button onClick={startAdd} className="bg-medical-600 px-4 py-2 rounded font-bold flex gap-2 items-center justify-center"><Plus size={18}/> Add Product</button></div>
                {editingProduct && (
                    <form onSubmit={handleProductSubmit} className="bg-white/5 p-4 md:p-6 rounded-xl border border-white/10 space-y-4 animate-fade-in">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div><label className="text-xs text-gray-400">Name</label><input required className="w-full bg-black/50 border rounded p-2" value={editingProduct.name} onChange={e=>setEditingProduct({...editingProduct, name: e.target.value})}/></div>
                            <div><label className="text-xs text-gray-400">Price</label><input required type="number" className="w-full bg-black/50 border rounded p-2" value={editingProduct.price} onChange={e=>setEditingProduct({...editingProduct, price: Number(e.target.value)})}/></div>
                            <div><label className="text-xs text-gray-400">Category</label><select className="w-full bg-black/50 border rounded p-2" value={editingProduct.category} onChange={e=>setEditingProduct({...editingProduct, category: e.target.value, subcategory: ''})}>{categories.map(c=><option key={c.id} value={c.id}>{c.name.en}</option>)}</select></div>
                            <div><label className="text-xs text-gray-400">Sub-Specialty</label><select className="w-full bg-black/50 border rounded p-2" value={editingProduct.subcategory || ''} onChange={e=>setEditingProduct({...editingProduct, subcategory: e.target.value})} disabled={availableSubcategories.length === 0}><option value="">-- None --</option>{availableSubcategories.map(s=><option key={s.id} value={s.id}>{s.name.en}</option>)}</select></div>
                        </div>
                        <div>
                             <label className="text-xs text-gray-400">Keywords / Tags (Hidden)</label>
                             <input className="w-full bg-black/50 border rounded p-2 text-sm" placeholder="e.g. blue soap, carving, wax, نحت, صابون" value={editingProduct.keywords || ''} onChange={e=>setEditingProduct({...editingProduct, keywords: e.target.value})}/>
                             <p className="text-[10px] text-gray-500 mt-1">These words help the Smart Search find this product.</p>
                        </div>
                        <div><label className="text-xs text-gray-400">Image</label><div className="flex gap-2"><input className="flex-1 bg-black/50 border rounded p-2" value={editingProduct.image} onChange={e=>setEditingProduct({...editingProduct, image: e.target.value})}/><label className="bg-white/10 px-3 py-2 rounded cursor-pointer hover:bg-white/20"><Upload size={16}/><input type="file" className="hidden" onChange={e=>handleImageUpload(e, url=>setEditingProduct({...editingProduct, image: url}))}/></label></div></div>
                        <div className="flex gap-2"><button className="bg-green-600 px-4 py-2 rounded flex-1">Save</button><button type="button" onClick={()=>setEditingProduct(null)} className="bg-gray-600 px-4 py-2 rounded flex-1">Cancel</button></div>
                    </form>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {products.map(p => (
                        <div key={p.id} className="bg-white/5 border border-white/10 rounded-xl flex gap-4 p-3 items-center">
                            <img src={p.image} className="w-14 h-14 md:w-16 md:h-16 object-cover rounded bg-black/20 shrink-0"/>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold truncate text-sm md:text-base">{p.name}</h4>
                                <div className="text-[10px] md:text-xs text-gray-400 truncate">{p.category} {p.subcategory && ` > ${categories.find(c=>c.id===p.category)?.subcategories?.find(s=>s.id===p.subcategory)?.name.en}`}</div>
                                <div className="text-xs md:text-sm text-medical-400">{p.price} EGP</div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <button onClick={()=>startEdit(p)} className="text-blue-400 p-1"><Edit2 size={14}/></button>
                                <button onClick={()=>onDeleteProduct(p.id)} className="text-red-400 p-1"><Trash2 size={14}/></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {activeTab === 'CATEGORIES' && (
            <div className="flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-1/3 space-y-6">
                    <div className="bg-white/5 p-4 md:p-6 rounded-2xl border border-white/10">
                        <h3 className="font-bold mb-4">Add Main Category</h3>
                        <form onSubmit={handleCategorySubmit} className="space-y-3">
                            <input required className="w-full bg-black/50 border rounded p-2 text-sm" value={newCategory.nameEn} onChange={e=>setNewCategory({...newCategory, nameEn: e.target.value})} placeholder="English Name"/>
                            <input required className="w-full bg-black/50 border rounded p-2 text-sm" value={newCategory.nameAr} onChange={e=>setNewCategory({...newCategory, nameAr: e.target.value})} placeholder="Arabic Name" dir="rtl"/>
                            <button className="w-full bg-medical-600 py-2 rounded font-bold text-sm">Add Category</button>
                        </form>
                    </div>
                    {expandedCategory && (
                        <div className="bg-blue-500/10 p-4 md:p-6 rounded-2xl border border-blue-500/30 animate-fade-in">
                            <h3 className="font-bold mb-4 text-blue-400 text-sm">Add Specialty to {categories.find(c=>c.id===expandedCategory)?.name.en}</h3>
                            <form onSubmit={handleSubCategorySubmit} className="space-y-3">
                                <input required className="w-full bg-black/50 border rounded p-2 text-sm" value={newSubCategory.nameEn} onChange={e=>setNewSubCategory({...newSubCategory, nameEn: e.target.value, parentId: expandedCategory})} placeholder="Sub-category (En)"/>
                                <input required className="w-full bg-black/50 border rounded p-2 text-sm" value={newSubCategory.nameAr} onChange={e=>setNewSubCategory({...newSubCategory, nameAr: e.target.value, parentId: expandedCategory})} placeholder="Sub-category (Ar)" dir="rtl"/>
                                <div className="flex gap-2">
                                     <input className="flex-1 bg-black/50 border rounded p-2 text-xs" value={newSubCategory.iconUrl} onChange={e=>setNewSubCategory({...newSubCategory, iconUrl: e.target.value})} placeholder="Icon URL"/>
                                     <label className="bg-white/10 px-2 py-2 rounded cursor-pointer"><Upload size={14}/><input type="file" className="hidden" onChange={e=>handleImageUpload(e, url=>setNewSubCategory({...newSubCategory, iconUrl: url}))}/></label>
                                </div>
                                <button className="w-full bg-blue-600 py-2 rounded font-bold text-sm">Add Sub-Category</button>
                            </form>
                        </div>
                    )}
                </div>
                <div className="flex-1 bg-white/5 p-4 md:p-6 rounded-2xl border border-white/10 space-y-4">
                    <h3 className="font-bold">Active Structure</h3>
                    {categories.map(c => (
                        <div key={c.id} className="border border-white/10 rounded-xl overflow-hidden bg-black/20">
                            <div className="flex justify-between items-center p-3 hover:bg-white/5 cursor-pointer" onClick={() => setExpandedCategory(expandedCategory === c.id ? null : c.id)}>
                                <div className="flex items-center gap-3">
                                    <ChevronRight size={16} className={`transition-transform ${expandedCategory === c.id ? 'rotate-90' : ''}`}/>
                                    {c.iconUrl && <img src={c.iconUrl} className="w-6 h-6 object-contain"/>}
                                    <span className="font-bold text-sm">{c.name.en}</span>
                                    <span className="text-xs text-gray-500">({c.subcategories?.length || 0})</span>
                                </div>
                                <button onClick={(e) => {e.stopPropagation(); onDeleteCategory(c.id);}} className="text-red-400 p-1 hover:bg-red-500/20 rounded"><Trash2 size={16}/></button>
                            </div>
                            {expandedCategory === c.id && (
                                <div className="bg-black/40 p-3 pl-8 space-y-2 border-t border-white/10">
                                    {c.subcategories && c.subcategories.length > 0 ? (
                                        c.subcategories.map(sub => (
                                            <div key={sub.id} className="flex justify-between items-center text-sm p-2 bg-white/5 rounded border border-white/5">
                                                <div className="flex items-center gap-2 overflow-hidden">
                                                    {sub.iconUrl ? <img src={sub.iconUrl} className="w-4 h-4 object-contain"/> : <Package size={14} className="text-gray-500"/>}
                                                    <span className="truncate">{sub.name.en}</span>
                                                </div>
                                                <button onClick={() => handleDeleteSubCategory(c.id, sub.id)} className="text-red-400 hover:text-red-300"><X size={14}/></button>
                                            </div>
                                        ))
                                    ) : ( <div className="text-[10px] text-gray-500 italic">No sub-specialties.</div> )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        )}
        
        {activeTab === 'ORDERS' && (
             <div className="space-y-4">
                 <div className="flex justify-between items-center no-print"><h2 className="font-bold text-xl md:text-2xl">Logistics</h2><button onClick={handlePrint} className="bg-medical-600 px-3 py-2 rounded font-bold text-sm flex gap-2"><Printer size={16}/> Print</button></div>
                 <div className="bg-white/5 rounded-xl overflow-x-auto no-print border border-white/10">
                     <div className="min-w-[700px]">
                        <div className="grid grid-cols-6 bg-black/30 p-3 text-sm font-bold text-gray-400 border-b border-white/10">
                            <div className="col-span-1">Select</div><div className="col-span-2">Customer Details</div><div className="col-span-1">Code</div><div className="col-span-1">Total</div><div className="col-span-1">Action</div>
                        </div>
                        {orders.map(o => (
                            <div key={o.id} className="grid grid-cols-6 items-center p-3 border-b border-white/5 hover:bg-white/5">
                                <div className="col-span-1 flex items-center gap-2"><input type="checkbox" checked={selectedOrders.has(o.id)} onChange={()=>toggleOrder(o.id)}/><span className="text-xs text-gray-500">{o.id.slice(-4)}</span></div>
                                <div className="col-span-2"><div className="font-bold text-white text-sm">{o.customerName}</div><div className="text-xs text-medical-400">{o.phone}</div><div className="text-xs text-gray-500 truncate pr-2">{o.address}</div></div>
                                <div className="col-span-1 font-mono text-white font-bold bg-white/10 px-2 py-1 rounded w-fit text-xs">{o.studentCode}</div>
                                <div className="col-span-1 font-mono text-green-400 text-sm">{o.total}</div>
                                <div className="col-span-1 flex gap-2">
                                    {o.paymentReceipt && <button onClick={()=>setViewReceiptOrder(o)} className="text-blue-400 px-2 bg-blue-500/10 rounded hover:bg-blue-500/20"><Eye size={16}/></button>}
                                    <button onClick={()=>onDeleteOrder(o.id)} className="text-red-400 hover:text-red-300"><Trash2 size={16}/></button>
                                </div>
                            </div>
                        ))}
                     </div>
                 </div>
                 {viewReceiptOrder && <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={()=>setViewReceiptOrder(null)}><img src={viewReceiptOrder.paymentReceipt} className="max-h-[80vh] max-w-full"/></div>}
                 <div id="printable-area" className="hidden">{ordersToPrint.map((order) => (
                    <div key={order.id} style={{ pageBreakAfter: 'always', marginBottom: '10mm', borderBottom: '1px dashed #000', paddingBottom: '5mm', fontFamily: 'Arial, sans-serif', direction: 'rtl', textAlign: 'right' }}>
                        <div style={{ textAlign: 'center', marginBottom: '5mm' }}><h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>A3 DENTAL STORE</h1><p style={{ fontSize: '12px', margin: '2mm 0' }}>{new Date(order.date).toLocaleString('ar-EG')}</p></div>
                        <div style={{ fontSize: '12px', marginBottom: '5mm', borderBottom: '1px solid #eee', paddingBottom: '2mm' }}><div style={{ marginBottom: '2px' }}><strong>الاسم:</strong> {order.customerName}</div><div style={{ marginBottom: '2px' }}><strong>رقم الهاتف:</strong> {order.phone}</div><div style={{ marginBottom: '2px' }}><strong>كود الطالب:</strong> <span style={{ fontWeight: 'bold', fontSize: '14px' }}>{order.studentCode}</span></div><div style={{ marginBottom: '2px' }}><strong>العنوان:</strong> {order.address}</div></div>
                        <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', marginBottom: '5mm' }}><thead><tr style={{ borderBottom: '1px solid black' }}><th style={{ textAlign: 'right' }}>الصنف</th><th style={{ textAlign: 'center' }}>العدد</th><th style={{ textAlign: 'left' }}>السعر</th></tr></thead><tbody>{order.items.map((item, idx) => (<tr key={idx}><td style={{ padding: '4px 0' }}><div>{item.name}</div>{item.scrubConfig && (<div style={{ fontSize: '10px', color: '#555' }}>{item.scrubConfig.type} - {item.scrubConfig.size}{item.scrubConfig.height && <span> - {item.scrubConfig.height}cm</span>}{item.scrubConfig.printedName && <div>طباعة: {item.scrubConfig.printedName}</div>}</div>)}</td><td style={{ textAlign: 'center', verticalAlign: 'top' }}>{item.quantity}</td><td style={{ textAlign: 'left', verticalAlign: 'top' }}>{item.price * item.quantity}</td></tr>))}</tbody></table>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', textAlign: 'left', borderTop: '1px solid black', paddingTop: '2mm' }}>{order.isFreeShipping && <div style={{ fontSize: '10px', fontStyle: 'italic' }}>* شحن مجاني (جامعة)</div>}<div>الإجمالي: {order.total} ج.م</div><div style={{ fontSize: '11px', marginTop: '2mm' }}>الدفع: {order.paymentMethod === 'COD' ? 'الدفع عند الاستلام' : (order.paymentMethod === 'WALLET' ? 'محفظة إلكترونية' : 'انستاباى')}</div></div><div style={{ textAlign: 'center', marginTop: '5mm', fontSize: '10px' }}>*** شكراً لتعاملكم معنا ***</div>
                    </div>
                 ))}</div>
             </div>
        )}

        {activeTab === 'SETTINGS' && (
             <div className="bg-white/5 p-4 md:p-6 rounded-2xl border border-white/10 space-y-6">
                 <h2 className="font-bold text-xl md:text-2xl mb-4">System Settings</h2>
                 <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-medical-400 border-b border-white/10 pb-2">Payment & Contact</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="block text-sm text-gray-400 mb-1">Contact Phone</label><input className="w-full bg-black/50 p-3 border border-white/20 rounded text-sm" value={tempSettings.contactPhone} onChange={e=>setTempSettings({...tempSettings, contactPhone: e.target.value})}/></div>
                        <div><label className="block text-sm text-gray-400 mb-1">Wallet Number</label><input className="w-full bg-black/50 p-3 border border-white/20 rounded text-sm" value={tempSettings.paymentNumber} onChange={e=>setTempSettings({...tempSettings, paymentNumber: e.target.value})}/></div>
                        <div><label className="block text-sm text-gray-400 mb-1">Instapay Number</label><input className="w-full bg-black/50 p-3 border border-white/20 rounded text-sm" value={tempSettings.instapayNumber} onChange={e=>setTempSettings({...tempSettings, instapayNumber: e.target.value})}/></div>
                        <div><label className="block text-sm text-gray-400 mb-1">Founder Image</label><div className="flex gap-2"><input className="w-full bg-black/50 p-3 border border-white/20 rounded text-xs" value={tempSettings.founderImageUrl} onChange={e=>setTempSettings({...tempSettings, founderImageUrl: e.target.value})}/><label className="bg-white/10 px-3 py-2 rounded cursor-pointer hover:bg-white/20 flex items-center justify-center min-w-[40px]"><Upload size={16} /><input type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, url => setTempSettings({...tempSettings, founderImageUrl: url}))} /></label></div></div>
                    </div>
                 </div>
                 <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-blue-400 border-b border-white/10 pb-2">Telegram</h3>
                    <input className="w-full bg-black/50 p-3 border border-white/20 rounded text-sm" value={tempSettings.telegramBotToken} onChange={e=>setTempSettings({...tempSettings, telegramBotToken: e.target.value})} placeholder="Token"/>
                    <input className="w-full bg-black/50 p-3 border border-white/20 rounded text-sm" value={tempSettings.telegramChatId} onChange={e=>setTempSettings({...tempSettings, telegramChatId: e.target.value})} placeholder="Chat IDs"/>
                    <button onClick={handleTestNotification} className="w-full bg-blue-600/20 text-blue-400 py-2 rounded border border-blue-600/50 hover:bg-blue-600/30 transition-colors text-sm">Test Notification</button>
                 </div>
                 <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-purple-400 border-b border-white/10 pb-2 flex items-center gap-2"><Sticker size={20} /> Printing Assets</h3>
                    <div className="bg-black/30 p-4 rounded-xl border border-white/10">
                        <div className="flex flex-col md:flex-row items-end gap-4 mb-4">
                             <div className="flex-1 w-full"><label className="text-xs text-gray-400 mb-1 block">Name</label><input className="w-full bg-black/50 border border-white/20 rounded p-2 text-sm" value={newLogo.name} onChange={e => setNewLogo({...newLogo, name: e.target.value})}/></div>
                             <div className="flex-1 w-full"><label className="text-xs text-gray-400 mb-1 block">Image</label><div className="flex gap-2"><input className="w-full bg-black/50 border border-white/20 rounded p-2 text-xs" value={newLogo.url} readOnly /><label className="bg-white/10 px-3 py-2 rounded cursor-pointer hover:bg-white/20 flex items-center justify-center min-w-[40px]"><Upload size={16} /><input type="file" accept="image/png" className="hidden" onChange={e => handleImageUpload(e, url => setNewLogo({...newLogo, url}))} /></label></div></div>
                             <button onClick={handleAddLogo} disabled={!newLogo.name || !newLogo.url} className="w-full md:w-auto px-6 py-2 bg-purple-600 disabled:bg-gray-700 rounded font-bold text-sm h-[42px]">Add</button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                             {printableLogos.map(logo => (
                                 <div key={logo.id} className="relative group bg-white/5 border border-white/10 rounded-xl p-2 flex flex-col items-center gap-2">
                                     <div className="w-full aspect-square bg-black/20 rounded-lg flex items-center justify-center p-2"><img src={logo.url} className="w-full h-full object-contain" /></div>
                                     <span className="text-xs font-bold text-center truncate w-full">{logo.name}</span>
                                     <button onClick={() => onDeleteLogo(logo.id)} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                                 </div>
                             ))}
                        </div>
                    </div>
                 </div>
                 <button onClick={()=>onUpdateSettings(tempSettings)} className="w-full bg-gradient-to-r from-medical-600 to-medical-800 py-3 md:py-4 rounded-xl font-bold shadow-lg hover:shadow-medical-400/20 transition-all mt-4 text-base md:text-lg">Save All Settings</button>
             </div>
        )}
      </div>
    </div>
  );
};