import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { formatCurrency } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { CreditCard, Wallet, Smartphone, Building2, Package, ArrowLeft, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { toast } from 'sonner';

type PaymentMethodType = 'card' | 'jazzcash' | 'easypaisa' | 'bank_transfer' | 'cod';

export default () => {
  const navigate = useNavigate();
  const { items, subtotal, totalItems, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card');
  const [formData, setFormData] = useState({
    fullName: user?.name || (user as any)?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
  });

  const sub = subtotal();
  const tax = 0; // Simplified for now
  const fees = 0;
  const total = sub + tax + fees;

  const hasPhysicalProducts = items.some(i => i.type === 'PHYSICAL_PRODUCT');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login to place an order.');
      return;
    }

    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    if (!formData.fullName || !formData.email || !formData.phone || !formData.address || !formData.city) {
      toast.error('Please fill all the billing details required.');
      return;
    }

    setLoading(true);

    try {
      // 1. Generate Transaction ID 
      const txnId = `TXN-${Math.random().toString(36).substr(2, 9).toUpperCase()}-${Date.now().toString().slice(-4)}`;

      // 2. Create the Order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_id: user.id,
          status: 'PENDING',
          payment_status: paymentMethod === 'cod' ? 'pending' : 'paid', // Simulate immediate payment for digital methods
          payment_method: paymentMethod,
          transaction_id: txnId,
          subtotal: sub,
          tax: tax,
          fees: fees,
          total: total,
          currency: 'PKR'
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 3. Prepare Order Items Data matching the SQL table requirements
      // vendor_id, title, type, quantity, price, currency
      const orderItemsToInsert = items.map(item => ({
        order_id: order.id,
        listing_id: item.listingId,
        vendor_id: (item as any).vendorId || user.id,
        title: item.title,
        type: item.type,
        quantity: item.quantity,
        price: item.price,
        currency: 'PKR',
        status: 'PENDING',
        selected_variants: (item as any).selectedVariants || {},
        service_details: item.type === 'SERVICE' ? { checkIn: item.checkIn, checkOut: item.checkOut } : {}
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsToInsert);

      if (itemsError) throw itemsError;

      // Checkout Success
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order/${order.id}`);

    } catch (error: any) {
      console.error('Checkout failed', error);
      toast.error(error.message || 'Payment processing failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center pt-20">
        <div className="text-center max-w-md p-8 bg-white rounded-3xl shadow-sm border border-slate-100">
          <Package className="mx-auto text-slate-300 w-24 h-24 mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Cart is empty</h2>
          <p className="text-slate-500 mb-6">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/">
            <Button variant="primary" size="lg" className="w-full">Explore Marketplace</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center gap-3 mb-8">
          <Link to="/cart" className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-3xl font-display font-bold text-slate-900">Secure Checkout</h1>
        </div>

        <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Form & Payment */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Billing Details */}
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="bg-white p-6 sm:p-8 rounded-3xl shadow-card border border-slate-100"
            >
              <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">1. Billing Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Full Name</label>
                  <input required name="fullName" value={formData.fullName} onChange={handleInputChange} className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-100 transition outline-none" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Email Address</label>
                  <input type="email" required name="email" value={formData.email} onChange={handleInputChange} className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-100 transition outline-none" placeholder="john@example.com" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Phone Number</label>
                  <input type="tel" required name="phone" value={formData.phone} onChange={handleInputChange} className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-100 transition outline-none" placeholder="+92 3XX XXXXXXX" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">City</label>
                  <input required name="city" value={formData.city} onChange={handleInputChange} className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-100 transition outline-none" placeholder="Lahore" />
                </div>
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Billing Address</label>
                  <input required name="address" value={formData.address} onChange={handleInputChange} className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-100 transition outline-none" placeholder="House 123, Street 4, Sector..." />
                </div>
              </div>
            </motion.div>

            {/* Payment Methods */}
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.1 }}
               className="bg-white p-6 sm:p-8 rounded-3xl shadow-card border border-slate-100"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <h2 className="text-xl font-bold text-slate-900">2. Payment Method</h2>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-md">
                  <ShieldCheck size={14} /> secure
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Credit Card */}
                <label className={`relative flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'card' ? 'border-primary-500 bg-primary-50/50' : 'border-slate-100 hover:border-slate-200 bg-white'}`}>
                  <input type="radio" name="payment" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} className="sr-only" />
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${paymentMethod === 'card' ? 'bg-primary-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <CreditCard size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Credit / Debit Card</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Stripe, Payfast, Safepay</p>
                  </div>
                  {paymentMethod === 'card' && <div className="absolute top-4 right-4 w-4 h-4 rounded-full bg-primary-500 border-4 border-white shadow-sm" />}
                </label>

                {/* JazzCash */}
                <label className={`relative flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'jazzcash' ? 'border-red-500 bg-red-50/50' : 'border-slate-100 hover:border-slate-200 bg-white'}`}>
                  <input type="radio" name="payment" value="jazzcash" checked={paymentMethod === 'jazzcash'} onChange={() => setPaymentMethod('jazzcash')} className="sr-only" />
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${paymentMethod === 'jazzcash' ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <Smartphone size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">JazzCash</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Mobile wallet transfer</p>
                  </div>
                  {paymentMethod === 'jazzcash' && <div className="absolute top-4 right-4 w-4 h-4 rounded-full bg-red-500 border-4 border-white shadow-sm" />}
                </label>

                {/* EasyPaisa */}
                <label className={`relative flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'easypaisa' ? 'border-green-500 bg-green-50/50' : 'border-slate-100 hover:border-slate-200 bg-white'}`}>
                  <input type="radio" name="payment" value="easypaisa" checked={paymentMethod === 'easypaisa'} onChange={() => setPaymentMethod('easypaisa')} className="sr-only" />
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${paymentMethod === 'easypaisa' ? 'bg-green-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <Wallet size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">EasyPaisa</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Mobile account checkout</p>
                  </div>
                  {paymentMethod === 'easypaisa' && <div className="absolute top-4 right-4 w-4 h-4 rounded-full bg-green-500 border-4 border-white shadow-sm" />}
                </label>

                {/* Bank Transfer */}
                <label className={`relative flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'bank_transfer' ? 'border-sky-500 bg-sky-50/50' : 'border-slate-100 hover:border-slate-200 bg-white'}`}>
                  <input type="radio" name="payment" value="bank_transfer" checked={paymentMethod === 'bank_transfer'} onChange={() => setPaymentMethod('bank_transfer')} className="sr-only" />
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${paymentMethod === 'bank_transfer' ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Bank Transfer</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Direct IBFT / Kuickpay</p>
                  </div>
                  {paymentMethod === 'bank_transfer' && <div className="absolute top-4 right-4 w-4 h-4 rounded-full bg-sky-500 border-4 border-white shadow-sm" />}
                </label>

                {/* COD (Only physical items) */}
                {hasPhysicalProducts && (
                  <label className={`relative flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all sm:col-span-2 ${paymentMethod === 'cod' ? 'border-slate-800 bg-slate-50' : 'border-slate-100 hover:border-slate-200 bg-white'}`}>
                    <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="sr-only" />
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${paymentMethod === 'cod' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <Package size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">Cash on Delivery (COD)</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Pay when you receive your physical goods</p>
                    </div>
                    {paymentMethod === 'cod' && <div className="absolute top-4 right-4 w-4 h-4 rounded-full bg-slate-800 border-4 border-white shadow-sm" />}
                  </label>
                )}
              </div>

              {/* Payment Details Stub - For UI completion */}
              {paymentMethod === 'card' && (
                <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                   <div className="space-y-4">
                     <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Card Number</label>
                       <input type="text" placeholder="0000 0000 0000 0000" className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-white focus:ring-2 focus:ring-primary-100 transition outline-none font-mono text-sm" />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                         <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Expiry</label>
                         <input type="text" placeholder="MM/YY" className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-white focus:ring-2 focus:ring-primary-100 transition outline-none font-mono text-sm" />
                       </div>
                       <div className="space-y-2">
                         <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">CVC</label>
                         <input type="text" placeholder="123" className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-white focus:ring-2 focus:ring-primary-100 transition outline-none font-mono text-sm" />
                       </div>
                     </div>
                   </div>
                </div>
              )}

            </motion.div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4">
            <motion.div 
               initial={{ opacity: 0, x: 10 }}
               animate={{ opacity: 1, x: 0 }}
               className="bg-white p-6 sm:p-8 rounded-3xl shadow-card border border-slate-100 sticky top-28"
            >
              <h2 className="text-lg font-bold text-slate-900 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2">
                {items.map(item => (
                  <div key={`${item.id}-${item.listingId}`} className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 line-clamp-1">{item.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-slate-900">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3 mb-6">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Subtotal ({totalItems()} items)</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(sub)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Taxes & Fees</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3">
                  <span className="font-bold text-lg text-slate-900">Total</span>
                  <span className="font-bold text-xl text-primary-600">{formatCurrency(total)}</span>
                </div>
              </div>

              <Button 
                type="submit" 
                variant="primary" 
                size="lg" 
                className="w-full h-14 text-base shadow-lg" 
                disabled={loading || items.length === 0}
                rightIcon={loading ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}
              >
                Pay {formatCurrency(total)}
              </Button>
              <p className="text-xs text-center text-slate-400 mt-4 flex items-center justify-center gap-1.5">
                 <ShieldCheck size={14} /> Payments are fully encrypted & secure
              </p>
            </motion.div>
          </div>

        </form>
      </div>
    </div>
  );
};
