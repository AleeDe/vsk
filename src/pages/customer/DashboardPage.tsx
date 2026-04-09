import React, { useEffect, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { 
  Package, MapIcon, Heart, Star, ChevronRight, 
  Settings, Clock, CheckCircle, Truck, LifeBuoy, CreditCard, User, Info
} from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import { Skeleton } from '../../components/ui/Skeleton';
import type { Order } from '../../types';

// ─── Animation variants ───────────────────────────────────────────────────────
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const getStatusConfig = (status: string) => {
  const norm = status.toUpperCase();
  switch (norm) {
    case 'CONFIRMED': return { color: 'text-emerald-700 bg-emerald-50', icon: CheckCircle, text: 'Confirmed' };
    case 'DISPATCHED': return { color: 'text-amber-700 bg-amber-50', icon: Truck, text: 'On the Way' };
    case 'COMPLETED': return { color: 'text-sky-700 bg-sky-50', icon: CheckCircle, text: 'Completed' };
    case 'PENDING': return { color: 'text-gray-700 bg-gray-100', icon: Clock, text: 'Pending' };
    case 'DELIVERED': return { color: 'text-sky-700 bg-sky-50', icon: CheckCircle, text: 'Delivered' };
    case 'CANCELLED': return { color: 'text-rose-700 bg-rose-50', icon: CheckCircle, text: 'Cancelled' };
    default: return { color: 'text-gray-700 bg-gray-100', icon: Info, text: status || 'Unknown' };
  }
};

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const firstName = user?.name?.split(' ')[0] || 'Traveler';

  const [loading, setLoading] = useState(true);
  const [ordersCount, setOrdersCount] = useState(0);
  const [tripsCount, setTripsCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [vskPoints, setVskPoints] = useState(0);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    async function fetchDashboardData() {
      if (!user) return;
      try {
        setLoading(true);

        // Fetch Orders (limit 5 for recent activity list)
        const { data: oData, count: oCount } = await supabase
          .from('orders')
          .select('*', { count: 'exact' })
          .eq('customer_id', user.id)
          .order('created_at', { ascending: false });

        if (oData) {
          setRecentOrders(oData.slice(0, 5) as unknown as Order[]);
          setOrdersCount(oCount || 0);

          // We'll roughly estimate "Trips" as orders where order type might be a service, 
          // or we can just count "Active Orders" differently. For now, assume any non-completed order is active.
          setTripsCount(oData.filter((o: any) => o.status !== 'COMPLETED' && o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length);
        }

        // Fetch Wishlist count
        const { count: wCount } = await supabase
          .from('wishlist_items')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id);
        
        setSavedCount(wCount || 0);

        // For now, mock VSK points until there is a column for it
        setVskPoints((user as any).vsk_points ?? 2450);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchDashboardData();
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12 lg:pt-32 lg:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <motion.div 
          initial="hidden" animate="show" variants={fadeUp}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="font-display font-black text-3xl sm:text-4xl text-slate-900 tracking-tight">
              Welcome back, {firstName}! ✌️
            </h1>
            <p className="text-slate-500 mt-2 text-lg font-medium">
              Here's what's happening with your trips and shopping.
            </p>
          </div>
          <Link to="/dashboard/settings" className="group shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border-2 border-slate-200 shadow-sm hover:border-sky-300 hover:shadow-md transition-all focus:ring-4 focus:ring-sky-100 outline-none">
            <Settings size={20} className="text-slate-400 group-hover:text-sky-600 transition-colors" />
            <span className="font-bold text-slate-700 group-hover:text-sky-800">Settings</span>
          </Link>
        </motion.div>

        {/* Top Stats Grid (Hick's Law: 4 core metrics, no cognitive overload) */}
        {!loading ? (
          <motion.div 
            variants={staggerContainer} initial="hidden" animate="show"
            className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-10"
          >
            {[
              { label: 'Active Trips/Orders', value: tripsCount, icon: MapIcon, color: 'text-teal-600', bg: 'bg-teal-50', ring: 'ring-teal-100' },
              { label: 'Total Orders', value: ordersCount, icon: Package, color: 'text-sky-600', bg: 'bg-sky-50', ring: 'ring-sky-100' },
              { label: 'Saved Items', value: savedCount, icon: Heart, color: 'text-rose-600', bg: 'bg-rose-50', ring: 'ring-rose-100' },
              { label: 'VSK Points', value: vskPoints, icon: Star, color: 'text-amber-500', bg: 'bg-amber-50', ring: 'ring-amber-100' },
            ].map((stat, idx) => (
              <motion.div key={idx} variants={fadeUp} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_40px_rgba(15,23,42,0.08)] transition-all cursor-default group focus-within:ring-4 focus-within:ring-sky-100">
                <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-5 ring-4 ${stat.ring} group-hover:scale-110 transition-transform duration-300`}>
                  <stat.icon size={26} />
                </div>
                <h3 className="text-slate-500 font-bold text-sm mb-1">{stat.label}</h3>
                <p className="font-display font-black text-3xl sm:text-4xl text-slate-800 group-hover:text-slate-900 transition-colors">{stat.value}</p>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-10">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-[188px] rounded-3xl" />)}
          </div>
        )}

        {/* Split Layout */}
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          
          {/* Left Column (Main Content) */}
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="lg:col-span-2 space-y-8">
            
            {/* Recent Orders List (Fitts's Law: Entire card is a massive clickable touch target) */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-extrabold text-2xl text-slate-900">Recent Activity</h2>
                <Link to="/orders" className="text-sm font-bold text-sky-600 hover:text-sky-700 bg-sky-50 px-4 py-2 rounded-xl hover:bg-sky-100 transition-colors">
                  View All
                </Link>
              </div>
              
              <div className="bg-white border text-left border-slate-200 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(15,23,42,0.04)] min-h-[300px] flex flex-col">
                {loading ? (
                  <div className="p-6 space-y-4">
                    <Skeleton className="h-28 w-full rounded-2xl" />
                    <Skeleton className="h-28 w-full rounded-2xl" />
                  </div>
                ) : recentOrders.length > 0 ? (
                  recentOrders.map((order, idx) => {
                    const statusInfo = getStatusConfig(order.status || 'PENDING');
                    const isLast = idx === recentOrders.length - 1;
                    
                    return (
                      <Link key={order.id} to={`/orders/${order.id}`} className={`group block focus:outline-none focus:bg-sky-50/50 ${!isLast ? 'border-b border-slate-100' : ''}`}>
                        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-5 hover:bg-slate-50 transition-colors">
                          
                          {/* Left icon placeholder or basic shape since we might not have images for orders natively */}
                          <div className="shrink-0 relative w-20 h-20 sm:w-28 sm:h-28 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden shadow-sm">
                            <Package size={40} className="text-slate-300" />
                            <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-2xl" />
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3 mb-1">
                              <h3 className="font-extrabold text-slate-900 text-lg sm:text-xl truncate group-hover:text-sky-700 transition-colors">
                                Order #{order.id.slice(0, 8).toUpperCase()}
                              </h3>
                              <span className="font-black text-slate-800 text-lg shrink-0">
                                {formatCurrency((order as any).total_amount || (order as any).totalAmount || 0)}
                              </span>
                            </div>
                            
                            <p className="text-sm font-medium text-slate-500 mb-3 truncate">
                              {/* If you add more robust items logic, you could map it here */}
                              Order placed successfully
                            </p>
                            
                            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-4">
                              <span className={`inline-flex items-center justify-center min-w-[110px] gap-2 px-3 py-1.5 rounded-xl text-xs font-bold ring-1 ring-inset ${statusInfo.color.replace('bg-', 'ring-').replace('50', '200')} ${statusInfo.color}`}>
                                <statusInfo.icon size={14} />
                                {statusInfo.text}
                              </span>
                              <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-xl">
                                Ordered: {new Date((order as any).created_at || (order as any).createdAt || new Date()).toLocaleDateString()}
                              </span>
                            </div>
                          </div>

                          {/* Desktop Chevron (Fitts's Law: Visual indicator of clickability) */}
                          <div className="hidden sm:flex shrink-0 w-12 h-12 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-100 group-hover:border-sky-200 group-hover:bg-sky-50 transition-all">
                            <ChevronRight size={24} className="text-slate-400 group-hover:text-sky-600 group-hover:translate-x-1 transition-all" />
                          </div>
                        </div>
                      </Link>
                    );
                  })
                ) : (
                  <div className="flex-col flex items-center justify-center p-8 text-center m-auto relative z-10 flex-1">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                      <Package size={28} />
                    </div>
                    <h3 className="font-bold text-slate-700 mb-1">No recent activity</h3>
                    <p className="text-sm text-slate-500 mb-5">You haven't made any orders yet.</p>
                    <Link to="/products" className="text-sm font-bold bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-xl transition-colors">Start Shopping</Link>
                  </div>
                )}
              </div>
            </section>
          </motion.div>

          {/* Right Column (Quick Actions Sidebar) */}
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="lg:col-span-1 space-y-6">
            
            {/* Action Cards (Mental Models: Familiar shapes and categorizations) */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
              <h3 className="font-extrabold text-xl text-slate-900 mb-5">Quick Actions</h3>
              <div className="space-y-3">
                {[
                  { icon: User, label: 'Personal Details', desc: 'Update name & phone', to: '/dashboard/settings?tab=profile' },
                  { icon: CreditCard, label: 'Payment Methods', desc: 'Manage saved cards', to: '/dashboard/settings?tab=payments' },
                  { icon: LifeBuoy, label: 'Help & Support', desc: 'Contact customer service', to: '/dashboard/settings?tab=support' },
                ].map((action, i) => (
                  <Link key={i} to={action.to} className="group flex items-center gap-4 p-4 rounded-2xl border-2 border-slate-100 hover:border-sky-300 hover:bg-sky-50 transition-all focus:outline-none focus:ring-4 focus:ring-sky-100">
                    <div className="w-14 h-14 shrink-0 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-white group-hover:text-sky-600 group-hover:shadow-sm transition-all">
                      <action.icon size={26} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-[15px] group-hover:text-sky-800">{action.label}</h4>
                      <p className="text-xs text-slate-500 font-bold mt-1">{action.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Support / Help Block */}
            <div className="bg-gradient-to-br from-teal-500 to-sky-600 rounded-3xl p-7 shadow-lg text-white relative overflow-hidden group hover:scale-[1.02] transition-transform">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/20 rounded-full blur-3xl group-hover:bg-white/30 transition-colors" />
              <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-sky-300/30 rounded-full blur-2xl flex" />
              <div className="relative z-10">
                <LifeBuoy size={40} className="text-teal-100 mb-5" />
                <h3 className="font-black text-2xl mb-2">Need Trip Advice?</h3>
                <p className="text-teal-50 text-sm font-medium leading-relaxed mb-6">
                  Our travel experts are ready to curate your ideal Pakistan itinerary.
                </p>
                <button className="w-full py-4 text-center bg-white text-teal-800 font-black rounded-2xl shadow-sm hover:shadow-xl active:scale-[0.98] transition-all ring-4 ring-transparent hover:ring-white/20">
                  Chat with Expert
                </button>
              </div>
            </div>

          </motion.div>
        
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
