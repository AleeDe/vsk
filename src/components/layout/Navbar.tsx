import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ShoppingCart, Menu, X, ChevronDown,
  Hotel, Utensils, FileCheck, Stamp, Backpack, Shirt,
  Coffee, Package, MapPin, Heart, LogOut, Settings,
  LayoutDashboard, Bell, Sun, Moon, Eye, EyeOff, CheckCircle2, AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils';
import type { Listing } from '../../types';
import { fetchCatalogCategories, fetchCatalogListings } from '../../lib/catalogApi';

type NavCategoryItem = {
  label: string;
  href: string;
  icon: typeof Hotel;
  color: string;
  desc: string;
  itemCount?: number;
};

const DEFAULT_SERVICE_NAV: NavCategoryItem[] = [
  { label: 'Accommodation', href: '/services/accommodation', icon: Hotel,       color: 'text-blue-600',   desc: 'Hotels & stays' },
  { label: 'Food Services',  href: '/services/food',          icon: Utensils,    color: 'text-orange-600', desc: 'Restaurants & catering' },
  { label: 'Visa Services',  href: '/services/visa',          icon: Stamp,       color: 'text-green-600',  desc: 'Visa processing' },
  { label: 'Documentation',  href: '/services/documentation', icon: FileCheck,   color: 'text-purple-600', desc: 'Passport & attestation' },
];

const DEFAULT_PRODUCT_NAV: NavCategoryItem[] = [
  { label: 'Travel Accessories', href: '/products/accessories',  icon: Backpack,  color: 'text-teal-600',  desc: 'Bags, gear & more' },
  { label: 'Clothing',           href: '/products/clothing',     icon: Shirt,     color: 'text-pink-600',  desc: 'Travel wear' },
  { label: 'Food & Dry Fruits',  href: '/products/food-items',   icon: Coffee,    color: 'text-amber-600', desc: 'Hunza specialties' },
  { label: 'Essentials',         href: '/products/essentials',   icon: Package,   color: 'text-gray-600',  desc: 'Travel kits & more' },
];

const SERVICE_META_MAP: Record<string, { icon: typeof Hotel; color: string; desc: string }> = {
  accommodation: { icon: Hotel, color: 'text-blue-600', desc: 'Hotels & stays' },
  food: { icon: Utensils, color: 'text-orange-600', desc: 'Restaurants & catering' },
  visa: { icon: Stamp, color: 'text-green-600', desc: 'Visa processing' },
  documentation: { icon: FileCheck, color: 'text-purple-600', desc: 'Passport & attestation' },
};

const PRODUCT_META_MAP: Record<string, { icon: typeof Hotel; color: string; desc: string }> = {
  accessories: { icon: Backpack, color: 'text-teal-600', desc: 'Bags, gear & more' },
  clothing: { icon: Shirt, color: 'text-pink-600', desc: 'Travel wear' },
  food_items: { icon: Coffee, color: 'text-amber-600', desc: 'Hunza specialties' },
  essentials: { icon: Package, color: 'text-gray-600', desc: 'Travel kits & more' },
};

