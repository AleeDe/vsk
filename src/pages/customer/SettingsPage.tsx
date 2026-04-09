import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { 
  User, CreditCard, Bell, Shield, LifeBuoy, 
  MessageSquare, Send, CheckCircle2, HelpCircle, 
  CreditCard as CardIcon, Plus, Trash2, AlertCircle
} from 'lucide-react';

type UserSettingsRow = {
  marketing_emails: boolean;
  order_updates: boolean;
  wishlist_alerts: boolean;
  push_notifications: boolean;
  preferred_currency: string;
};

const DEFAULT_SETTINGS: UserSettingsRow = {
  marketing_emails: true,
  order_updates: true,
  wishlist_alerts: true,
  push_notifications: false,
  preferred_currency: 'PKR',
};

const MOCK_CARDS = [
  { id: '1', brand: 'Visa', last4: '4242', exp: '12/28', isDefault: true },
  { id: '2', brand: 'Mastercard', last4: '8811', exp: '08/27', isDefault: false }
];

const TABS = [
  { id: 'profile', label: 'Personal Details', icon: User },
  { id: 'payments', label: 'Payment Methods', icon: CreditCard },
  { id: 'preferences', label: 'Preferences', icon: Bell },
  { id: 'support', label: 'Help & Support', icon: LifeBuoy },
];

const SettingsPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'profile';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [settings, setSettings] = useState<UserSettingsRow>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [chatMessage, setChatMessage] = useState('');
  const [chatSent, setChatSent] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const [{ data: profileData, error: profileError }, { data: settingsData, error: settingsError }] = await Promise.all([
        supabase
          .from('profiles')
          .select('full_name, phone')
          .eq('id', user.id)
          .maybeSingle(),
        supabase
          .from('user_settings')
          .select('marketing_emails, order_updates, wishlist_alerts, push_notifications, preferred_currency')
          .eq('user_id', user.id)
          .maybeSingle(),
      ]);

      if (profileError) {
        toast.error(profileError.message);
      }

      if (settingsError) {
        toast.error(settingsError.message);
      }

      setFullName(profileData?.full_name ?? user.name ?? '');
      setPhone(profileData?.phone ?? user.phone ?? '');
      setSettings(settingsData ?? DEFAULT_SETTINGS);
      setLoading(false);
    };

    void loadData();
  }, [user]);

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    setChatSent(true);
    setChatMessage('');
    toast.success('Message sent! An expert will reply within 5 minutes.');
    setTimeout(() => setChatSent(false), 4000);
  };

  const updateSetting = (key: keyof UserSettingsRow, value: string | boolean) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const saveChanges = async () => {
    if (!user) return;

    setSaving(true);

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), phone: phone.trim() || null })
      .eq('id', user.id);

    if (profileError) {
      setSaving(false);
      toast.error(profileError.message);
      return;
    }

    const { error: settingsError } = await supabase
      .from('user_settings')
      .upsert(
        {
          user_id: user.id,
          ...settings,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

    setSaving(false);

    if (settingsError) {
      toast.error(settingsError.message);
      return;
    }

    toast.success('Settings updated successfully.');
  };

  if (!user) {
    return (
      <div className="pt-28 pb-16 min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center border border-slate-100">
          <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h1 className="text-2xl font-black text-slate-900 mb-2">Access Denied</h1>
          <p className="text-slate-500 font-medium">Please sign in to manage your account settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-16 min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Account Settings</h1>
          <p className="mt-2 text-slate-500 font-medium text-lg">Manage your details, payments, and preferences.</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Vertical Tabs Navigation (Hick's Law: Distinct, readable chunking) */}
          <div className="lg:col-span-3 flex overflow-x-auto lg:flex-col gap-2 pb-4 lg:pb-0 no-scrollbar">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`flex items-center gap-3 px-5 py-4 rounded-2xl w-full text-left font-bold transition-all whitespace-nowrap shrink-0 lg:shrink outline-none focus-visible:ring-4 focus-visible:ring-sky-100 ${
                  currentTab === tab.id 
                    ? 'bg-white text-sky-700 shadow-[0_8px_30px_rgba(15,23,42,0.04)] border-2 border-sky-100 scale-[1.02]' 
                    : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-800 border-2 border-transparent'
                }`}
              >
                <tab.icon size={20} className={currentTab === tab.id ? 'text-sky-600' : 'text-slate-400'} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="lg:col-span-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-3xl border border-slate-200 shadow-[0_8px_30px_rgba(15,23,42,0.04)] p-6 sm:p-10"
              >
                
                {/* ─── Profile Tab ───────────────────────────────────────── */}
                {currentTab === 'profile' && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Personal Details</h2>
                      <p className="text-slate-500 font-medium">Update your name, email, and contact number.</p>
                    </div>

                    {loading ? (
                      <div className="h-40 flex items-center justify-center text-slate-400 font-medium animate-pulse">Loading profile data...</div>
                    ) : (
                      <div className="space-y-6 max-w-2xl">
                        <label className="block space-y-2 group cursor-text">
                          <span className="text-sm font-bold text-slate-700">Full Name</span>
                          <input
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 text-slate-900 font-semibold focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100 outline-none transition-all group-hover:border-slate-200"
                            placeholder="e.g. John Doe"
                          />
                        </label>
                        <label className="block space-y-2 group cursor-text">
                          <span className="text-sm font-bold text-slate-700">Phone Number</span>
                          <input
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 text-slate-900 font-semibold focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100 outline-none transition-all group-hover:border-slate-200"
                            placeholder="+92 300 1234567"
                          />
                        </label>
                        <label className="block space-y-2 opacity-60">
                          <span className="text-sm font-bold text-slate-700">Email Address (Read-only)</span>
                          <input
                            value={user.email}
                            disabled
                            className="w-full bg-slate-100 border-2 border-slate-100 rounded-2xl px-5 py-4 text-slate-900 font-semibold cursor-not-allowed"
                          />
                        </label>

                        <div className="pt-4 border-t border-slate-100 flex justify-end">
                          <Button size="lg" onClick={() => void saveChanges()} loading={saving} className="px-8 rounded-xl font-bold bg-slate-900 hover:bg-slate-800 text-white border border-transparent hover:border-slate-700">
                            Save Changes
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ─── Payments Tab ──────────────────────────────────────── */}
                {currentTab === 'payments' && (
                  <div className="space-y-8">
                    <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
                      <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Payment Methods</h2>
                        <p className="text-slate-500 font-medium">Manage your saved cards and checkout preferences.</p>
                      </div>
                      <Button variant="secondary" className="rounded-xl font-bold bg-sky-50 text-sky-700 hover:bg-sky-100 border-0" rightIcon={<Plus size={18} />}>
                        Add New Card
                      </Button>
                    </div>

                    <div className="space-y-4">
                      {MOCK_CARDS.map((card) => (
                        <div key={card.id} className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${card.isDefault ? 'border-sky-200 bg-sky-50/30 shadow-sm' : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'}`}>
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-10 bg-white border border-slate-200 rounded-lg flex items-center justify-center shadow-sm">
                              <CardIcon className={card.brand === 'Visa' ? 'text-blue-700' : 'text-orange-500'} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 flex items-center gap-2">
                                {card.brand} ending in •••• {card.last4}
                                {card.isDefault && <span className="px-2 py-0.5 bg-sky-100 text-sky-700 text-xs rounded-md">Default</span>}
                              </p>
                              <p className="text-xs text-slate-500 font-medium mt-0.5">Expires {card.exp}</p>
                            </div>
                          </div>
                          <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100" title="Remove card">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-4 mt-8">
                      <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                        <Shield className="text-emerald-600 shrink-0" size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-base text-slate-800">Bank-level Security</h4>
                        <p className="text-sm text-slate-500 font-medium mt-1 leading-relaxed max-w-2xl">
                          Your card details are fully encrypted and securely stored by our PCI-DSS compliant payment provider. VSK does not store your direct card numbers.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ─── Preferences Tab ──────────────────────────────────── */}
                {currentTab === 'preferences' && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Preferences</h2>
                      <p className="text-slate-500 font-medium">Control notifications and interface currency.</p>
                    </div>
                    
                    {loading ? (
                      <div className="h-40 flex items-center justify-center text-slate-400 font-medium animate-pulse">Loading preferences...</div>
                    ) : (
                      <div className="space-y-6 max-w-2xl bg-white">
                        <label className="flex items-center justify-between p-5 rounded-2xl border-2 border-slate-100 hover:border-sky-200 hover:bg-sky-50/30 transition-all cursor-pointer group">
                          <div>
                            <span className="font-bold text-slate-800 block mb-1">Order updates by email</span>
                            <span className="text-sm text-slate-500 font-medium">Get notifications about trip bookings and product shipments.</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.order_updates}
                            onChange={(e) => updateSetting('order_updates', e.target.checked)}
                            className="w-5 h-5 rounded accent-sky-600 focus:ring-sky-500 cursor-pointer transition-transform group-hover:scale-110"
                          />
                        </label>
                        <label className="flex items-center justify-between p-5 rounded-2xl border-2 border-slate-100 hover:border-sky-200 hover:bg-sky-50/30 transition-all cursor-pointer group">
                          <div>
                            <span className="font-bold text-slate-800 block mb-1">Wishlist alerts</span>
                            <span className="text-sm text-slate-500 font-medium">Notify me when saved items change price or sell out.</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.wishlist_alerts}
                            onChange={(e) => updateSetting('wishlist_alerts', e.target.checked)}
                            className="w-5 h-5 rounded accent-sky-600 focus:ring-sky-500 cursor-pointer transition-transform group-hover:scale-110"
                          />
                        </label>
                        <label className="block space-y-2 mt-6 max-w-xs group cursor-pointer">
                          <span className="text-sm font-bold text-slate-700">Preferred Currency</span>
                          <select
                            value={settings.preferred_currency}
                            onChange={(e) => updateSetting('preferred_currency', e.target.value)}
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 text-slate-900 font-bold focus:border-sky-300 focus:bg-white outline-none transition-colors appearance-none cursor-pointer"
                          >
                            <option value="PKR">PKR (₨)</option>
                            <option value="USD">USD ($)</option>
                            <option value="AED">AED (د.إ)</option>
                          </select>
                        </label>
                        <div className="pt-4 border-t border-slate-100 flex justify-end">
                          <Button size="lg" onClick={() => void saveChanges()} loading={saving} className="px-8 rounded-xl font-bold bg-slate-900 hover:bg-slate-800 text-white border border-transparent hover:border-slate-700">
                            Save Preferences
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ─── Support / Chat Tab ────────────────────────────────── */}
                {currentTab === 'support' && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Help & Support</h2>
                      <p className="text-slate-500 font-medium">Chat directly with a travel expert or view our FAQs.</p>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                      {/* Expert Chat Box */}
                      <div className="bg-slate-50 border-2 border-slate-100 rounded-3xl p-6 md:p-8 flex flex-col justify-between min-h-[340px]">
                        <div>
                          <div className="w-14 h-14 bg-sky-200 text-sky-700 rounded-2xl flex items-center justify-center mb-5 shadow-sm border border-sky-300">
                            <MessageSquare size={28} />
                          </div>
                          <h3 className="font-extrabold text-xl text-slate-900 mb-2">Live Trip Expert</h3>
                          <p className="text-sm font-medium text-slate-500 mb-8 leading-relaxed">Planning a complicated itinerary to the North? Looking for a specific item? Drop us a message.</p>
                        </div>

                        {chatSent ? (
                          <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-5 flex items-center gap-4 text-emerald-800 animate-in fade-in slide-in-from-bottom-2 shadow-sm">
                            <CheckCircle2 className="shrink-0" size={24} />
                            <span className="font-bold text-sm">Message Sent! An expert holds your request safely.</span>
                          </div>
                        ) : (
                          <form onSubmit={handleSupportSubmit} className="relative group">
                            <textarea 
                              rows={4} 
                              value={chatMessage}
                              onChange={(e)=>setChatMessage(e.target.value)}
                              placeholder="Type your question here..."
                              className="w-full bg-white border-2 border-slate-200 rounded-2xl p-5 pr-14 text-sm font-semibold text-slate-900 focus:border-sky-400 focus:ring-4 focus:ring-sky-100 outline-none resize-none transition-all shadow-sm"
                            />
                            <button type="submit" disabled={!chatMessage.trim()} className="absolute bottom-4 right-4 p-3 bg-sky-600 text-white rounded-xl hover:bg-sky-700 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:hover:bg-sky-600 transition-all shadow-md shadow-sky-600/30">
                              <Send size={18} />
                            </button>
                          </form>
                        )}
                      </div>

                      {/* FAQs & Contact */}
                      <div className="space-y-4">
                        <div className="p-6 bg-white border-2 border-slate-100 rounded-3xl hover:border-sky-300 hover:bg-sky-50 transition-colors shadow-[0_8px_30px_rgba(15,23,42,0.02)] cursor-pointer group flex flex-col justify-center">
                          <h4 className="font-extrabold text-lg text-slate-800 group-hover:text-sky-800 flex items-center gap-3">
                            <HelpCircle size={22} className="text-slate-400 group-hover:text-sky-600" /> 
                            Browse FAQs
                          </h4>
                          <p className="text-sm text-slate-500 font-medium mt-2 md:pl-8">Answers regarding refunds, flights, visas, and product shipping rules.</p>
                        </div>
                        <div className="p-6 bg-white border-2 border-slate-100 rounded-3xl hover:border-slate-200 transition-colors shadow-[0_8px_30px_rgba(15,23,42,0.02)]">
                          <h4 className="font-extrabold text-lg text-slate-800 mb-1">Email Us</h4>
                          <a href="mailto:support@vsk.com" className="text-sky-600 font-bold hover:underline">support@vsk.com</a>
                        </div>
                        <div className="p-6 bg-white border-2 border-slate-100 rounded-3xl hover:border-slate-200 transition-colors shadow-[0_8px_30px_rgba(15,23,42,0.02)]">
                          <h4 className="font-extrabold text-lg text-slate-800 mb-1">Call Support (24/7)</h4>
                          <p className="text-slate-600 font-bold">+92 (800) 123-4567</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
