import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'framer-motion';
import {
  Search, MapPin, ArrowRight,
  Hotel, Utensils, Stamp, FileCheck, Backpack, ChevronRight, ChevronLeft,
  Shield, Zap, Globe, TrendingUp, Quote, CheckCircle, Star, Sparkles,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Rating } from '../../components/ui/Rating';
import { formatCurrency } from '../../lib/utils';
import {
  fetchCatalogDestinations,
  fetchCatalogListings,
  fetchCatalogTestimonials,
  type Destination,
  type Testimonial,
} from '../../lib/catalogApi';
import { useCartStore } from '../../store/cartStore';
import { toast } from 'sonner';
import type { Listing } from '../../types';

// ─── Animation variants ───────────────────────────────────────────────────────
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};
const stagger: Variants = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.08 } },
};

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const MagneticWrap: React.FC<{ children: React.ReactNode; strength?: number; className?: string; disabled?: boolean }> = ({
  children,
  strength = 16,
  className,
  disabled = false,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 18, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 220, damping: 18, mass: 0.6 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    x.set((offsetX / rect.width) * strength);
    y.set((offsetY / rect.height) * strength);
  };

  const onLeave = () => {
    if (disabled) return;
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={disabled ? undefined : { x: springX, y: springY }}
      onMouseMove={disabled ? undefined : onMove}
      onMouseLeave={disabled ? undefined : onLeave}
    >
      {children}
    </motion.div>
  );
};

// ─── Section observer wrapper ─────────────────────────────────────────────────
const Section: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} variants={stagger} initial="hidden" animate={inView ? 'show' : 'hidden'} className={className}>
      {children}
    </motion.div>
  );
};

