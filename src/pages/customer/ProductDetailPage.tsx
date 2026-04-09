import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Shield, Truck, RotateCcw, Plus, Minus, Heart, Share2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Rating } from '../../components/ui/Rating';
import { formatCurrency } from '../../lib/utils';
import { fetchCatalogListingById, fetchCatalogListings, fetchCatalogReviewsByListingId } from '../../lib/catalogApi';
import { useCartStore } from '../../store/cartStore';
import { useWishlist } from '../../hooks/useWishlist';
import { toast } from 'sonner';
import type { Listing, Review } from '../../types';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [recommended, setRecommended] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const addItem = useCartStore((s) => s.addItem);
  const { isWishlisted, toggleWishlist } = useWishlist();

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await fetchCatalogListingById(id);
        setListing(data);

        if (data?.type === 'PHYSICAL_PRODUCT') {
          const [reviewData, allListings] = await Promise.all([
            fetchCatalogReviewsByListingId(id),
            fetchCatalogListings(),
          ]);

          setReviews(reviewData);
          const related = allListings
            .filter((item) => item.id !== data.id && item.type === 'PHYSICAL_PRODUCT')
            .sort((a, b) => Number(b.categoryId === data.categoryId) - Number(a.categoryId === data.categoryId))
            .slice(0, 4);
          setRecommended(related);
        } else {
          setReviews([]);
          setRecommended([]);
        }
      } catch (error) {
        console.error('Failed to load product detail:', error);
        toast.error('Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };

    void loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <p className="text-sm text-gray-500">Loading product...</p>
      </div>
    );
  }

  if (!listing || listing.type !== 'PHYSICAL_PRODUCT') return (
    <div className="min-h-screen flex items-center justify-center pt-20">
      <div className="text-center">
        <p className="text-5xl mb-4">😕</p>
        <h2 className="font-bold text-xl mb-2">Product not found</h2>
        <Link to="/products"><Button>Back to Products</Button></Link>
      </div>
    </div>
  );

  const handleAddToCart = () => {
    // Validate all variants selected
    if (listing.variants && listing.variants.length > 0) {
      const missing = listing.variants.find((v) => !selectedVariants[v.name]);
      if (missing) {
        toast.error(`Please select a ${missing.name}`);
        return;
      }
    }
    for (let i = 0; i < qty; i++) {
      addItem({
        listingId: listing.id, type: listing.type, title: listing.title,
        image: listing.images[0], price: listing.price, currency: listing.currency,
        quantity: 1, vendorName: listing.vendorName, categoryName: listing.categoryName,
        stock: listing.stock, cashOnDeliveryAvailable: listing.cashOnDelivery,
        selectedVariants: Object.keys(selectedVariants).length > 0 ? selectedVariants : undefined,
      });
    }
    toast.success(`${qty}× added to cart!`, { description: listing.title });
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8 font-medium">
          <Link to="/" className="hover:text-teal-700 transition-colors">Home</Link><span>/</span>
          <Link to="/products" className="hover:text-teal-700 transition-colors">Products</Link><span>/</span>
          <span className="text-gray-900 truncate">{listing.title}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Images */}
          <div className="space-y-4">
            <div className="relative rounded-3xl overflow-hidden bg-gray-100 aspect-square shadow-sm border border-gray-100 group">
              <motion.img key={imgIdx} src={listing.images[imgIdx]} alt={listing.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full h-full object-cover" />
              
              {listing.images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx((i) => (i - 1 + listing.images.length) % listing.images.length)} className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg text-gray-700 hover:text-teal-600 hover:bg-white transition-all opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0"><ChevronLeft size={24} strokeWidth={2.5} /></button>
                  <button onClick={() => setImgIdx((i) => (i + 1) % listing.images.length)} className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg text-gray-700 hover:text-teal-600 hover:bg-white transition-all opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0"><ChevronRight size={24} strokeWidth={2.5} /></button>
                </>
              )}
              <div className="absolute top-4 right-4 flex gap-3">
                <button className="w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white text-gray-600 transition-transform active:scale-95"><Share2 size={20} strokeWidth={2.5} /></button>
                <button
                  onClick={() => {
                    void toggleWishlist(listing.id, listing.title);
                  }}
                  className="w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white text-gray-600 transition-all hover:text-pink-600 active:scale-95 group/btn"
                  aria-label={isWishlisted(listing.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart size={20} strokeWidth={2.5} className={isWishlisted(listing.id) ? 'fill-pink-500 text-pink-500' : 'group-hover/btn:fill-pink-50 transition-colors'} />
                </button>
              </div>
            </div>
            
            {listing.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {listing.images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)} className={`aspect-square w-20 rounded-2xl overflow-hidden border-[3px] transition-all shrink-0 ${i === imgIdx ? 'border-teal-500 shadow-md scale-[1.02]' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                    <img src={img} alt={`Thumbnail ${i+1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="product" size="md" className="font-semibold">{listing.categoryName}</Badge>
                {listing.cashOnDelivery && <Badge variant="amber" size="md" className="font-bold border-amber-200">COD Available</Badge>}
                {listing.originalPrice && <Badge variant="red" size="md" className="font-bold shadow-sm animate-pulse">Special Offer</Badge>}
              </div>

              <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-gray-900 tracking-tight leading-tight">
                {listing.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="flex items-center gap-2 bg-yellow-50 text-yellow-800 px-3 py-1 bg-opacity-50 rounded-lg">
                  <Rating value={listing.rating} count={0} size="sm" showValue={false} />
                  <span className="font-bold text-sm">{listing.rating}</span>
                  <span className="text-sm text-yellow-700/60 font-medium">({listing.reviewCount} reviews)</span>
                </div>
                
                {listing.stock !== undefined && (
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold ${listing.stock > 10 ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
                    <div className={`w-2 h-2 rounded-full ${listing.stock > 10 ? 'bg-green-500' : 'bg-orange-500 animate-pulse'}`} />
                    {listing.stock > 0 ? `${listing.stock} in stock` : 'Out of stock'}
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 bg-gray-50/80 rounded-3xl border border-gray-100 flex flex-col gap-2">
              {listing.originalPrice && (
                <div className="flex items-center gap-3">
                  <span className="text-xl text-gray-400 font-bold line-through decoration-2">{formatCurrency(listing.originalPrice)}</span>
                  <Badge variant="red" size="sm" className="font-black px-2 shadow-sm shrink-0">SAVE {formatCurrency(listing.originalPrice - listing.price)}</Badge>
                </div>
              )}
              <div className="flex items-baseline gap-2">
                <span className="font-display font-black text-5xl text-gray-900 tracking-tighter">{formatCurrency(listing.price)}</span>
                {listing.originalPrice && <span className="text-sm font-bold text-teal-600 block mt-2">({Math.round((1 - listing.price / listing.originalPrice) * 100)}% OFF)</span>}
              </div>
            </div>

            {/* Configurator (Moved up for better UX/HCI) */}
            <div className="space-y-8 bg-white p-6 md:p-8 rounded-3xl border top-24 sticky border-gray-100 shadow-sm shadow-black/5">
              {/* Variants */}
              {listing.variants?.map((variant) => (
                <div key={variant.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-gray-900 uppercase tracking-wider">{variant.name}</label>
                    <span className="text-sm font-semibold text-teal-600">{selectedVariants[variant.name] || 'Select one'}</span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {variant.options.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setSelectedVariants((prev) => ({ ...prev, [variant.name]: opt.value }))}
                        disabled={(opt.stock ?? 0) === 0}
                        className={`px-5 py-3 rounded-2xl text-sm font-bold border-2 transition-all active:scale-95 ${
                          selectedVariants[variant.name] === opt.value
                            ? 'border-teal-600 bg-teal-50 text-teal-800 shadow-sm ring-2 ring-teal-600/20'
                            : 'border-gray-200 text-gray-600 hover:border-teal-300 hover:bg-gray-50'
                        } disabled:opacity-40 disabled:cursor-not-allowed`}
                      >
                        {opt.value}
                        {opt.priceAdjustment ? ` (+${formatCurrency(opt.priceAdjustment)})` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {/* Quantity */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-900 uppercase tracking-wider block">Quantity</label>
                <div className="flex items-center p-1 bg-gray-50 border border-gray-200 rounded-2xl w-fit">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-12 h-12 rounded-xl flex items-center justify-center text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm transition-all active:scale-95">
                    <Minus size={20} strokeWidth={2.5} />
                  </button>
                  <span className="font-black text-xl w-14 text-center tabular-nums text-gray-900">{qty}</span>
                  <button onClick={() => setQty(Math.min(listing.stock ?? 99, qty + 1))} className="w-12 h-12 rounded-xl flex items-center justify-center text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm transition-all active:scale-95">
                    <Plus size={20} strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-100">
                <Button variant="outline" size="xl" className="flex-1 py-4 text-base font-bold rounded-2xl border-2 text-teal-700 hover:bg-teal-50 hover:border-teal-200 active:scale-[0.98] transition-all" onClick={handleAddToCart}>
                  Add to Cart
                </Button>
                <Button variant="gradient" size="xl" className="flex-1 py-4 text-base font-black rounded-2xl shadow-xl shadow-teal-700/20 hover:shadow-teal-700/30 active:scale-[0.98] transition-all" onClick={() => { handleAddToCart(); navigate('/checkout'); }}>
                  Buy Now <span className="opacity-80 font-medium ml-1">({formatCurrency(listing.price * qty)})</span>
                </Button>
              </div>
            </div>

            <div className="prose prose-sm sm:prose-base text-gray-600 leading-relaxed pt-6">
              {listing.shortDescription && (
                <p className="text-lg text-gray-800 font-medium mb-4 leading-snug">{listing.shortDescription}</p>
              )}
              <p>{listing.description}</p>

              {/* Extended Details / Specifications */}
              <div className="mt-8 pt-8 border-t border-gray-100">
                <h3 className="font-display font-bold text-xl text-gray-900 mb-6">Product Specifications</h3>
                <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
                  <div className="flex justify-between py-2 border-b border-gray-50">
                    <span className="text-gray-500 font-medium">Category</span>
                    <span className="font-bold text-gray-900">{listing.categoryName}</span>
                  </div>
                  {listing.attributes && (listing.attributes as Record<string, string>).brand && (
                    <div className="flex justify-between py-2 border-b border-gray-50">
                      <span className="text-gray-500 font-medium">Brand</span>
                      <span className="font-bold text-gray-900">{(listing.attributes as Record<string, string>).brand}</span>
                    </div>
                  )}
                  {listing.weight && (
                    <div className="flex justify-between py-2 border-b border-gray-50">
                      <span className="text-gray-500 font-medium">Weight</span>
                      <span className="font-bold text-gray-900">{listing.weight} kg</span>
                    </div>
                  )}
                  {listing.dimensions && (
                    <div className="flex justify-between py-2 border-b border-gray-50">
                      <span className="text-gray-500 font-medium">Dimensions</span>
                      <span className="font-bold text-gray-900">{listing.dimensions}</span>
                    </div>
                  )}
                  {listing.country && (
                    <div className="flex justify-between py-2 border-b border-gray-50">
                      <span className="text-gray-500 font-medium">Origin</span>
                      <span className="font-bold text-gray-900">{listing.country}</span>
                    </div>
                  )}
                  {listing.cashOnDelivery !== undefined && (
                    <div className="flex justify-between py-2 border-b border-gray-50">
                      <span className="text-gray-500 font-medium">Payment</span>
                      <span className="font-bold text-gray-900">{listing.cashOnDelivery ? 'COD Available' : 'Prepaid Only'}</span>
                    </div>
                  )}
                  {listing.attributes && Object.entries(listing.attributes).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 border-b border-gray-50">
                      <span className="text-gray-500 font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span className="font-bold text-gray-900">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Shield, text: 'Genuine Products', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                { icon: Truck,  text: listing.cashOnDelivery ? 'COD Available' : 'Fast Delivery', color: 'text-blue-500', bg: 'bg-blue-50' },
                { icon: RotateCcw, text: '7-Day Returns', color: 'text-purple-500', bg: 'bg-purple-50' },
              ].map((t) => (
                <div key={t.text} className={`flex flex-col items-center justify-center gap-2 p-4 rounded-3xl text-center border border-gray-100 transition-transform hover:-translate-y-1 ${t.bg}`}>
                  <div className={`p-2 rounded-full bg-white shadow-sm ${t.color}`}>
                    <t.icon size={20} strokeWidth={2.5} />
                  </div>
                  <p className="text-[11px] sm:text-xs text-gray-700 font-bold max-w-[80px] leading-tight">{t.text}</p>
                </div>
              ))}
            </div>

            {/* Vendor */}
            <div className="p-5 bg-white border border-gray-100 shadow-sm rounded-3xl flex items-center gap-4 cursor-pointer hover:border-teal-200 transition-colors group">
              <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${listing.vendorName}`} className="w-14 h-14 rounded-2xl shadow-sm bg-gray-50" />
              <div className="flex-1">
                <p className="text-xs text-teal-600 font-bold uppercase tracking-wider mb-0.5">Sold by</p>
                <div className="flex items-center gap-2">
                  <p className="font-extrabold text-gray-900 text-lg group-hover:text-teal-700 transition-colors">{listing.vendorName}</p>
                  <Badge variant="active" size="sm" dot className="shadow-sm">Verified</Badge>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-300 group-hover:text-teal-600 transition-colors" />
            </div>
          </div>
        </div>

        <div className="mt-16 space-y-12">
          {/* Reviews */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
              <h2 className="font-display font-black text-2xl text-gray-900">Customer Reviews <span className="text-gray-400 font-medium">({listing.reviewCount})</span></h2>
              {listing.reviewCount > 0 && (
                <div className="hidden sm:flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-2xl text-yellow-800">
                  <span className="font-black text-xl">{listing.rating}</span>
                  <Rating value={listing.rating} count={0} size="sm" showValue={false} />
                </div>
              )}
            </div>
            
            {reviews.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {reviews.map((review) => (
                  <div key={review.id} className="p-6 rounded-2xl bg-gray-50 border border-gray-100 transition-all hover:bg-white hover:shadow-md hover:border-gray-200">
                    <div className="flex items-center gap-4 mb-4">
                      <img
                        src={review.userAvatar ?? `https://api.dicebear.com/7.x/initials/svg?seed=${review.userName}`}
                        className="w-12 h-12 rounded-full border-2 border-white shadow-sm"
                      />
                      <div>
                        <p className="text-base font-bold text-gray-900">{review.userName}</p>
                        <Rating value={review.rating} showValue={false} size="sm" />
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">"{review.body}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-gray-300">
                  <Rating value={0} showValue={false} size="md" />
                </div>
                <p className="text-gray-500 font-medium">No reviews yet. Be the first to share your experience!</p>
              </div>
            )}
          </div>

          {/* Recommended */}
          <div>
            <h2 className="font-display font-black text-2xl text-gray-900 mb-6 px-2">Complete your checklist</h2>
            {recommended.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {recommended.map((item) => (
                  <Link key={item.id} to={`/product/${item.id}`} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                    <div className="aspect-[4/3] relative overflow-hidden bg-gray-50">
                      <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" />
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold text-teal-800 shadow-sm uppercase tracking-wider">{item.categoryName}</div>
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="font-bold text-gray-900 text-sm line-clamp-2 leading-snug mb-3 group-hover:text-teal-600">{item.title}</h3>
                      <div className="mt-auto flex items-center justify-between">
                        <p className="font-black text-lg text-gray-900">{formatCurrency(item.price)}</p>
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                          <ChevronRight size={16} strokeWidth={3} />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 border-dashed text-center text-sm font-medium text-gray-400">
                No recommended products at the moment.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
