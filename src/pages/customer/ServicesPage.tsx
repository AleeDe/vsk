import React, { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter, SortAsc, X, Heart } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Rating } from '../../components/ui/Rating';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { formatCurrency } from '../../lib/utils';
import { fetchCatalogCategories, fetchCatalogListings } from '../../lib/catalogApi';
import { useCartStore } from '../../store/cartStore';
import { useWishlist } from '../../hooks/useWishlist';
import { toast } from 'sonner';
import type { Category, Listing } from '../../types';

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Most Relevant' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

const ServicesPage: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const [search] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [catalogListings, setCatalogListings] = useState<Listing[]>([]);
  const [serviceCategories, setServiceCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [sortBy, setSortBy] = useState('relevance');
  const [priceMax, setPriceMax] = useState(100000);
  const [minRating, setMinRating] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const { isWishlisted, toggleWishlist } = useWishlist();

  const activeCategory = serviceCategories.find((c) =>
    c.slug === category || category === undefined
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [allCatalogListings, categories] = await Promise.all([
          fetchCatalogListings(),
          fetchCatalogCategories('SERVICE'),
        ]);

        setCatalogListings(allCatalogListings);
        setServiceCategories(categories);
      } catch (error) {
        console.error('Failed to load services catalog:', error);
        toast.error('Failed to load services. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  useEffect(() => {
    let results = catalogListings.filter((l) => l.type === 'SERVICE');
    if (category) results = results.filter((l) => l.categorySlug === category);
    const q = search.get('q')?.toLowerCase();
    if (q) results = results.filter((l) => l.title.toLowerCase().includes(q) || l.tags.some(t => t.includes(q)));
    results = results.filter((l) => l.price <= priceMax && l.rating >= minRating);

    if (sortBy === 'price_low')  results.sort((a, b) => a.price - b.price);
    if (sortBy === 'price_high') results.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating')     results.sort((a, b) => b.rating - a.rating);

    setListings(results);
  }, [catalogListings, category, sortBy, priceMax, minRating, search]);

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Hero Section */}
      <div className="bg-blue-900 text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-sm text-blue-100/80 mb-4 font-medium">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <span className={!category ? 'text-white' : 'hover:text-white transition-colors'}>Services</span>
              {category && <><span>/</span><span className="text-white capitalize">{category.replace('-', ' ')}</span></>}
            </div>
            <h1 className="font-display font-bold text-4xl sm:text-5xl mb-4 text-white">
              {activeCategory?.name ?? 'All Services'}
            </h1>
            <p className="text-blue-50 text-lg mb-8 leading-relaxed max-w-xl">
              {activeCategory?.description ?? 'Browse premium travel services, from accommodations to guided tours, handpicked for you.'}
            </p>

            {/* Category tabs */}
            <div className="flex flex-wrap gap-3">
              <Link to="/services">
                <span className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-sm ${!category ? 'bg-white text-blue-900 ring-2 ring-white/20' : 'bg-blue-800/80 text-blue-50 hover:bg-blue-700'}`}>
                  All Services
                </span>
              </Link>
              {serviceCategories.map((cat) => (
                <Link key={cat.slug} to={`/services/${cat.slug}`}>
                  <span className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-sm flex items-center gap-2 ${category === cat.slug ? 'bg-white text-blue-900 ring-2 ring-white/20' : 'bg-blue-800/80 text-blue-50 hover:bg-blue-700'}`}>
                    {cat.icon} {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 lg:sticky lg:top-24">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2"><Filter size={18} className="text-blue-600" /> Filters</h3>
                {(priceMax < 100000 || minRating > 0) && (
                  <button onClick={() => { setPriceMax(100000); setMinRating(0); }} className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1.5 transition-colors bg-red-50 px-2 py-1 rounded-lg">
                    <X size={12} strokeWidth={3} /> Clear All
                  </button>
                )}
              </div>

              {/* Price */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <label className="font-bold text-gray-800 text-sm">Max Price</label>
                  <span className="text-sm font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-xl pr-1">{formatCurrency(priceMax)} <span className="text-[10px] text-blue-500 font-semibold align-top text-right">/night</span></span>
                </div>
                <input type="range" min="1000" max="100000" step="1000" value={priceMax} onChange={(e) => setPriceMax(+e.target.value)} className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                <div className="flex justify-between text-xs text-gray-400 font-medium mt-3">
                  <span>{formatCurrency(1000)}</span>
                  <span>{formatCurrency(100000)}</span>
                </div>
              </div>

              {/* Rating */}
              <div>
                <label className="font-bold text-gray-800 text-sm mb-4 block">Minimum Rating</label>
                <div className="grid grid-cols-2 gap-2">
                  {[0, 3, 4, 4.5].map((r) => (
                    <button key={r} onClick={() => setMinRating(r)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${minRating === r ? 'border-blue-600 bg-blue-50 text-blue-800 shadow-sm' : 'border-gray-100 bg-white text-gray-500 hover:border-blue-200 hover:bg-blue-50/50'}`}
                    >
                      <span className={`font-bold text-sm mb-0.5 ${minRating === r ? 'text-blue-800' : 'text-gray-700'}`}>{r === 0 ? 'Any' : `${r} & Up`}</span>
                      <span className="text-xs">{r === 0 ? 'Rating' : '⭐⭐⭐⭐⭐'.slice(0, Math.floor(r))}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Listings */}
          <main className="flex-1">
            {/* Sort bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-5 py-4 rounded-2xl shadow-sm border border-gray-100 mb-6 gap-4">
              <p className="text-sm font-medium text-gray-500">Showing <span className="font-bold text-gray-900">{listings.length}</span> services</p>
              <div className="flex items-center gap-3">
                <SortAsc size={16} className="text-gray-400 shrink-0" />
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full sm:w-auto text-sm font-semibold text-gray-800 border-none bg-gray-50 rounded-xl px-4 py-2.5 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer transition-all appearance-none input-shadow">
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
                : listings.length > 0 ? (
                  listings.map((listing) => (
                    <motion.div key={listing.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="flex">
                      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 w-full flex flex-col group relative">
                        
                        <Link to={`/services/${listing.categorySlug}/${listing.id}`} className="relative block aspect-[4/3] overflow-hidden bg-gray-100 shrink-0">
                          <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                          <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-300" />
                          <div className="absolute top-3 left-3">
                            <Badge variant="service" size="sm" className="shadow-sm backdrop-blur-md bg-white/95 font-semibold text-blue-800">{listing.categoryName}</Badge>
                          </div>
                          
                          {listing.originalPrice && (
                            <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-black px-2.5 py-1.5 rounded-lg shadow-md tracking-wide">
                              -{Math.round((1 - listing.price / listing.originalPrice) * 100)}%
                            </div>
                          )}
                        </Link>

                        <div className="absolute right-4 top-[calc(66%-22px)] z-10">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              void toggleWishlist(listing.id, listing.title);
                            }}
                            className="h-12 w-12 rounded-full bg-white text-gray-400 shadow-lg border border-gray-100 flex items-center justify-center transition-all hover:text-pink-600 hover:scale-110 active:scale-95 group/btn"
                            aria-label={isWishlisted(listing.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                          >
                            <Heart
                              size={18}
                              className={isWishlisted(listing.id) ? 'fill-pink-500 text-pink-500' : 'group-hover/btn:fill-pink-50 transition-colors'}
                            />
                          </button>
                        </div>

                        <div className="p-5 pt-3 flex flex-col flex-1">
                          <Link to={`/services/${listing.categorySlug}/${listing.id}`} className="flex-1 flex flex-col items-start block">
                            <div className="w-full pr-12 min-h-[1.5rem]">
                              <Rating value={listing.rating} count={listing.reviewCount} size="sm" />
                            </div>
                            
                            <h3 className="font-bold text-gray-900 text-base mt-2 mb-1 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">{listing.title}</h3>
                            <p className="text-xs font-medium text-gray-500 mb-2 truncate max-w-full block">📍 {listing.city} <span className="opacity-50">·</span> {listing.vendorName}</p>
                          </Link>

                          <div className="mt-auto pt-4 border-t border-gray-100 w-full">
                            <div className="flex flex-col gap-3">
                              <div className="flex flex-col">
                                {listing.originalPrice && (
                                  <span className="text-xs font-bold text-gray-400 line-through mb-0.5">{formatCurrency(listing.originalPrice)}</span>
                                )}
                                <div className="flex items-baseline gap-1">
                                  <span className="font-display font-black text-2xl text-gray-900 leading-none tracking-tight">{formatCurrency(listing.price)}</span>
                                  <span className="text-sm font-semibold text-gray-400">/night</span>
                                </div>
                              </div>
                              <button onClick={(e) => {
                                e.preventDefault();
                                addItem({ listingId: listing.id, type: listing.type, title: listing.title, image: listing.images[0], price: listing.price, currency: listing.currency, quantity: 1, vendorName: listing.vendorName, categoryName: listing.categoryName });
                                toast.success('Added to cart!');
                              }} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-blue-600/20 hover:shadow-lg hover:shadow-blue-600/30 flex items-center justify-center gap-2 shrink-0 active:scale-[0.98]">
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-gray-100 shadow-sm">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-5 shrink-0">
                      <Filter size={32} className="text-gray-300" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-bold text-gray-900 text-xl mb-2">No services found</h3>
                    <p className="text-gray-500 mb-8 max-w-sm">Try adjusting your filters or selecting a different category.</p>
                    <Button variant="primary" size="lg" onClick={() => { setPriceMax(100000); setMinRating(0); }}>Clear All Filters</Button>
                  </div>
                )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
