import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Shield, CheckCircle, ChevronLeft, ChevronRight, Share2, Heart, ChevronDown } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Rating } from '../../components/ui/Rating';
import { formatCurrency } from '../../lib/utils';
import { fetchCatalogListingById, fetchCatalogListings, fetchCatalogReviewsByListingId } from '../../lib/catalogApi';
import { useCartStore } from '../../store/cartStore';
import { useWishlist } from '../../hooks/useWishlist';
import { toast } from 'sonner';
import type { Listing, Review } from '../../types';

const ServiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [recommended, setRecommended] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [guests, setGuests] = useState(1);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const addItem = useCartStore((s) => s.addItem);
  const { isWishlisted, toggleWishlist } = useWishlist();

  useEffect(() => {
    const loadService = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [listingData, reviewData, allListings] = await Promise.all([
          fetchCatalogListingById(id),
          fetchCatalogReviewsByListingId(id),
          fetchCatalogListings(),
        ]);
        setListing(listingData);
        setReviews(reviewData);

        if (listingData?.type === 'SERVICE') {
          const related = allListings
            .filter((item) => item.id !== listingData.id && item.type === 'SERVICE')
            .sort((a, b) => Number(b.categoryId === listingData.categoryId) - Number(a.categoryId === listingData.categoryId))
            .slice(0, 4);
          setRecommended(related);
        } else {
          setRecommended([]);
        }
      } catch (error) {
        console.error('Failed to load service detail:', error);
        toast.error('Failed to load service details.');
      } finally {
        setLoading(false);
      }
    };

    void loadService();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <p className="text-sm text-gray-500">Loading service...</p>
      </div>
    );
  }

  if (!listing) return (
    <div className="min-h-screen flex items-center justify-center pt-20">
      <div className="text-center">
        <p className="text-5xl mb-4">😕</p>
        <h2 className="font-bold text-xl text-gray-800 mb-2">Service not found</h2>
        <Link to="/services"><Button variant="primary">Back to Services</Button></Link>
      </div>
    </div>
  );

  const amenities = Array.isArray(listing.attributes.amenities)
    ? listing.attributes.amenities
    : [];

  const handleAddToCart = () => {
    addItem({
      listingId: listing.id, type: listing.type, title: listing.title,
      image: listing.images[0], price: listing.price, currency: listing.currency,
      quantity: 1, vendorName: listing.vendorName, categoryName: listing.categoryName,
      checkIn, checkOut, guests,
    });
    toast.success('Service added to cart!', { description: listing.title });
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8 font-medium">
          <Link to="/" className="hover:text-primary-700 transition-colors">Home</Link><span>/</span>
          <Link to="/services" className="hover:text-primary-700 transition-colors">Services</Link><span>/</span>
          <Link to={`/services/${listing.categorySlug}`} className="hover:text-primary-700 transition-colors">{listing.categoryName}</Link><span>/</span>
          <span className="text-gray-900 truncate">{listing.title}</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-10 lg:gap-14">
          {/* Left: Images + Details */}
          <div className="lg:col-span-2 space-y-10">
            {/* Image gallery */}
            <div className="relative rounded-3xl overflow-hidden bg-gray-100 shadow-sm group">
              <motion.img
                key={imgIdx}
                src={listing.images[imgIdx]}
                alt={listing.title}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full aspect-video object-cover"
              />
              {listing.images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx((i) => (i - 1 + listing.images.length) % listing.images.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg text-gray-700 hover:text-primary-600 hover:bg-white transition-all opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0">
                    <ChevronLeft size={24} strokeWidth={2.5} />
                  </button>
                  <button onClick={() => setImgIdx((i) => (i + 1) % listing.images.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg text-gray-700 hover:text-primary-600 hover:bg-white transition-all opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0">
                    <ChevronRight size={24} strokeWidth={2.5} />
                  </button>
                  {/* Thumbnails */}
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 bg-black/20 backdrop-blur-md px-4 py-2 rounded-full">
                    {listing.images.map((_, i) => (
                      <button key={i} onClick={() => setImgIdx(i)}
                        className={`h-2.5 rounded-full transition-all ${i === imgIdx ? 'bg-white w-8' : 'bg-white/50 w-2.5 hover:bg-white/80'}`}
                      />
                    ))}
                  </div>
                </>
              )}
              {/* Top Controls */}
              <div className="absolute top-6 left-6">
                <Badge variant="service" size="md" className="font-semibold shadow-sm backdrop-blur-md bg-white/95 text-primary-800">{listing.categoryName}</Badge>
                {listing.featured && <Badge variant="gradient" size="md" className="ml-2 shadow-sm">Featured</Badge>}
              </div>
              <div className="absolute top-6 right-6 flex gap-3">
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

            {/* Title & Rating */}
            <div className="flex justify-between items-start gap-6">
              <div className="space-y-4">
                <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-gray-900 tracking-tight leading-tight">{listing.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
                  <div className="flex items-center gap-1.5 bg-yellow-50 text-yellow-800 px-3 py-1 rounded-lg">
                    <Rating value={listing.rating} count={0} size="sm" showValue={false} />
                    <span className="font-bold">{listing.rating}</span>
                    <span className="text-yellow-700/60 transition-colors underline decoration-yellow-700/30 underline-offset-4 cursor-pointer hover:text-yellow-800">({listing.reviewCount} reviews)</span>
                  </div>
                  {listing.city && (
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <MapPin size={16} className="text-primary-500" />
                      <span className="underline decoration-gray-300 underline-offset-4 cursor-pointer hover:text-gray-900">{listing.location ?? listing.city}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Description & Tags */}
            <div className="prose prose-sm sm:prose-base text-gray-600 leading-relaxed border-b border-gray-100 pb-10">
              <div className="flex flex-wrap gap-2 mb-6">
                {listing.tags.map((tag) => (
                  <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider">#{tag}</span>
                ))}
              </div>
              
              {listing.shortDescription && (
                <p className="text-xl text-gray-800 font-medium mb-6 leading-snug border-l-4 border-primary-500 pl-4 py-1">{listing.shortDescription}</p>
              )}
              <p className="whitespace-pre-line">{listing.description}</p>

              {/* Extended Details / Specifications */}
              <div className="mt-10 pt-10 border-t border-gray-100">
                <h3 className="font-display font-black text-2xl text-gray-900 mb-6">Need to Know</h3>
                <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 space-y-4 shadow-sm">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                    <div className="flex flex-col gap-1 pb-4 border-b border-gray-50">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Category</span>
                      <span className="font-bold text-gray-900 text-base">{listing.categoryName}</span>
                    </div>
                    {listing.country && (
                      <div className="flex flex-col gap-1 pb-4 border-b border-gray-50">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Location</span>
                        <span className="font-bold text-gray-900 text-base">{listing.city ? `${listing.city}, ` : ''}{listing.country}</span>
                      </div>
                    )}
                    {listing.processingDays !== undefined && (
                      <div className="flex flex-col gap-1 pb-4 border-b border-gray-50">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Processing Time</span>
                        <span className="font-bold text-gray-900 text-base">{listing.processingDays} Days</span>
                      </div>
                    )}
                    {listing.attributes && Object.entries(listing.attributes).map(([key, value]) => (
                      <div key={key} className="flex flex-col gap-1 pb-4 border-b border-gray-50">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                        <span className="font-bold text-gray-900 text-base">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Amenities */}
            {amenities.length > 0 && (
              <div className="border-b border-gray-100 pb-10">
                <h2 className="font-display font-black text-2xl text-gray-900 mb-6">What this place offers</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
                  {amenities.map((a) => (
                    <div key={a} className="flex items-center gap-3 text-base text-gray-700 font-medium">
                      <CheckCircle size={20} className="text-green-500 flex-shrink-0" />{a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div className="pt-4">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display font-black text-2xl text-gray-900">Customer Reviews <span className="text-gray-400 font-medium">({listing.reviewCount})</span></h2>
                {listing.reviewCount > 0 && (
                   <div className="hidden sm:flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-2xl text-yellow-800">
                     <span className="font-black text-lg">{listing.rating}</span>
                     <Rating value={listing.rating} count={0} size="sm" showValue={false} />
                   </div>
                )}
              </div>
              
              {reviews.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {reviews.map((r) => (
                    <div key={r.id} className="p-6 rounded-3xl bg-gray-50 border border-gray-100 transition-all hover:bg-white hover:shadow-md hover:border-gray-200">
                      <div className="flex items-center gap-4 mb-4">
                        <img src={r.userAvatar ?? `https://api.dicebear.com/7.x/initials/svg?seed=${r.userName}`} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" />
                        <div>
                          <p className="text-base font-bold text-gray-900">{r.userName}</p>
                          <Rating value={r.rating} showValue={false} size="sm" />
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed italic">"{r.body}"</p>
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
            <div className="pt-10">
              <h2 className="font-display font-black text-2xl text-gray-900 mb-6">More places to stay</h2>
              {recommended.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  {recommended.map((item) => (
                    <Link
                      key={item.id}
                      to={`/services/${item.categorySlug}/${item.id}`}
                      className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all group"
                    >
                      <div className="relative aspect-video overflow-hidden">
                        <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" />
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[10px] font-bold text-primary-800 shadow-sm uppercase tracking-wider">{item.categoryName}</div>
                      </div>
                      <div className="p-5">
                        <h3 className="font-bold text-gray-900 text-base line-clamp-1 mb-1 group-hover:text-primary-600">{item.title}</h3>
                        <p className="text-sm text-gray-500 mb-3 truncate">{item.city} · {item.vendorName}</p>
                        <p className="font-black text-lg text-gray-900">{formatCurrency(item.price)} <span className="text-xs font-semibold text-gray-400">/night</span></p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 border-dashed text-center text-sm font-medium text-gray-400">
                  No recommended services available right now.
                </div>
              )}
            </div>
          </div>

          {/* Right: Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl shadow-black/5 border border-gray-100 sticky top-24">
              <div className="flex flex-col mb-8">
                {listing.originalPrice && (
                  <span className="text-lg text-gray-400 font-bold line-through mb-1">{formatCurrency(listing.originalPrice)}</span>
                )}
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display font-black text-4xl text-gray-900 tracking-tighter">{formatCurrency(listing.price)}</span>
                  {listing.type === 'SERVICE' && <span className="text-base font-semibold text-gray-500">/night</span>}
                </div>
              </div>

              {listing.categorySlug === 'accommodation' && (
                <div className="bg-white rounded-2xl border border-gray-300 mb-6 overflow-hidden focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all shadow-sm">
                  <div className="flex border-b border-gray-300">
                    <label className="flex-1 p-3 border-r border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors block group relative">
                      <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-widest block mb-0.5 group-hover:text-primary-600 transition-colors pointer-events-none">Check-in</span>
                      <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full text-sm font-bold text-gray-900 bg-transparent border-0 p-0 focus:ring-0 cursor-pointer appearance-none outline-none leading-none h-6 block" style={{ colorScheme: 'light' }} />
                    </label>
                    <label className="flex-1 p-3 hover:bg-gray-50 cursor-pointer transition-colors block group relative">
                      <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-widest block mb-0.5 group-hover:text-primary-600 transition-colors pointer-events-none">Check-out</span>
                      <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full text-sm font-bold text-gray-900 bg-transparent border-0 p-0 focus:ring-0 cursor-pointer appearance-none outline-none leading-none h-6 block" style={{ colorScheme: 'light' }} />
                    </label>
                  </div>
                  <label className="p-3 hover:bg-gray-50 cursor-pointer transition-colors block group relative">
                    <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-widest block mb-0.5 group-hover:text-primary-600 transition-colors pointer-events-none">Guests</span>
                    <select value={guests} onChange={(e) => setGuests(+e.target.value)} className="w-full text-sm font-bold text-gray-900 bg-transparent border-0 p-0 focus:ring-0 cursor-pointer appearance-none outline-none leading-none h-6 block">
                      {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Guest{n>1?'s':''}</option>)}
                    </select>
                    <ChevronDown size={16} strokeWidth={3} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-primary-500 pointer-events-none transition-colors" />
                  </label>
                </div>
              )}

              {listing.processingDays !== undefined && listing.categorySlug !== 'accommodation' && (
                <div className="flex items-center gap-3 bg-blue-50/80 rounded-2xl p-4 mb-6 border border-blue-100">
                  <CheckCircle size={20} className="text-blue-500 shrink-0" />
                  <p className="text-sm text-blue-800 font-medium">Clearance / Processing time: <strong className="font-black text-blue-900">{listing.processingDays} days</strong></p>
                </div>
              )}

              <Button variant="gradient" size="xl" className="w-full mb-4 py-4 text-base font-black rounded-2xl shadow-xl shadow-primary-700/20 hover:shadow-primary-700/30 active:scale-[0.98] transition-all" onClick={handleAddToCart}>
                Reserve
              </Button>
              
              <div className="text-center font-semibold text-gray-500 text-sm mb-6">
                You won't be charged yet
              </div>

              {/* Vendor */}
              <div className="mt-8 pt-6 border-t border-gray-100">
                <div className="flex items-center gap-4 bg-gray-50/80 p-4 rounded-3xl border border-gray-100/50 cursor-pointer hover:bg-gray-50 transition-colors">
                  <img src={listing.vendorAvatar ?? `https://api.dicebear.com/7.x/initials/svg?seed=${listing.vendorName}`}
                    className="w-12 h-12 rounded-full object-cover shadow-sm bg-white" />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-0.5">Hosted by</p>
                    <p className="text-base font-extrabold text-gray-900">{listing.vendorName}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mt-6 justify-center text-xs font-bold text-gray-400 bg-gray-50 px-4 py-2 rounded-full w-fit mx-auto border border-gray-100">
                  <Shield size={14} className="text-emerald-500" strokeWidth={2.5} />
                  VSK Guarantee · Secure Payment
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailPage;