const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate  = useNavigate();
  const [scrolled,       setScrolled]       = useState(false);
  const [servicesOpen,   setServicesOpen]   = useState(false);
  const [productsOpen,   setProductsOpen]   = useState(false);
  const [profileOpen,    setProfileOpen]    = useState(false);
  const [searchQuery,    setSearchQuery]    = useState('');
  const [searchResults,  setSearchResults]  = useState<Listing[]>([]);
  const [searchSourceListings, setSearchSourceListings] = useState<Listing[]>([]);
  const [searchFocused,  setSearchFocused]  = useState(false);
  const [authModalOpen,  setAuthModalOpen]  = useState(false);
  const [authMode,       setAuthMode]       = useState<'login' | 'register' | 'forgot'>('login');
  const [authName,       setAuthName]       = useState('');
  const [authEmail,      setAuthEmail]      = useState('');
  const [authPassword,   setAuthPassword]   = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [resetCooldown, setResetCooldown] = useState(0);
  const [serviceNav, setServiceNav] = useState<NavCategoryItem[]>(DEFAULT_SERVICE_NAV.slice(0, 3));
  const [productNav, setProductNav] = useState<NavCategoryItem[]>(DEFAULT_PRODUCT_NAV.slice(0, 3));
  const searchRef = useRef<HTMLInputElement>(null);

  const totalItems = useCartStore((s) => s.totalItems());
  const toggleCart = useCartStore((s) => s.toggleCart);
  const { user, logout, login, register, requestPasswordReset, isLoading, authError, clearAuthError } = useAuthStore();
  const { mobileMenuOpen, toggleMobileMenu, theme, toggleTheme } = useUIStore();

  const isTransparent = location.pathname === '/' && !scrolled;
  const dashboardHref = user?.role === 'admin'
    ? '/admin/dashboard'
    : user?.role === 'partner'
      ? '/partner/dashboard'
      : '/dashboard';

  // Scroll detection
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Search
  useEffect(() => {
    const loadListings = async () => {
      try {
        const listings = await fetchCatalogListings();
        setSearchSourceListings(listings);
      } catch (error) {
        console.error('Failed to load catalog listings for search:', error);
      }
    };

    void loadListings();
  }, []);

  useEffect(() => {
    const toNavItems = (
      rows: Array<{ name: string; slug: string; itemCount: number }>,
      type: 'SERVICE' | 'PHYSICAL_PRODUCT'
    ): NavCategoryItem[] => {
      const metaMap = type === 'SERVICE' ? SERVICE_META_MAP : PRODUCT_META_MAP;
      const fallbackMeta = type === 'SERVICE'
        ? { icon: Hotel, color: 'text-sky-600', desc: 'Popular service category' }
        : { icon: Package, color: 'text-teal-600', desc: 'Popular product category' };

      const basePath = type === 'SERVICE' ? '/services' : '/products';
      return rows.map((row) => {
        const meta = metaMap[row.slug] ?? fallbackMeta;
        return {
          label: row.name,
          href: `${basePath}/${row.slug}`,
          icon: meta.icon,
          color: meta.color,
          desc: meta.desc,
          itemCount: row.itemCount,
        };
      });
    };

    const loadTopCategories = async () => {
      try {
        const [serviceCategories, productCategories] = await Promise.all([
          fetchCatalogCategories('SERVICE'),
          fetchCatalogCategories('PHYSICAL_PRODUCT'),
        ]);

        const topServices = [...serviceCategories]
          .sort((a, b) => b.itemCount - a.itemCount)
          .slice(0, 3)
          .map((category) => ({ name: category.name, slug: category.slug, itemCount: category.itemCount }));

        const topProducts = [...productCategories]
          .sort((a, b) => b.itemCount - a.itemCount)
          .slice(0, 3)
          .map((category) => ({ name: category.name, slug: category.slug, itemCount: category.itemCount }));

        if (topServices.length > 0) {
          setServiceNav(toNavItems(topServices, 'SERVICE'));
        }

        if (topProducts.length > 0) {
          setProductNav(toNavItems(topProducts, 'PHYSICAL_PRODUCT'));
        }
      } catch (error) {
        console.error('Failed to load navbar categories:', error);
      }
    };

    void loadTopCategories();
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 2) { setSearchResults([]); return; }
    const q = searchQuery.toLowerCase();
    const results = searchSourceListings
      .filter((l) =>
        l.title.toLowerCase().includes(q) ||
        l.categoryName.toLowerCase().includes(q) ||
        l.city?.toLowerCase().includes(q) ||
        l.tags.some((t) => t.includes(q))
      )
      .slice(0, 6);
    setSearchResults(results);
  }, [searchQuery, searchSourceListings]);

  // Close dropdowns on route change
  useEffect(() => {
    setServicesOpen(false);
    setProductsOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (resetCooldown <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setResetCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resetCooldown]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setSearchFocused(false);
    }
  };

  const openAuthModal = (mode: 'login' | 'register' | 'forgot') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
    setAttemptedSubmit(false);
    clearAuthError();
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setRememberMe(true);
    setAttemptedSubmit(false);
    clearAuthError();
  };

  const normalizedEmail = authEmail.trim();
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
  const isNameValid = authName.trim().length >= 3;
  const hasMinPasswordLength = authPassword.length >= 6;
  const hasUppercase = /[A-Z]/.test(authPassword);
  const hasNumber = /\d/.test(authPassword);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(authPassword);
  const passwordsMatch = authMode === 'register' ? authPassword === authConfirmPassword : true;

  const passwordScore = [hasMinPasswordLength, hasUppercase, hasNumber, hasSpecialChar].filter(Boolean).length;
  const passwordStrengthLabel = passwordScore <= 1 ? 'Weak' : passwordScore <= 3 ? 'Good' : 'Strong';
  const passwordStrengthColor = passwordScore <= 1
    ? 'bg-red-500'
    : passwordScore <= 3
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const canSubmit = authMode === 'login'
    ? isEmailValid && authPassword.length > 0
    : authMode === 'register'
      ? isNameValid && isEmailValid && hasMinPasswordLength && passwordsMatch
      : isEmailValid && resetCooldown === 0;

  const resolveRoleAfterLogin = async (): Promise<'admin' | 'partner' | 'customer' | undefined> => {
    for (let attempt = 0; attempt < 15; attempt += 1) {
      const role = useAuthStore.getState().user?.role;
      if (role) {
        return role;
      }
      await new Promise((resolve) => window.setTimeout(resolve, 80));
    }
    return useAuthStore.getState().user?.role;
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);

    if (authMode === 'forgot') {
      if (resetCooldown > 0) {
        toast.error(`Please wait ${resetCooldown}s before requesting another reset link.`);
        return;
      }

      if (!isEmailValid) {
        toast.error('Please enter a valid email address.');
        return;
      }

      const result = await requestPasswordReset(normalizedEmail);
      if (result.error) {
        return;
      }

      toast.success('Password reset link sent. Check your email inbox.');
  setResetCooldown(30);
      setAuthMode('login');
      setAuthPassword('');
      setAuthConfirmPassword('');
      setAttemptedSubmit(false);
      return;
    }

    if (authMode === 'register' && !isNameValid) {
      toast.error('Please enter your full name (at least 3 characters).');
      return;
    }

    if (!isEmailValid || !authPassword.trim()) {
      toast.error('Please provide a valid email and password.');
      return;
    }

    if (authMode === 'register' && !passwordsMatch) {
      toast.error('Passwords do not match.');
      return;
    }

    if (authMode === 'register' && !hasMinPasswordLength) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    const result = authMode === 'login'
      ? await login(normalizedEmail, authPassword)
      : await register({
          name: authName.trim(),
          email: normalizedEmail,
          password: authPassword,
        });

    if (result.error) {
      return;
    }

    if (authMode === 'register') {
      toast.success('Registration successful. Check your email if confirmation is required.');
    } else {
      toast.success('You are now signed in.');

      const role = await resolveRoleAfterLogin();
      if (role === 'admin') {
        closeAuthModal();
        navigate('/admin/dashboard');
        return;
      }

      if (role === 'partner') {
        closeAuthModal();
        navigate('/partner/dashboard');
        return;
      }

      closeAuthModal();
      navigate('/dashboard');
      return;
    }

    closeAuthModal();
  };

  return (
    <>
      <motion.header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isTransparent
            ? 'bg-transparent'
            : 'bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-sm'
        )}
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px] gap-4">

            {/* ─── Logo ─── */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-teal-600 rounded-xl blur-sm opacity-60 group-hover:opacity-80 transition-opacity" />
                <div className="relative w-9 h-9 bg-gradient-to-br from-primary-600 to-teal-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-display font-bold text-base">V</span>
                </div>
              </div>
              <span className={cn(
                'font-display font-bold text-xl tracking-tight transition-colors',
                isTransparent ? 'text-white' : 'text-gray-900'
              )}>
                VSK<span className="gradient-text">.</span>
              </span>
            </Link>

            {/* ─── Desktop Nav ─── */}
            <nav className="hidden lg:flex items-center gap-1">

              {/* Services Dropdown */}
              <div className="relative" onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)}>
                <button className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-sm transition-colors',
                  isTransparent
                    ? 'text-white/90 hover:text-white hover:bg-white/10'
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                )}>
                  Services
                  <ChevronDown size={14} className={cn('transition-transform duration-200', servicesOpen && 'rotate-180')} />
                </button>

                <AnimatePresence>
                  {servicesOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-lifted border border-gray-100 overflow-hidden"
                    >
                      <div className="p-2">
                        <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Service Categories</p>
                        {serviceNav.map((item) => (
                          <Link key={item.href} to={item.href}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors group"
                          >
                            <div className={cn('w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center group-hover:bg-white transition-colors', item.color)}>
                              <item.icon size={18} />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                              <p className="text-xs text-gray-500">{item.desc}{typeof item.itemCount === 'number' ? ` • ${item.itemCount}` : ''}</p>
                            </div>
                          </Link>
                        ))}
                        <div className="border-t border-gray-100 mt-2 pt-2">
                          <Link to="/services" className="flex items-center justify-center py-2 text-sm font-semibold text-primary-600 hover:text-primary-700">
                            View All Services →
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Products Dropdown */}
              <div className="relative" onMouseEnter={() => setProductsOpen(true)} onMouseLeave={() => setProductsOpen(false)}>
                <button className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-sm transition-colors',
                  isTransparent
                    ? 'text-white/90 hover:text-white hover:bg-white/10'
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                )}>
                  Products
                  <ChevronDown size={14} className={cn('transition-transform duration-200', productsOpen && 'rotate-180')} />
                </button>

                <AnimatePresence>
                  {productsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-lifted border border-gray-100 overflow-hidden"
                    >
                      <div className="p-2">
                        <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Product Categories</p>
                        {productNav.map((item) => (
                          <Link key={item.href} to={item.href}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors group"
                          >
                            <div className={cn('w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center group-hover:bg-white transition-colors', item.color)}>
                              <item.icon size={18} />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                              <p className="text-xs text-gray-500">{item.desc}{typeof item.itemCount === 'number' ? ` • ${item.itemCount}` : ''}</p>
                            </div>
                          </Link>
                        ))}
                        <div className="border-t border-gray-100 mt-2 pt-2">
                          <Link to="/products" className="flex items-center justify-center py-2 text-sm font-semibold text-teal-600 hover:text-teal-700">
                            View All Products →
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link to="/destinations" className={cn(
                'px-4 py-2 rounded-xl font-semibold text-sm transition-colors',
                isTransparent
                  ? 'text-white/90 hover:text-white hover:bg-white/10'
                  : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
              )}>
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} />
                  Destinations
                </span>
              </Link>
            </nav>

            {/* ─── Search Bar ─── */}
            <div className="hidden md:flex flex-1 max-w-md relative">
              <form onSubmit={handleSearchSubmit} className="w-full">
                <div className={cn(
                  'relative flex items-center h-11 rounded-2xl transition-all duration-200',
                  isTransparent
                    ? 'bg-white/15 backdrop-blur-sm border border-white/20 focus-within:bg-white/25 focus-within:ring-2 focus-within:ring-white/25'
                    : 'bg-gray-100 border border-transparent focus-within:bg-white focus-within:border-sky-200 focus-within:ring-2 focus-within:ring-sky-100 focus-within:shadow-md'
                )}>
                  <Search size={16} className={cn('absolute left-3.5 flex-shrink-0', isTransparent ? 'text-white/70' : 'text-gray-400')} />
                  <input
                    ref={searchRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                    placeholder="Search hotels, products, visa..."
                    className={cn(
                      'w-full pl-10 pr-4 py-2.5 bg-transparent text-sm appearance-none border-0 outline-none ring-0 shadow-none focus:border-0 focus:outline-none focus:ring-0',
                      isTransparent ? 'text-white placeholder-white/60' : 'text-gray-800 placeholder-gray-400'
                    )}
                  />
                </div>
              </form>

              {/* Search Dropdown */}
              <AnimatePresence>
                {searchFocused && searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-lifted border border-gray-100 overflow-hidden z-50"
                  >
                    <div className="p-2">
                      <p className="px-3 py-1.5 text-xs text-gray-400 font-medium">Search results</p>
                      {searchResults.map((result) => (
                        <Link
                          key={result.id}
                          to={result.type === 'SERVICE' ? `/services/${result.categorySlug}/${result.id}` : `/product/${result.id}`}
                          className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 rounded-xl transition-colors"
                          onClick={() => setSearchQuery('')}
                        >
                          <img src={result.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">{result.title}</p>
                            <p className="text-xs text-gray-500">{result.categoryName}</p>
                          </div>
                          <Badge variant={result.type === 'SERVICE' ? 'service' : 'product'} size="xs">
                            {result.type === 'SERVICE' ? 'Service' : 'Product'}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ─── Right Actions ─── */}
            <div className="flex items-center gap-2">

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className={cn(
                  'hidden lg:flex w-9 h-9 items-center justify-center rounded-xl transition-colors',
                  isTransparent ? 'text-white/80 hover:bg-white/10' : 'text-gray-500 hover:bg-gray-100'
                )}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              {/* Cart */}
              <button
                onClick={toggleCart}
                className={cn(
                  'relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200',
                  isTransparent
                    ? 'text-white/90 hover:bg-white/15'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                <ShoppingCart size={20} />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      key="badge"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1"
                    >
                      {totalItems > 99 ? '99+' : totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* User Menu */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className={cn(
                      'flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl transition-colors',
                      isTransparent ? 'text-white hover:bg-white/15' : 'text-gray-700 hover:bg-gray-100'
                    )}
                  >
                    <img
                      src={user.avatar ?? `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                      alt={user.name}
                      className="w-7 h-7 rounded-lg object-cover border-2 border-white/30"
                    />
                    <span className="text-sm font-semibold hidden sm:block">{user.name.split(' ')[0]}</span>
                    <ChevronDown size={14} className={cn('transition-transform', profileOpen && 'rotate-180')} />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-lifted border border-gray-100 overflow-hidden"
                      >
                        {/* User info */}
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="font-semibold text-gray-900 text-sm">{user.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                          <Badge variant={user.role === 'admin' ? 'red' : user.role === 'partner' ? 'teal' : 'default'} size="xs" className="mt-1 capitalize">
                            {user.role}
                          </Badge>
                        </div>
                        <div className="p-2">
                          {[
                            { label: 'Dashboard',    icon: LayoutDashboard, href: dashboardHref },
                            { label: 'Wishlist',     icon: Heart,           href: '/dashboard/wishlist' },
                            { label: 'Notifications',icon: Bell,            href: '/dashboard/notifications' },
                            { label: 'Settings',     icon: Settings,        href: '/dashboard/settings' },
                          ].map((item) => (
                            <Link key={item.href} to={item.href}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-gray-50 text-sm text-gray-700 hover:text-gray-900 transition-colors"
                              onClick={() => setProfileOpen(false)}
                            >
                              <item.icon size={15} className="text-gray-400" />
                              {item.label}
                            </Link>
                          ))}
                          {user.role === 'partner' && (
                            <Link to="/partner/dashboard"
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-teal-50 text-sm text-teal-700 font-medium transition-colors"
                              onClick={() => setProfileOpen(false)}
                            >
                              <LayoutDashboard size={15} />
                              Partner Portal
                            </Link>
                          )}
                          {user.role === 'admin' && (
                            <Link to="/admin/dashboard"
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-red-50 text-sm text-red-700 font-medium transition-colors"
                              onClick={() => setProfileOpen(false)}
                            >
                              <Settings size={15} />
                              Admin Panel
                            </Link>
                          )}
                          <button
                            onClick={() => { void logout(); setProfileOpen(false); }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-red-50 text-sm text-red-600 transition-colors mt-1 border-t border-gray-100 pt-3"
                          >
                            <LogOut size={15} />
                            Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant={isTransparent ? 'glass' : 'ghost'}
                    size="sm"
                    onClick={() => openAuthModal('login')}
                  >
                    Sign In
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => openAuthModal('register')}>
                    Get Started
                  </Button>
                </div>
              )}

              {/* Mobile menu */}
              <button
                onClick={toggleMobileMenu}
                className={cn(
                  'lg:hidden flex items-center justify-center w-10 h-10 rounded-xl',
                  isTransparent ? 'text-white hover:bg-white/15' : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* ─── Mobile Menu ─── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={toggleMobileMenu}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-white z-50 lg:hidden overflow-y-auto shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <span className="font-display font-bold text-xl">VSK<span className="gradient-text">.</span></span>
                <button onClick={toggleMobileMenu} className="p-2 rounded-xl hover:bg-gray-100">
                  <X size={20} className="text-gray-600" />
                </button>
              </div>

              {/* Search */}
              <div className="p-4">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              {/* Navigation */}
              <nav className="px-4 pb-6 space-y-1">
                <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Services</p>
                {serviceNav.map((item) => (
                  <Link key={item.href} to={item.href}
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div className={cn('w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center', item.color)}>
                      <item.icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                  </Link>
                ))}

                <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mt-4">Products</p>
                {productNav.map((item) => (
                  <Link key={item.href} to={item.href}
                    onClick={toggleMobileMenu}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div className={cn('w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center', item.color)}>
                      <item.icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                  </Link>
                ))}
              </nav>

              {/* Auth */}
              <div className="p-4 border-t border-gray-100">
                {user ? (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                    <img
                      src={user.avatar ?? `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                      alt={user.name}
                      className="w-10 h-10 rounded-xl"
                    />
                    <div>
                      <p className="text-sm font-semibold">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        toggleMobileMenu();
                        openAuthModal('login');
                      }}
                    >
                      Sign In
                    </Button>
                    <Button
                      variant="primary"
                      className="w-full"
                      onClick={() => {
                        toggleMobileMenu();
                        openAuthModal('register');
                      }}
                    >
                      Get Started
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {authModalOpen && !user && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 z-[60]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeAuthModal}
            />
            <motion.div
              className="fixed inset-0 z-[70] flex items-center justify-center px-4"
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-sky-50 to-teal-50 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">VSK Account</p>
                    <h3 className="text-lg font-bold text-slate-900">
                      {authMode === 'login' ? 'Welcome back' : authMode === 'register' ? 'Create your account' : 'Reset your password'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {authMode === 'login'
                        ? 'Sign in to continue your bookings and orders.'
                        : authMode === 'register'
                          ? 'Get started in less than a minute.'
                          : 'Enter your email to receive a secure reset link.'}
                    </p>
                  </div>
                  <button
                    onClick={closeAuthModal}
                    className="w-9 h-9 rounded-lg hover:bg-white text-slate-500 flex items-center justify-center"
                    aria-label="Close auth modal"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="px-5 pt-4">
                  <div className="grid grid-cols-2 bg-slate-100 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => {
                        clearAuthError();
                        setAuthMode('login');
                        setAttemptedSubmit(false);
                      }}
                      className={cn(
                        'rounded-lg py-2 text-sm font-semibold transition-colors',
                        authMode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      )}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearAuthError();
                        setAuthMode('register');
                        setAttemptedSubmit(false);
                      }}
                      className={cn(
                        'rounded-lg py-2 text-sm font-semibold transition-colors',
                        authMode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      )}
                    >
                      Sign Up
                    </button>
                  </div>
                </div>

                <form onSubmit={handleAuthSubmit} className="p-5 space-y-3">
                  {authMode === 'register' && (
                    <div>
                      <label className="text-sm font-medium text-slate-700">Full Name</label>
                      <input
                        type="text"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className={cn(
                          'mt-1 w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary-500',
                          attemptedSubmit && !isNameValid ? 'border-red-300 bg-red-50/40' : 'border-slate-200'
                        )}
                        placeholder="Ayesha Khan"
                        autoComplete="name"
                        aria-invalid={attemptedSubmit && !isNameValid}
                      />
                      {attemptedSubmit && !isNameValid && (
                        <p className="mt-1 text-xs text-red-600">Please enter at least 3 characters.</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-medium text-slate-700">Email</label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className={cn(
                        'mt-1 w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary-500',
                        attemptedSubmit && !isEmailValid ? 'border-red-300 bg-red-50/40' : 'border-slate-200'
                      )}
                      placeholder="you@example.com"
                      autoComplete="email"
                      aria-invalid={attemptedSubmit && !isEmailValid}
                    />
                    {attemptedSubmit && !isEmailValid && (
                      <p className="mt-1 text-xs text-red-600">Please enter a valid email address.</p>
                    )}
                  </div>

                  {authMode !== 'forgot' && (
                  <div>
                    <label className="text-sm font-medium text-slate-700">Password</label>
                    <div className="relative mt-1">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className={cn(
                          'w-full rounded-xl border px-3 py-2.5 pr-11 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary-500',
                          attemptedSubmit && !hasMinPasswordLength ? 'border-red-300 bg-red-50/40' : 'border-slate-200'
                        )}
                        placeholder="Enter your password"
                        autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                        aria-invalid={attemptedSubmit && !hasMinPasswordLength}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>

                    {authMode === 'register' && authPassword.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all', passwordStrengthColor)}
                            style={{ width: `${Math.max(20, (passwordScore / 4) * 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500">
                          Strength: <span className="font-semibold text-slate-700">{passwordStrengthLabel}</span>
                        </p>
                      </div>
                    )}

                    {attemptedSubmit && !hasMinPasswordLength && (
                      <p className="mt-1 text-xs text-red-600">Password must be at least 6 characters.</p>
                    )}
                  </div>
                  )}

                  {authMode === 'register' && (
                    <div>
                      <label className="text-sm font-medium text-slate-700">Confirm Password</label>
                      <div className="relative mt-1">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={authConfirmPassword}
                          onChange={(e) => setAuthConfirmPassword(e.target.value)}
                          className={cn(
                            'w-full rounded-xl border px-3 py-2.5 pr-11 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary-500',
                            attemptedSubmit && !passwordsMatch ? 'border-red-300 bg-red-50/40' : 'border-slate-200'
                          )}
                          placeholder="Re-enter your password"
                          autoComplete="new-password"
                          aria-invalid={attemptedSubmit && !passwordsMatch}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center"
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        >
                          {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {authConfirmPassword.length > 0 && (
                        <p className={cn('mt-1 text-xs inline-flex items-center gap-1', passwordsMatch ? 'text-emerald-600' : 'text-red-600')}>
                          {passwordsMatch ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                          {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                        </p>
                      )}
                    </div>
                  )}

                  {authMode === 'login' && (
                    <div className="flex items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 accent-primary-600"
                        />
                        Keep me signed in
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          clearAuthError();
                          setAuthMode('forgot');
                          setAuthPassword('');
                          setAuthConfirmPassword('');
                          setAttemptedSubmit(false);
                        }}
                        className="text-sm font-semibold text-primary-600 hover:text-primary-700"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  {authMode === 'forgot' && resetCooldown > 0 && (
                    <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">
                      You can request another reset email in {resetCooldown}s.
                    </p>
                  )}

                  {authError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 inline-flex items-center gap-2">
                      <AlertCircle size={15} />
                      {authError}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full"
                    loading={isLoading}
                    disabled={!canSubmit}
                  >
                    {authMode === 'login'
                      ? 'Sign In'
                      : authMode === 'register'
                        ? 'Create Account'
                        : resetCooldown > 0
                          ? `Retry in ${resetCooldown}s`
                          : 'Send Reset Link'}
                  </Button>

                  <p className="text-[11px] text-slate-400 text-center pt-1">
                    By continuing, you agree to our Terms and Privacy Policy.
                  </p>
                </form>

                <div className="px-5 pb-5 text-sm text-slate-500">
                  {authMode === 'forgot' ? (
                    <>
                      Remembered your password?{' '}
                      <button
                        type="button"
                        className="font-semibold text-primary-600 hover:text-primary-700"
                        onClick={() => {
                          clearAuthError();
                          setAttemptedSubmit(false);
                          setAuthMode('login');
                        }}
                      >
                        Back to sign in
                      </button>
                    </>
                  ) : (
                    <>
                      {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                      <button
                        type="button"
                        className="font-semibold text-primary-600 hover:text-primary-700"
                        onClick={() => {
                          clearAuthError();
                          setAttemptedSubmit(false);
                          setAuthMode(authMode === 'login' ? 'register' : 'login');
                        }}
                      >
                        {authMode === 'login' ? 'Create one' : 'Sign in'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
