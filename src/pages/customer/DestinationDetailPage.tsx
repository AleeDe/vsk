import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, MapPin } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Rating } from '../../components/ui/Rating';
import { formatCurrency } from '../../lib/utils';
import { fetchCatalogDestinations, fetchCatalogListings, type Destination } from '../../lib/catalogApi';
import type { Listing } from '../../types';
import { toast } from 'sonner';

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [popularDestinations, setPopularDestinations] = useState<Destination[]>([]);
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [destinations, listings] = await Promise.all([
          fetchCatalogDestinations(),
          fetchCatalogListings(),
        ]);

        setPopularDestinations(destinations);
        setAllListings(listings);
      } catch (error) {
        console.error('Failed to load destination detail data:', error);
        toast.error('Failed to load destination details.');
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  const destination = useMemo(
    () => popularDestinations.find((item) => toSlug(item.name) === slug),
    [popularDestinations, slug]
  );

  const relatedListings = useMemo(() => {
    if (!destination) return [];

    const target = destination.name.toLowerCase();

    return allListings
      .filter((listing) => {
        const city = listing.city?.toLowerCase() ?? '';
        const location = listing.location?.toLowerCase() ?? '';
        return city.includes(target) || location.includes(target) || target.includes(city);
      })
      .slice(0, 8);
  }, [allListings, destination]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 px-4">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <h1 className="font-display text-3xl font-bold text-slate-900 mb-3">Loading destination...</h1>
        </div>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 px-4">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <p className="text-5xl mb-4">🧭</p>
          <h1 className="font-display text-3xl font-bold text-slate-900 mb-3">Destination not found</h1>
          <p className="text-slate-500 mb-6">This destination may have been removed or the URL is incorrect.</p>
          <Link to="/destinations">
            <Button variant="primary" leftIcon={<ArrowLeft size={14} />}>Back to Destinations</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      <section className="relative overflow-hidden min-h-[52vh] flex items-end">
        <img src={destination.image} alt={destination.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/35 to-slate-800/10" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full">
          <div className="flex items-center gap-2 text-sm text-white/70 mb-4">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link to="/destinations" className="hover:text-white">Destinations</Link>
            <span>/</span>
            <span className="text-white">{destination.name}</span>
          </div>

          <div className="max-w-3xl">
            <Badge variant="service" size="sm" className="mb-3">Destination Guide</Badge>
            <h1 className="font-display font-bold text-4xl sm:text-5xl text-white mb-3">{destination.name}</h1>
            <p className="text-white/80 mb-5 max-w-2xl">
              Discover handpicked services and products around {destination.name}. Use this page as a quick launchpad for planning.
            </p>

            <div className="flex flex-wrap gap-2 mb-6">
              {destination.tags.map((tag) => (
                <span key={tag} className="px-3 py-1 text-xs rounded-full bg-white/15 text-white/90 border border-white/25">
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to={`/services?location=${encodeURIComponent(destination.name)}`}>
                <Button variant="gradient" size="lg" rightIcon={<ArrowRight size={14} />}>Browse Services</Button>
              </Link>
              <Link to={`/products?q=${encodeURIComponent(destination.name)}`}>
                <Button variant="glass" size="lg" rightIcon={<Compass size={14} />}>Search Products</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { label: 'Listings', value: destination.listings },
            { label: 'Top Tags', value: destination.tags.length },
            { label: 'Services Found', value: relatedListings.filter((item) => item.type === 'SERVICE').length },
            { label: 'Products Found', value: relatedListings.filter((item) => item.type === 'PHYSICAL_PRODUCT').length },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border-none shadow-sm rounded-3xl p-6 text-center hover:shadow-md transition-all">
              <p className="font-display text-4xl font-black text-primary-900 mb-1">{stat.value}</p>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="section-label mb-2 uppercase tracking-wide text-primary-600 font-bold">Explore Highlights</p>
            <h2 className="font-display font-black text-3xl text-gray-900">Popular In {destination.name}</h2>
          </div>
          <Link to={`/services?location=${encodeURIComponent(destination.name)}`}>
            <Button variant="ghost" size="lg" className="rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold" rightIcon={<ArrowRight size={18} strokeWidth={2.5} />}>View all in {destination.name}</Button>
          </Link>
        </div>

        {relatedListings.length === 0 ? (
          <div className="bg-gray-50 rounded-3xl py-20 text-center border-2 border-dashed border-gray-200">
            <p className="text-5xl mb-4">🔎</p>
            <h3 className="font-display font-bold text-2xl text-gray-900 mb-2">No linked listings yet</h3>
            <p className="text-base text-gray-500">Try checking nearby destinations or explore all services.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedListings.map((listing) => {
              const href = listing.type === 'SERVICE'
                ? `/services/${listing.categorySlug}/${listing.id}`
                : `/product/${listing.id}`;

              return (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Link to={href}>
                    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all group h-full flex flex-col">
                      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                        <img
                          src={listing.images[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div className="absolute top-4 left-4">
                          <Badge variant={listing.type === 'SERVICE' ? 'service' : 'product'} size="md" className="font-bold shadow-sm backdrop-blur-md bg-white/90">
                            {listing.type === 'SERVICE' ? 'Service' : 'Product'}
                          </Badge>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-display font-bold text-lg text-gray-900 line-clamp-1 mb-2 group-hover:text-primary-600 transition-colors">
                          {listing.title}
                        </h3>
                        <p className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-1.5">
                          <MapPin size={16} className="text-primary-500" />
                          <span className="truncate">{listing.city ?? destination.name}</span>
                        </p>
                        
                        <div className="mb-auto">
                           <Rating value={listing.rating} count={listing.reviewCount} size="sm" />
                        </div>

                        <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                          <div className="flex flex-col">
                            {listing.originalPrice && (
                              <span className="text-xs font-bold text-gray-400 line-through mb-0.5">{formatCurrency(listing.originalPrice)}</span>
                            )}
                            <span className="font-display font-black text-xl text-gray-900">{formatCurrency(listing.price)}</span>
                          </div>
                          <div className="bg-gray-100 text-gray-900 group-hover:bg-primary-600 group-hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                            {listing.type === 'SERVICE' ? 'Book' : 'View'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default DestinationDetailPage;
