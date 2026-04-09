import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Trash2, Plus, Minus, ArrowRight, Package, Hotel } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';
import { formatCurrency } from '../../lib/utils';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

const CartDrawer: React.FC = () => {
  const { items, isOpen, setCartOpen, removeItem, updateQuantity, subtotal, totalItems } = useCartStore();
  const sub = subtotal();
  const hasCOD = items.some((i) => i.type === 'PHYSICAL_PRODUCT' && i.cashOnDeliveryAvailable);
  const hasServices = items.some((i) => i.type === 'SERVICE');

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            onClick={() => setCartOpen(false)}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-[420px] bg-white z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <ShoppingCart size={20} className="text-primary-600" />
                <h2 className="font-display font-bold text-lg text-gray-900">Your Cart</h2>
                {totalItems() > 0 && (
                  <span className="bg-primary-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {totalItems()}
                  </span>
                )}
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors"
              >
                <X size={18} className="text-gray-600" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center h-full text-center py-16"
                >
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <ShoppingCart size={32} className="text-gray-300" />
                  </div>
                  <h3 className="font-semibold text-gray-700 mb-2">Your cart is empty</h3>
                  <p className="text-sm text-gray-400 mb-6">Add hotels, services or products to get started</p>
                  <Button variant="primary" size="sm" onClick={() => setCartOpen(false)}>
                    Start Exploring
                  </Button>
                </motion.div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex gap-4 p-3.5 rounded-2xl border border-gray-100 hover:border-primary-100 hover:shadow-md transition-all bg-white items-start focus-within:ring-2 focus-within:ring-primary-100 group"
                    >
                      <div className="relative flex-shrink-0 self-start mt-1">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-[84px] h-[84px] rounded-xl object-cover border border-gray-100 shadow-sm"
                        />
                        <div className="absolute -top-2 -right-2">
                          <Badge
                            variant={item.type === 'SERVICE' ? 'service' : 'product'}
                            size="xs"
                            className="shadow-sm shadow-black/5"
                          >
                            {item.type === 'SERVICE' ? <Hotel size={10} className="mr-0.5" /> : <Package size={10} className="mr-0.5" />}
                            {item.type === 'SERVICE' ? 'Service' : 'Product'}
                          </Badge>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between">
                          <p className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">{item.title}</p>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors ml-2"
                            aria-label={`Remove ${item.title} from cart`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{item.vendorName}</p>

                        {/* Service extras */}
                        {item.type === 'SERVICE' && item.checkIn && (
                          <p className="text-xs text-primary-600 mt-1 font-medium">
                            {item.checkIn} → {item.checkOut}
                          </p>
                        )}

                        {/* Product variants */}
                        {item.selectedVariants && Object.keys(item.selectedVariants).length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Object.entries(item.selectedVariants).map(([k, v]) => (
                              <span key={k} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-md">
                                {k}: {v}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between mt-2">
                          <span className="font-bold text-lg text-gray-900">
                            {formatCurrency(item.price * item.quantity)}
                          </span>

                          {/* Quantity controls */}
                          {item.type === 'PHYSICAL_PRODUCT' ? (
                            <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-0.5 border border-gray-200">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-7 h-7 rounded-md bg-white hover:bg-gray-100 flex items-center justify-center transition-colors shadow-sm text-gray-600"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="text-sm font-semibold w-6 text-center text-gray-800">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                disabled={item.quantity >= (item.stock ?? 99)}
                                className="w-7 h-7 rounded-md bg-white hover:bg-gray-100 flex items-center justify-center transition-colors shadow-sm text-gray-600 disabled:opacity-40"
                                aria-label="Increase quantity"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                             <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">Service &middot; Qty 1</span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-gray-100 px-5 py-4 space-y-4">
                {/* COD notice */}
                {hasCOD && (
                  <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-xl border border-amber-100">
                    <Package size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700">
                      <span className="font-semibold">Cash on Delivery</span> available for physical product items only.
                      {hasServices && ' Services require online payment.'}
                    </p>
                  </div>
                )}

                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal ({totalItems()} items)</span>
                    <span className="font-semibold">{formatCurrency(sub)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>Taxes & fees</span>
                    <span>Calculated at checkout</span>
                  </div>
                  <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                    <span>Estimated Total</span>
                    <span className="text-primary-600">{formatCurrency(sub)}</span>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <Link to="/checkout" onClick={() => setCartOpen(false)} className="block">
                    <Button variant="primary" className="w-full h-12 text-base font-semibold shadow-md active:scale-[0.98] transition-transform" size="lg" rightIcon={<ArrowRight size={18} />}>
                      Proceed to Checkout
                    </Button>
                  </Link>
                  <Button variant="outline" className="w-full h-11 text-gray-600 bg-gray-50 hover:bg-gray-100 border-gray-200" onClick={() => setCartOpen(false)}>
                    Continue Shopping
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
