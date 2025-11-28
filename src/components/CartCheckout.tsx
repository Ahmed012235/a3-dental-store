import React, { useState } from 'react';
import { Trash2, Check, AlertCircle, Copy, Shirt, Upload, CheckCircle } from 'lucide-react';
import { CartItem, Order, PrintableLogo } from '../types';

interface CartCheckoutProps {
  cart: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onSubmitOrder: (orderData: Omit<Order, 'id' | 'date' | 'status'>) => void;
  language: 'en' | 'ar';
  paymentNumber: string;
  instapayNumber: string;
  printableLogos: PrintableLogo[];
}

const PAYMENT_LABELS: Record<string, { en: string; ar: string }> = {
  COD: { en: 'Cash on Delivery', ar: 'الدفع عند الاستلام' },
  WALLET: { en: 'E-Wallet', ar: 'محفظة إلكترونية' },
  INSTAPAY: { en: 'Instapay', ar: 'إنستا باي' }
};

export const CartCheckout: React.FC<CartCheckoutProps> = ({
  cart,
  onUpdateQuantity,
  onRemove,
  onSubmitOrder,
  language,
  paymentNumber,
  instapayNumber,
  printableLogos
}) => {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    studentCode: '',
    address: '',
    paymentMethod: 'COD' as 'COD' | 'WALLET' | 'INSTAPAY'
  });
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [copied, setCopied] = useState(false);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);

  const isEn = language === 'en';
  const isUniversity = form.address.toLowerCase().includes('university') || form.address.toLowerCase().includes('جامعة');
  
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = isUniversity ? 0 : 50;
  const total = subtotal + shipping;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentCode) {
      alert(isEn ? 'Student Code is required!' : 'كود الطالب مطلوب!');
      return;
    }
    if (form.paymentMethod !== 'COD') {
      setShowPaymentPopup(true);
    } else {
      finalizeOrder();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setReceiptImage(reader.result as string); };
      reader.readAsDataURL(file);
    }
  };

  const finalizeOrder = () => {
    onSubmitOrder({
      customerName: form.name, phone: form.phone, studentCode: form.studentCode, address: form.address, items: cart, total, paymentMethod: form.paymentMethod, isFreeShipping: isUniversity, paymentReceipt: receiptImage || undefined
    });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (cart.length === 0) {
    return <div className="text-center py-20"><h2 className="text-2xl font-bold mb-4">{isEn ? 'Your cart is empty' : 'السلة فارغة'}</h2></div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
      {/* Cart Items */}
      <div className="space-y-4">
        <h2 className="text-xl md:text-2xl font-bold border-b border-white/10 pb-4">{isEn ? 'Shopping Cart' : 'سلة التسوق'}</h2>
        {cart.map((item, idx) => {
          const logoName = item.scrubConfig?.logoId ? printableLogos.find(l => l.id === item.scrubConfig?.logoId)?.name : null;
          return (
            <div key={`${item.id}-${idx}`} className="flex flex-col sm:flex-row gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
              <div className="w-full sm:w-20 h-32 sm:h-20 bg-black/30 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                 {item.scrubConfig ? <Shirt className="text-medical-400" size={32} /> : <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold truncate">{item.name}</h3>
                  <button onClick={() => onRemove(item.id)} className="text-red-400 hover:text-red-300 p-1"><Trash2 size={18} /></button>
                </div>
                {item.scrubConfig && (
                    <div className="text-[10px] md:text-xs text-gray-400 mb-2 space-y-1 bg-black/20 p-2 rounded">
                        <div>Size: <span className="text-white font-bold">{item.scrubConfig.size}</span> | Type: {item.scrubConfig.type}</div>
                        {item.scrubConfig.height && <div>Height: {item.scrubConfig.height} cm</div>}
                        {item.scrubConfig.printedName && <div className="text-medical-400 truncate">Print: "{item.scrubConfig.printedName}"</div>}
                        {logoName && <div className="text-medical-400 truncate">Logo: {logoName}</div>}
                    </div>
                )}
                <div className="flex justify-between items-center mt-2">
                  <span className="text-medical-400 font-bold">{item.price} EGP</span>
                  <div className="flex items-center gap-3 bg-black/30 rounded-lg p-1">
                    <button onClick={() => onUpdateQuantity(item.id, -1)} className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded font-bold">-</button>
                    <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                    <button onClick={() => onUpdateQuantity(item.id, 1)} className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded font-bold">+</button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        
        <div className="bg-black/30 p-4 md:p-6 rounded-xl space-y-2">
          <div className="flex justify-between text-gray-400"><span>{isEn ? 'Subtotal' : 'المجموع الفرعي'}</span><span>{subtotal} EGP</span></div>
          <div className="flex justify-between text-gray-400"><span>{isEn ? 'Shipping' : 'الشحن'}</span><span className={isUniversity ? 'text-green-400' : ''}>{isUniversity ? (isEn ? 'FREE (University)' : 'مجاني (جامعة)') : `${shipping} EGP`}</span></div>
          <div className="flex justify-between text-xl font-bold border-t border-white/10 pt-4 mt-2"><span>{isEn ? 'Total' : 'الإجمالي'}</span><span className="text-medical-400">{total} EGP</span></div>
        </div>
      </div>

      {/* Checkout Form */}
      <div className="bg-white/5 p-4 md:p-8 rounded-2xl border border-white/10">
        <h2 className="text-xl md:text-2xl font-bold mb-6">{isEn ? 'Checkout Details' : 'بيانات الدفع والشحن'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm text-gray-400 mb-1">{isEn ? 'Full Name' : 'الاسم بالكامل'}</label><input required type="text" className="w-full bg-black/50 border border-white/20 rounded-lg p-3 focus:border-medical-400 outline-none" value={form.name} onChange={e => setForm({...form, name: e.target.value})}/></div>
          <div><label className="block text-sm text-gray-400 mb-1">{isEn ? 'Phone Number' : 'رقم الهاتف'}</label><input required type="tel" className="w-full bg-black/50 border border-white/20 rounded-lg p-3 focus:border-medical-400 outline-none" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}/></div>
          <div><label className="block text-sm text-medical-400 font-bold mb-1">{isEn ? 'Student Code (Required)' : 'كود الطالب (مطلوب)'}</label><input required type="text" className="w-full bg-black/50 border border-medical-400/50 rounded-lg p-3 focus:border-medical-400 outline-none" value={form.studentCode} onChange={e => setForm({...form, studentCode: e.target.value})}/></div>
          <div><label className="block text-sm text-gray-400 mb-1">{isEn ? 'Address (Type "University" for free shipping)' : 'العنوان (اكتب "جامعة" للشحن المجاني)'}</label><textarea required className="w-full bg-black/50 border border-white/20 rounded-lg p-3 focus:border-medical-400 outline-none" rows={3} value={form.address} onChange={e => setForm({...form, address: e.target.value})}/></div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">{isEn ? 'Payment Method' : 'طريقة الدفع'}</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {['COD', 'WALLET', 'INSTAPAY'].map((method) => (
                <button key={method} type="button" onClick={() => { setForm({...form, paymentMethod: method as any}); setReceiptImage(null); }} className={`p-3 rounded-lg border text-sm font-bold transition-all ${form.paymentMethod === method ? 'bg-medical-600 border-medical-400 text-white shadow-lg' : 'bg-transparent border-white/20 text-gray-400 hover:bg-white/5'}`}>
                  {isEn ? PAYMENT_LABELS[method].en : PAYMENT_LABELS[method].ar}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="w-full py-4 bg-gradient-to-r from-medical-600 to-medical-800 text-white font-bold rounded-xl shadow-lg hover:shadow-medical-400/20 transition-all mt-4">{isEn ? 'Place Order' : 'تأكيد الطلب'}</button>
        </form>

        {showPaymentPopup && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4 animate-fade-in backdrop-blur-sm">
            <div className="bg-slate-900 border border-medical-400 p-6 md:p-8 rounded-2xl max-w-md w-full text-center relative shadow-2xl overflow-y-auto max-h-[90vh]">
              <button onClick={() => setShowPaymentPopup(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">X</button>
              <AlertCircle className="mx-auto text-medical-400 mb-4" size={48} />
              <h3 className="text-xl font-bold mb-2">{isEn ? 'Payment Required' : 'مطلوب الدفع'}</h3>
              <p className="mb-4 text-gray-300 text-sm">{form.paymentMethod === 'INSTAPAY' ? (isEn ? 'Transfer to Instapay & Upload Receipt:' : 'قم بالتحويل عبر انستاباى وارفق صورة التحويل:') : (isEn ? 'Transfer to Wallet & Upload Receipt:' : 'قم بالتحويل للمحفظة وارفق صورة التحويل:')}</p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mb-6">
                <div className="bg-black/50 px-4 py-3 rounded-lg text-lg md:text-xl font-mono text-medical-400 border border-white/10 tracking-widest w-full sm:w-auto">{form.paymentMethod === 'INSTAPAY' ? instapayNumber : paymentNumber}</div>
                <button onClick={() => handleCopy(form.paymentMethod === 'INSTAPAY' ? instapayNumber : paymentNumber)} className="p-3 w-full sm:w-auto bg-white/10 hover:bg-white/20 rounded-lg transition-colors flex justify-center">{copied ? <Check size={24} className="text-green-500" /> : <Copy size={24} />}</button>
              </div>
              
              <div className="mb-6">
                <label className={`block w-full border-2 border-dashed rounded-xl p-6 cursor-pointer transition-all ${receiptImage ? 'border-green-500 bg-green-500/10' : 'border-white/20 hover:border-medical-400 hover:bg-white/5'}`}>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    {receiptImage ? (
                        <div className="flex flex-col items-center text-green-400"><CheckCircle className="mb-2" size={32} /><span className="text-sm font-bold">{isEn ? 'Receipt Uploaded' : 'تم إرفاق الإيصال'}</span></div>
                    ) : (
                        <div className="flex flex-col items-center text-gray-400"><Upload className="mb-2" size={32} /><span className="text-sm font-bold">{isEn ? 'Upload Screenshot' : 'اضغط لرفع صورة التحويل'}</span></div>
                    )}
                </label>
              </div>
              <button onClick={() => { finalizeOrder(); setShowPaymentPopup(false); }} disabled={!receiptImage} className={`w-full py-3 text-white rounded-lg font-bold transition-all ${receiptImage ? 'bg-gradient-to-r from-medical-600 to-medical-800' : 'bg-gray-700 cursor-not-allowed opacity-50'}`}>{isEn ? 'Confirm & Place Order' : 'تأكيد وإتمام الطلب'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};