// ─── Listing Card ─────────────────────────────────────────────────────────────
const ListingCard: React.FC<{ listing: Listing }> = ({ listing }) => {
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      listingId: listing.id,
      type: listing.type,
      title: listing.title,
      image: listing.images[0],
      price: listing.price,
      currency: listing.currency,
      quantity: 1,
      vendorName: listing.vendorName,
      categoryName: listing.categoryName,
      stock: listing.stock,
      cashOnDeliveryAvailable: listing.cashOnDelivery,
    });
    toast.success(`Added to cart!`, { description: listing.title });
  };

  const href = listing.type === 'SERVICE'
    ? `/services/${listing.categorySlug}/${listing.id}`
    : `/product/${listing.id}`;

  return (
    <motion.div variants={fadeUp}>
      <Link to={href} className="block">
        <div className="group h-full rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.14)]">
          {/* Image */}
          <div className="relative overflow-hidden aspect-[4/3] rounded-t-2xl">
            <img
              src={listing.images[0]}
              alt={listing.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
            {/* Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            <div className="absolute top-3 left-3 flex gap-1.5">
              <Badge variant={listing.type === 'SERVICE' ? 'service' : 'product'} size="sm">
                {listing.type === 'SERVICE' ? 'Service' : 'Product'}
              </Badge>
              {listing.featured && (
                <Badge variant="gradient" size="sm">Popular</Badge>
              )}
            </div>
            {listing.originalPrice && (
              <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
                -{Math.round((1 - listing.price / listing.originalPrice) * 100)}%
              </div>
            )}
            {listing.type === 'PHYSICAL_PRODUCT' && listing.stock !== undefined && listing.stock < 10 && (
              <div className="absolute bottom-3 left-3 bg-black/70 text-white text-xs font-medium px-2 py-1 rounded-lg backdrop-blur-sm">
                Only {listing.stock} left!
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-2 flex-1 group-hover:text-sky-700 transition-colors">
                {listing.title}
              </h3>
            </div>

            <div className="flex items-center gap-1.5 mb-3">
              {listing.city && (
                <>
                  <MapPin size={12} className="text-gray-400 flex-shrink-0" />
                  <span className="text-xs text-gray-500">{listing.city}</span>
                  <span className="text-gray-200">·</span>
                </>
              )}
              <span className="text-xs text-gray-500">{listing.vendorName}</span>
            </div>

            <Rating value={listing.rating} count={listing.reviewCount} size="sm" />

            <div className="flex flex-col mt-4 pt-3 border-t border-gray-100 gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-1">
                  <span className="font-extrabold text-gray-900 text-lg">{formatCurrency(listing.price)}</span>
                  {listing.type === 'SERVICE' && (
                    <span className="text-xs text-gray-500 font-medium">/night</span>
                  )}
                </div>
                {listing.originalPrice && (
                  <span className="text-xs text-gray-400 line-through font-medium bg-red-50 text-red-600 px-2 py-0.5 rounded-md">
                    {formatCurrency(listing.originalPrice)}
                  </span>
                )}
              </div>
              <button
                onClick={handleAdd}
                className="w-full py-2.5 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white hover:shadow-md hover:shadow-sky-600/20 text-sm font-bold rounded-xl transition-all duration-200 active:scale-[0.98]"
              >
                {listing.type === 'SERVICE' ? 'Book Now' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

// ─── Homepage ──────────────────────────────────────────────────────────────────
const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLElement | null>(null);
  const featuredSliderRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [searchTab, setSearchTab] = useState<'services' | 'products'>('services');
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [activeServiceIndex, setActiveServiceIndex] = useState(0);
  const [isSliderHovered, setIsSliderHovered] = useState(false);
  const [featuredListings, setFeaturedListings] = useState<Listing[]>([]);
  const [popularDestinations, setPopularDestinations] = useState<Destination[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const heroBgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.18]);
  const heroContentY = useTransform(scrollYProgress, [0, 1], [0, -64]);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.22]);

  const services = featuredListings.filter(l => l.type === 'SERVICE').slice(0, 8);
  const products = featuredListings.filter(l => l.type === 'PHYSICAL_PRODUCT').slice(0, 4);
  const headlineWords = ['From', 'One', 'Smart', 'Dashboard'];

  useEffect(() => {
    const loadHomepageData = async () => {
      try {
        const [listings, destinations, testimonialRows] = await Promise.all([
          fetchCatalogListings(),
          fetchCatalogDestinations(),
          fetchCatalogTestimonials(),
        ]);

        setFeaturedListings(listings.filter((item) => item.featured));
        setPopularDestinations(destinations);
        setTestimonials(testimonialRows);
      } catch (error) {
        console.error('Failed to load homepage catalog data:', error);
        toast.error('Failed to load homepage content.');
      }
    };

    void loadHomepageData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTab === 'services') navigate(`/services?q=${searchQuery}&location=${location}`);
    else navigate(`/products?q=${searchQuery}`);
  };

  const scrollFeaturedStays = (direction: 'left' | 'right') => {
    if (!featuredSliderRef.current) return;
    const container = featuredSliderRef.current;
    const firstCard = container.children[0] as HTMLElement | undefined;
    const secondCard = container.children[1] as HTMLElement | undefined;
    const step = secondCard
      ? Math.max(1, secondCard.offsetLeft - firstCard!.offsetLeft)
      : Math.max(1, firstCard?.clientWidth ?? 320);

    const nextIndex = direction === 'left'
      ? Math.max(0, activeServiceIndex - 1)
      : Math.min(services.length - 1, activeServiceIndex + 1);

    container.scrollTo({
      left: nextIndex * step,
      behavior: 'smooth',
    });

    setActiveServiceIndex(nextIndex);
  };

  useEffect(() => {
    const container = featuredSliderRef.current;
    if (!container) return;

    const updateActiveIndex = () => {
      const firstCard = container.children[0] as HTMLElement | undefined;
      const secondCard = container.children[1] as HTMLElement | undefined;
      const step = secondCard
        ? Math.max(1, secondCard.offsetLeft - firstCard!.offsetLeft)
        : Math.max(1, firstCard?.clientWidth ?? 320);

      const index = Math.min(
        services.length - 1,
        Math.max(0, Math.round(container.scrollLeft / step))
      );

      setActiveServiceIndex(index);
    };

    container.addEventListener('scroll', updateActiveIndex, { passive: true });
    return () => container.removeEventListener('scroll', updateActiveIndex);
  }, [services.length]);

  useEffect(() => {
    if (shouldReduceMotion || isSliderHovered || services.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      const container = featuredSliderRef.current;
      if (!container) return;

      const firstCard = container.children[0] as HTMLElement | undefined;
      const secondCard = container.children[1] as HTMLElement | undefined;
      const step = secondCard
        ? Math.max(1, secondCard.offsetLeft - firstCard!.offsetLeft)
        : Math.max(1, firstCard?.clientWidth ?? 320);

      const nextIndex = activeServiceIndex >= services.length - 1 ? 0 : activeServiceIndex + 1;

      container.scrollTo({
        left: nextIndex * step,
        behavior: 'smooth',
      });

      setActiveServiceIndex(nextIndex);
    }, 3500);

    return () => clearInterval(timer);
  }, [activeServiceIndex, isSliderHovered, services.length, shouldReduceMotion]);

  const SERVICE_ICONS = [
    { icon: Hotel,     label: 'Hotels',       href: '/services/accommodation', color: 'from-primary-500 to-primary-600' },
    { icon: Utensils,  label: 'Food',          href: '/services/food',          color: 'from-teal-500 to-teal-600' },
    { icon: Stamp,     label: 'Visa',          href: '/services/visa',          color: 'from-primary-500 to-primary-600' },
    { icon: FileCheck, label: 'Documents',     href: '/services/documentation', color: 'from-teal-500 to-teal-600' },
  ];
  const PRODUCT_ICONS = [
    { icon: Backpack,  label: 'Accessories',   href: '/products/accessories',   color: 'from-teal-500 to-teal-600' },
    { icon: '🧥',      label: 'Clothing',      href: '/products/clothing',      color: 'from-primary-500 to-primary-600' },
    { icon: '🥜',      label: 'Dry Fruits',    href: '/products/food-items',    color: 'from-teal-500 to-teal-600' },
    { icon: '🧳',      label: 'Essentials',    href: '/products/essentials',    color: 'from-primary-500 to-primary-600' },
  ];

  return (
    <div className="overflow-x-hidden bg-slate-50">

      {/* ═══ HERO ══════════════════════════════════════════════════════════════ */}
      <section ref={heroRef} className="relative min-h-[88vh] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <motion.img
            src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=90"
            alt="Pakistan mountains"
            className="w-full h-full object-cover"
            style={{
              y: shouldReduceMotion ? 0 : heroBgY,
              scale: shouldReduceMotion ? 1.05 : heroBgScale,
            }}
          />
          <div className="absolute inset-0 hero-overlay" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/70 via-slate-900/30 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_25%,rgba(56,189,248,0.28),transparent_45%),radial-gradient(circle_at_85%_18%,rgba(20,184,166,0.24),transparent_40%)]" />
        </div>

        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(7)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute h-2.5 w-2.5 rounded-full bg-white/20"
              style={{ left: `${15 + i * 15}%`, top: `${20 + (i % 3) * 25}%` }}
              animate={shouldReduceMotion ? { opacity: 0.35 } : { y: [-14, 12, -14], opacity: [0.25, 0.75, 0.25] }}
              transition={shouldReduceMotion ? { duration: 0.2 } : { duration: 3.4 + i * 0.35, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}

          <motion.div
            className="absolute -right-16 top-20 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl"
            animate={shouldReduceMotion ? { opacity: 0.4 } : { scale: [1, 1.16, 1], x: [0, -16, 0], opacity: [0.3, 0.55, 0.3] }}
            transition={shouldReduceMotion ? { duration: 0.2 } : { duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -left-14 bottom-20 h-56 w-56 rounded-full bg-teal-300/20 blur-3xl"
            animate={shouldReduceMotion ? { opacity: 0.38 } : { scale: [1, 1.12, 1], x: [0, 18, 0], opacity: [0.26, 0.52, 0.26] }}
            transition={shouldReduceMotion ? { duration: 0.2 } : { duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        {/* Content */}
        <motion.div
          style={{
            y: shouldReduceMotion ? 0 : heroContentY,
            opacity: shouldReduceMotion ? 1 : heroContentOpacity,
          }}
          className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full"
        >
          <div className="max-w-3xl">
            <motion.div variants={stagger} initial="hidden" animate="show">
              <motion.div variants={fadeUp}>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur-sm mb-6">
                  <Sparkles size={14} className="text-cyan-300" />
                  All-in-one Travel + Shopping Platform
                </span>
              </motion.div>

              <motion.h1 variants={fadeUp} className="font-display font-black text-4xl sm:text-6xl lg:text-7xl text-white leading-tight mb-4 sm:mb-6 tracking-tight text-balance">
                Plan, Book, and Pack
                <br />
                <span className="inline-flex flex-wrap gap-x-2 sm:gap-x-3 text-sky-200">
                  {headlineWords.join(' ')}
                </span>
              </motion.h1>

              <motion.p variants={fadeUp} className="max-w-2xl text-base leading-relaxed text-slate-100/90 sm:text-xl md:text-lg lg:text-xl mb-6 sm:mb-8 text-pretty">
                Book trusted stays and services, then add essentials in one cart.
                Fewer steps, faster checkout.
              </motion.p>

              {/* Trust badges */}
              <motion.div variants={fadeUp} className="mb-10 flex flex-wrap gap-4">
                {[
                  { icon: CheckCircle, text: '500+ Verified Partners' },
                  { icon: Shield,      text: 'Secure Payments' },
                ].map((item) => (
                  <div key={item.text} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm text-white/85 backdrop-blur-sm">
                    <item.icon size={15} className="text-teal-300" />
                    {item.text}
                  </div>
                ))}
              </motion.div>

              {/* ─── Search Box ─── */}
              <motion.div variants={fadeUp} className="rounded-3xl border border-white/20 bg-white/10 p-2 backdrop-blur-xl shadow-[0_20px_60px_rgba(2,6,23,0.4)]">
                {/* Tabs - Redesigned with Fitts's and Hick's Law */}
                <div className="mb-2 flex w-full sm:w-fit bg-slate-900/40 rounded-2xl p-1 sm:p-1.5 mx-auto sm:mx-1 mt-1">
                  {(['services', 'products'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setSearchTab(tab)}
                      className={`flex-1 sm:flex-none relative rounded-xl px-4 py-2.5 sm:px-8 sm:py-3 text-xs sm:text-sm font-bold capitalize transition-all duration-300 ${
                        searchTab === tab
                          ? 'text-slate-900 bg-white shadow-sm scale-[1.02]'
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {tab === 'services' ? 'Book Services' : 'Shop Products'}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSearch} className="flex flex-col gap-2 p-1 sm:flex-row w-full">
                  {/* Search Input - Wrapped label for larger click target */}
                  <label className="flex w-full flex-1 items-center gap-3 rounded-2xl bg-white px-4 py-3 sm:px-5 sm:py-4 focus-within:ring-4 focus-within:ring-sky-400/40 transition-all cursor-text group hover:shadow-lg">
                    <Search size={22} className="text-sky-600 flex-shrink-0 group-focus-within:text-sky-500 transition-colors" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={searchTab === 'services' ? 'Where to? Or what service do you need?' : 'Search backpacks, jackets, essentials...'}
                      className="flex-1 appearance-none border-0 bg-transparent text-base text-gray-900 placeholder-gray-400 shadow-none ring-0 outline-none focus:border-0 focus:outline-none focus:ring-0"
                    />
                  </label>
                  {searchTab === 'services' && (
                    <label className="flex w-full sm:w-60 items-center gap-3 rounded-2xl bg-white px-4 py-3 sm:px-5 sm:py-4 focus-within:ring-4 focus-within:ring-sky-400/40 transition-all cursor-text group hover:shadow-lg">
                      <MapPin size={22} className="text-teal-600 flex-shrink-0 group-focus-within:text-teal-500 transition-colors" />
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Location (e.g. Hunza)"
                        className="flex-1 appearance-none border-0 bg-transparent text-base text-gray-900 placeholder-gray-400 shadow-none ring-0 outline-none focus:border-0 focus:outline-none focus:ring-0"
                      />
                    </label>
                  )}
                  <MagneticWrap className="shrink-0 w-full sm:w-auto" disabled={shouldReduceMotion}>
                    <Button
                      type="submit"
                      variant="gradient"
                      className="h-[52px] sm:h-[60px] w-full px-4 sm:px-8 text-base font-extrabold sm:w-auto rounded-2xl shadow-xl shadow-teal-500/20 active:scale-95 transition-all"
                      rightIcon={<ArrowRight size={20} />}
                    >
                      Search
                    </Button>
                  </MagneticWrap>
                </form>
              </motion.div>

            </motion.div>
          </div>

          {/* Stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="mt-8 lg:mt-10"
          >
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { value: '12K+', label: 'Happy Travelers' },
                { value: '500+', label: 'Verified Partners' },
                { value: '48',   label: 'Cities Covered' },
                { value: '4.8★', label: 'Average Rating' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
                  <p className="font-display font-bold text-white text-xl">{stat.value}</p>
                  <p className="text-white/60 text-xs">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>

      </section>

      {/* ═══ SERVICE CATEGORIES ════════════════════════════════════════════════ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <p className="section-label mb-1">Curated Services</p>
                <h2 className="section-title">Start With The Right Service</h2>
              </div>
              <Link to="/services">
                <Button variant="ghost" rightIcon={<ChevronRight size={16} />}>View All</Button>
              </Link>
            </motion.div>

            <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {SERVICE_ICONS.map((cat) => (
                <motion.div key={cat.label} variants={fadeUp}>
                  <Link to={cat.href}>
                    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(15,23,42,0.12)]">
                      <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <cat.icon size={24} className="text-white" />
                      </div>
                      <h3 className="font-semibold text-slate-800">{cat.label}</h3>
                      <div className="absolute inset-0 bg-gradient-to-br from-primary-600/0 to-primary-600/0 group-hover:from-primary-600/5 group-hover:to-teal-600/5 transition-all duration-300 rounded-2xl" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </Section>
        </div>
      </section>

      {/* ═══ FEATURED SERVICES ══════════════════════════════════════════════════ */}
      <section className="py-16 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <p className="section-label mb-1">Featured Stays</p>
                <h2 className="section-title">Top Accommodations</h2>
                <p className="section-subtitle mt-2">Handpicked options with high ratings and trusted hosts</p>
              </div>
              <Link to="/services/accommodation">
                <Button variant="secondary" size="sm" rightIcon={<ArrowRight size={14} />}>See All Hotels</Button>
              </Link>
            </motion.div>

            <motion.div
              variants={stagger}
              className="relative"
              onMouseEnter={() => setIsSliderHovered(true)}
              onMouseLeave={() => setIsSliderHovered(false)}
            >
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-slate-50 to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent" />

              <button
                type="button"
                aria-label="Previous stay"
                onClick={() => scrollFeaturedStays('left')}
                className="hidden md:flex absolute -left-6 top-1/2 -translate-y-1/2 z-20 h-24 w-12 rounded-r-xl border border-slate-200 bg-white/90 text-slate-800 shadow-md hover:bg-white hover:text-sky-600 hover:scale-105 hover:w-14 items-center justify-center transition-all duration-300 backdrop-blur-sm group"
              >
                <ChevronLeft size={28} className="group-hover:-translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                aria-label="Next stay"
                onClick={() => scrollFeaturedStays('right')}
                className="hidden md:flex absolute -right-6 top-1/2 -translate-y-1/2 z-20 h-24 w-12 rounded-l-xl border border-slate-200 bg-white/90 text-slate-800 shadow-md hover:bg-white hover:text-sky-600 hover:scale-105 hover:w-14 items-center justify-center transition-all duration-300 backdrop-blur-sm group"
              >
                <ChevronRight size={28} className="group-hover:translate-x-1 transition-transform" />
              </button>

              <div ref={featuredSliderRef} className="flex gap-5 overflow-x-auto no-scrollbar snap-x-mandatory pb-3 px-1">
              {services.map((listing) => (
                  <div key={listing.id} className="snap-start shrink-0 w-[280px] sm:w-[320px] lg:w-[300px]">
                    <ListingCard listing={listing} />
                  </div>
              ))}
              </div>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-4 flex flex-col items-center gap-2 text-gray-500">
              <div className="flex items-center gap-1.5">
                {services.map((listing, idx) => (
                  <button
                    key={listing.id}
                    type="button"
                    aria-label={`Go to stay ${idx + 1}`}
                    onClick={() => {
                      const container = featuredSliderRef.current;
                      if (!container) return;
                      const firstCard = container.children[0] as HTMLElement | undefined;
                      const secondCard = container.children[1] as HTMLElement | undefined;
                      const step = secondCard
                        ? Math.max(1, secondCard.offsetLeft - firstCard!.offsetLeft)
                        : Math.max(1, firstCard?.clientWidth ?? 320);

                      container.scrollTo({ left: idx * step, behavior: 'smooth' });
                      setActiveServiceIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeServiceIndex
                        ? 'w-6 bg-sky-500'
                        : 'w-2 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs">
                Card {activeServiceIndex + 1} of {services.length} · {Math.max(0, services.length - activeServiceIndex - 1)} left
              </p>
            </motion.div>
          </Section>
        </div>
      </section>

      {/* ═══ POPULAR DESTINATIONS ═══════════════════════════════════════════════ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <motion.div variants={fadeUp} className="text-center mb-10">
              <p className="section-label mb-2">🗺️ Explore Pakistan</p>
              <h2 className="section-title">Popular Destinations</h2>
              <p className="section-subtitle mt-3 max-w-xl mx-auto">From the heights of Karakoram to the streets of old Lahore</p>
            </motion.div>

            <motion.div variants={stagger} className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {popularDestinations.map((dest, idx) => (
                <motion.div
                  key={dest.id}
                  variants={fadeUp}
                  className={idx === 0 ? 'md:col-span-2 md:row-span-2' : ''}
                >
                  <Link to={`/destinations/${toSlug(dest.name)}`} className="block h-full w-full rounded-2xl focus:outline-none focus:ring-4 focus:ring-sky-500/40">
                    <div className={`relative overflow-hidden rounded-2xl group cursor-pointer ${idx === 0 ? 'h-64 md:h-full min-h-[290px]' : 'h-48'}`}>
                      <img
                        src={dest.image}
                        alt={dest.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-5 transform transition-transform duration-300 group-hover:-translate-y-1">
                        <h3 className={`font-display font-bold text-white ${idx === 0 ? 'text-3xl' : 'text-lg'}`}>{dest.name}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          {dest.tags.slice(0, 2).map((tag) => (
                            <span key={tag} className="text-xs font-semibold text-white/90 bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full">{tag}</span>
                          ))}
                          <span className="text-xs font-medium text-white/70 ml-auto bg-black/30 px-2 py-1 rounded-lg backdrop-blur-sm">{dest.listings} listings</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </Section>
        </div>
      </section>

      {/* ═══ WHY VSK SECTION ════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-sky-950 to-teal-950 py-20">
        <div className="absolute inset-0 bg-dot-pattern opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <motion.div variants={fadeUp} className="text-center mb-14">
              <p className="section-label text-teal-300 mb-2">Why VSK</p>
              <h2 className="font-display font-bold text-4xl text-white mb-4">One platform, endless possibilities</h2>
              <p className="text-white/60 max-w-lg mx-auto">No more juggling between sites. Book services AND shop products in a single unified experience.</p>
            </motion.div>

            <motion.div variants={stagger} className="grid md:grid-cols-3 gap-6">
              {[
                { icon: Globe,    color: 'from-primary-500 to-primary-600',   title: 'Unified Checkout',     desc: 'Hotel + visa + travel jacket — pay for everything in one cart. No more switching between platforms.' },
                { icon: Shield,   color: 'from-teal-500 to-teal-600',   title: 'Verified Partners',    desc: 'Every vendor is KYC-verified. Your bookings are protected with our VSK guarantee.' },
                { icon: Zap,      color: 'from-primary-500 to-primary-600', title: 'Pakistan-First Payments', desc: 'Pay with Stripe, JazzCash, EasyPaisa, Bank Transfer, or Cash on Delivery for products.' },
                { icon: TrendingUp, color: 'from-teal-500 to-teal-600', title: 'Best Price Promise', desc: 'We negotiate with partners so you always get competitive rates with our transparent commissions.' },
                { icon: Star,     color: 'from-primary-500 to-primary-600',   title: 'Curated Quality',      desc: 'Only the best hotels, restaurants, and products make it to VSK. 4.8★ average across the platform.' },
                { icon: CheckCircle, color: 'from-teal-500 to-teal-600', title: 'Instant Confirmation', desc: 'Service bookings confirmed within minutes. Product orders dispatched by next business day.' },
              ].map((feat) => (
                <motion.div key={feat.title} variants={fadeUp}>
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-6 transition-colors group hover:bg-white/15 backdrop-blur-sm">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                      <feat.icon size={22} className="text-white" />
                    </div>
                    <h3 className="font-semibold text-white mb-2">{feat.title}</h3>
                    <p className="text-white/60 text-sm leading-relaxed">{feat.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </Section>
        </div>
      </section>

      {/* ═══ FEATURED PRODUCTS ═══════════════════════════════════════════════════ */}
      <section className="py-16 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <p className="section-label mb-1">Travel Products</p>
                <h2 className="section-title">Shop for Your Trip</h2>
                <p className="section-subtitle mt-2">Backpacks, jackets, dry fruits and more</p>
              </div>
              <Link to="/products">
                <Button variant="teal" size="sm" rightIcon={<ArrowRight size={14} />}>All Products</Button>
              </Link>
            </motion.div>

            <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {products.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </motion.div>

            {/* Product category pills */}
            <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-4 justify-center">
              {PRODUCT_ICONS.map((cat) => (
                <Link key={cat.label} to={cat.href} className="group block focus:outline-none focus:ring-4 focus:ring-teal-500/20 rounded-2xl">
                    <div className="flex flex-col items-center justify-center gap-3 px-4 sm:px-8 py-5 bg-white rounded-2xl border-2 border-gray-100 hover:border-teal-400 hover:bg-teal-50/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-teal-500/10 transition-all duration-300 w-[calc(50%-0.5rem)] sm:w-auto sm:min-w-[160px]">
                    <span className="text-3xl text-teal-600 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center h-10 w-10">
                      {typeof cat.icon === 'string' ? cat.icon : <cat.icon size={32} />}
                    </span>
                    <span className="font-bold text-gray-700 group-hover:text-teal-700">{cat.label}</span>
                  </div>
                </Link>
              ))}
            </motion.div>
          </Section>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══════════════════════════════════════════════════════ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <motion.div variants={fadeUp} className="text-center mb-12">
                <p className="section-label mb-2">Customer Reviews</p>
              <h2 className="section-title">Travelers love VSK</h2>
            </motion.div>

            <motion.div variants={stagger} className="grid md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <motion.div key={t.id} variants={fadeUp}>
                  <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.13)] flex flex-col justify-between">
                    <div>
                      <Quote size={24} className="text-primary-200 mb-4" />
                      <p className="text-gray-700 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-xl" />
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                        <p className="text-xs text-gray-500">{t.role} · {t.location}</p>
                      </div>
                      <div className="ml-auto">
                        <Rating value={t.rating} showValue={false} size="sm" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </Section>
        </div>
      </section>

      {/* ═══ CTA BANNER ═════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-r from-sky-700 via-sky-600 to-teal-600 py-16">
        <div className="absolute inset-0 bg-grid-pattern opacity-20" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Section>
            <motion.h2 variants={fadeUp} className="font-display font-bold text-3xl sm:text-4xl text-white mb-4">
              Ready to plan your next adventure?
            </motion.h2>
            <motion.p variants={fadeUp} className="text-white/80 text-lg mb-8">
              Book your hotel, sort your visa, and pack your bags — all from VSK.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-5 justify-center mt-4">
              <Link to="/services" className="block sm:w-auto w-full">
                <Button variant="glass" className="w-full text-lg h-14 px-10 rounded-2xl border-2 border-white/30 hover:bg-white hover:text-sky-800 transition-all font-extrabold focus:ring-4 focus:ring-white/50 outline-none">Explore Services</Button>
              </Link>
              <Link to="/products" className="block sm:w-auto w-full">
                <Button className="w-full text-lg h-14 px-10 rounded-2xl bg-white text-sky-800 hover:bg-sky-50 shadow-xl shadow-sky-900/40 hover:scale-105 active:scale-95 transition-all font-extrabold focus:ring-4 focus:ring-white/50 outline-none">Shop Products</Button>
              </Link>
            </motion.div>
          </Section>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
