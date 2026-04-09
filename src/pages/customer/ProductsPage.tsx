import React, { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter, X, Heart } from 'lucide-react';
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

const ProductsPage: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const [search] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [catalogListings, setCatalogListings] = useState<Listing[]>([]);
  const [productCategories, setProductCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [sortBy, setSortBy] = useState('relevance');
  const [priceMax, setPriceMax] = useState(50000);
  const [codOnly, setCodOnly] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const { isWishlisted, toggleWishlist } = useWishlist();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [allCatalogListings, categories] = await Promise.all([
          fetchCatalogListings(),
          fetchCatalogCategories('PHYSICAL_PRODUCT'),
        ]);

        setCatalogListings(allCatalogListings);
        setProductCategories(categories);
      } catch (error) {
        console.error('Failed to load products catalog:', error);
        toast.error('Failed to load products. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  useEffect(() => {
    let results = catalogListings.filter((l) => l.type === 'PHYSICAL_PRODUCT');
    if (category) results = results.filter((l) => l.categorySlug === category);
    const q = search.get('q')?.toLowerCase();
    if (q) results = results.filter((l) => l.title.toLowerCase().includes(q));
    results = results.filter((l) => l.price <= priceMax);
    if (codOnly) results = results.filter((l) => l.cashOnDelivery);
    if (sortBy === 'price_low')  results.sort((a, b) => a.price - b.price);
    if (sortBy === 'price_high') results.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating')     results.sort((a, b) => b.rating - a.rating);
    setListings(results);
  }, [catalogListings, category, sortBy, priceMax, codOnly, search]);

  const getCategoryName = () => productCategories.find((c) => c.slug === category)?.name ?? 'All Products';

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Hero Section */}
      <div className="bg-teal-900 text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542224566-6e85f2e6772f?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-sm text-teal-100/80 mb-4 font-medium">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <span className={!category ? 'text-white' : 'hover:text-white transition-colors'}>Products</span>
              {category && <><span>/</span><span className="text-white capitalize">{category.replace('-', ' ')}</span></>}
            </div>
            <h1 className="font-display font-bold text-4xl sm:text-5xl mb-4 text-white">{getCategoryName()}</h1>
            <p className="text-teal-50 text-lg mb-8 leading-relaxed max-w-xl">
              Discover our handpicked selection of premium gear, travel essentials, and authentic local specialties.
            </p>
            
            <div className="flex flex-wrap gap-3">
              <Link to="/products">
                <span className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-sm ${!category ? 'bg-white text-teal-900 ring-2 ring-white/20' : 'bg-teal-800/80 text-teal-50 hover:bg-teal-700'}`}>
                  All Items
                </span>
              </Link>
              {productCategories.map((cat) => (
                <Link key={cat.slug} to={`/products/${cat.slug}`}>
                  <span className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-sm flex items-center gap-2 ${category === cat.slug ? 'bg-white text-teal-900 ring-2 ring-white/20' : 'bg-teal-800/80 text-teal-50 hover:bg-teal-700'}`}>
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
          {/* Sidebar */}
          <aside className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 lg:sticky lg:top-24">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2"><Filter size={18} className="text-teal-600" /> Filters</h3>
                {(priceMax < 50000 || codOnly) && (
                  <button onClick={() => { setPriceMax(50000); setCodOnly(false); }} className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1.5 transition-colors bg-red-50 px-2 py-1 rounded-lg">
                    <X size={12} strokeWidth={3} /> Clear All
                  </button>
                )}
              </div>
              
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <label className="font-bold text-gray-800 text-sm">Max Price</label>
                  <span className="text-sm font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-xl">{formatCurrency(priceMax)}</span>
                </div>
                <input 
                  type="range" 
                  min="500" max="50000" step="500" 
                  value={priceMax} 
                  onChange={(e) => setPriceMax(+e.target.value)} 
                  className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-teal-600" 
                />
                <div className="flex justify-between text-xs text-gray-400 font-medium mt-3">
                  <span>{formatCurrency(500)}</span>
                  <span>{formatCurrency(50000)}</span>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-800 text-sm mb-4 block">Preferences</label>
                <label className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:border-teal-100 hover:bg-teal-50/50 cursor-pointer transition-all group">
                  <div className="pt-0.5">
                    <input type="checkbox" checked={codOnly} onChange={(e) => setCodOnly(e.target.checked)} className="w-5 h-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 cursor-pointer" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-gray-900 block mb-0.5 group-hover:text-teal-800">Cash on Delivery</span>
                    <span className="text-xs text-gray-500 block leading-snug">Pay directly with cash when your items arrive.</span>
                  </div>
                </label>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-5 py-4 rounded-2xl shadow-sm border border-gray-100 mb-6 gap-4">
              <p className="text-sm font-medium text-gray-500">Showing <span className="font-bold text-gray-900">{listings.length}</span> products</p>
              <div className="flex items-center gap-3">
                <label className="text-sm font-semibold text-gray-700 shrink-0">Sort by:</label>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full sm:w-auto text-sm font-semibold text-gray-800 border-none bg-gray-50 rounded-xl px-4 py-2.5 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer transition-all appearance-none input-shadow">
                  <option value="relevance">Most Relevant</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
              ) : listings.length > 0 ? (
                listings.map((listing) => (
                  <motion.div key={listing.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 w-full flex flex-col group relative">
                      
                      {/* Image Area */}
                      <Link to={`/product/${listing.id}`} className="relative block aspect-[4/3] overflow-hidden bg-gray-100 shrink-0">
                        <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                        <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-300" />
                        
                        <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
                          <Badge variant="product" size="sm" className="shadow-sm backdrop-blur-md bg-white/95 font-semibold text-teal-800">{listing.categoryName}</Badge>
                          {listing.cashOnDelivery && <Badge variant="amber" size="sm" className="shadow-sm backdrop-blur-md bg-amber-50 text-amber-800 font-bold border-amber-200">COD Available</Badge>}
                        </div>
                        
                        {listing.originalPrice && (
                          <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-black px-2.5 py-1.5 rounded-lg shadow-md tracking-wide">
                            -{Math.round((1 - listing.price / listing.originalPrice) * 100)}%
                          </div>
                        )}
                      </Link>
                      
                      {/* Wishlist Button (separated target) */}
                      <div className="absolute right-4 top-[calc(66%-22px)] z-10">
                          <button
                              onClick={(e) => {
                                e.preventDefault();
                                void toggleWishlist(listing.id, listing.title);
                              }}
                              className="h-12 w-12 rounded-full bg-white text-gray-400 shadow-lg border border-gray-100 flex items-center justify-center transition-all hover:text-pink-600 hover:scale-110 active:scale-95 group/btn"
                              aria-label={isWishlisted(listing.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                            >
                              <Heart size={18} className={isWishlisted(listing.id) ? 'fill-pink-500 text-pink-500' : 'group-hover/btn:fill-pink-50 transition-colors'} />
                          </button>
                      </div>

                      {/* Content Area */}
                      <div className="p-5 pt-3 flex flex-col flex-1">
                        <Link to={`/product/${listing.id}`} className="flex-1 flex flex-col items-start block">
                          <div className="w-full pr-12 min-h-[1.5rem]">
                            <Rating value={listing.rating} count={listing.reviewCount} size="sm" />
                          </div>
                          
                          <h3 className="font-bold text-gray-900 text-base mt-2 mb-3 line-clamp-2 leading-snug group-hover:text-teal-600 transition-colors">
                            {listing.title}
                          </h3>
                          
                          {listing.stock !== undefined && listing.stock < 10 && listing.stock > 0 && (
                            <p className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded inline-block mt-auto mb-2">Only {listing.stock} units left!</p>
                          )}
                        </Link>

                        <div className="mt-auto pt-4 border-t border-gray-100 w-full">
                          <div className="flex flex-col gap-3">
                            <div className="flex flex-col">
                              {listing.originalPrice && (
                                <span className="text-xs font-bold text-gray-400 line-through mb-0.5">{formatCurrency(listing.originalPrice)}</span>
                              )}
                              <span className="font-display font-black text-2xl text-gray-900 leading-none tracking-tight">{formatCurrency(listing.price)}</span>
                            </div>
                            
                            <button onClick={(e) => {
                              e.preventDefault();
                              addItem({ listingId: listing.id, type: listing.type, title: listing.title, image: listing.images[0], price: listing.price, currency: listing.currency, quantity: 1, vendorName: listing.vendorName, categoryName: listing.categoryName, stock: listing.stock, cashOnDeliveryAvailable: listing.cashOnDelivery });
                              toast.success('Added to cart!');
                            }} className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-teal-600/20 hover:shadow-lg hover:shadow-teal-600/30 flex items-center justify-center gap-2 shrink-0 active:scale-[0.98]">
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
                  <h3 className="font-bold text-gray-900 text-xl mb-2">No products found</h3>
                  <p className="text-gray-500 mb-8 max-w-sm">We couldn't find any matching products. Try adjusting your filters, selecting a different category, or removing your search term.</p>
                  <Button variant="primary" size="lg" onClick={() => { setPriceMax(50000); setCodOnly(false); }}>Clear All Filters</Button>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
