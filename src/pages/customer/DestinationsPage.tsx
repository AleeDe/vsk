import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Search, SlidersHorizontal, ArrowRight, Compass } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { fetchCatalogDestinations, type Destination } from '../../lib/catalogApi';
import { toast } from 'sonner';

const SORT_OPTIONS = [
  { value: 'listings_desc', label: 'Most Listings' },
  { value: 'listings_asc', label: 'Least Listings' },
  { value: 'name_asc', label: 'Name A-Z' },
];

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const DestinationsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [popularDestinations, setPopularDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const query = searchParams.get('q') ?? '';
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('listings_desc');

  useEffect(() => {
    const loadDestinations = async () => {
      try {
        setLoading(true);
        const data = await fetchCatalogDestinations();
        setPopularDestinations(data);
      } catch (error) {
        console.error('Failed to load destinations:', error);
        toast.error('Failed to load destinations.');
      } finally {
        setLoading(false);
      }
    };

    void loadDestinations();
  }, []);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    popularDestinations.forEach((destination) => {
      destination.tags.forEach((tag) => tags.add(tag));
    });
    return ['all', ...Array.from(tags)];
  }, [popularDestinations]);

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = popularDestinations.filter((destination) => {
      const matchesQuery =
        q.length === 0 ||
        destination.name.toLowerCase().includes(q) ||
        destination.tags.some((tag) => tag.toLowerCase().includes(q));

      const matchesTag = selectedTag === 'all' || destination.tags.includes(selectedTag);
      return matchesQuery && matchesTag;
    });

    const sorted = [...filtered];

    if (sortBy === 'listings_desc') sorted.sort((a, b) => b.listings - a.listings);
    if (sortBy === 'listings_asc') sorted.sort((a, b) => a.listings - b.listings);
    if (sortBy === 'name_asc') sorted.sort((a, b) => a.name.localeCompare(b.name));

    return sorted;
  }, [popularDestinations, query, selectedTag, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      <section className="bg-gradient-to-r from-primary-700 to-teal-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-white/70 mb-3">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">Destinations</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-white/70 font-semibold mb-2">Destination Explorer</p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl mb-2">Discover Pakistan, One Place At A Time</h1>
              <p className="text-white/80 max-w-2xl">
                Explore destinations, compare available listings, and jump straight into verified stays and services.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 min-w-[260px]">
              <div className="rounded-xl bg-white/15 border border-white/25 px-4 py-3 text-center">
                <p className="font-display text-2xl font-bold">{popularDestinations.length}</p>
                <p className="text-xs text-white/70">Destinations</p>
              </div>
              <div className="rounded-xl bg-white/15 border border-white/25 px-4 py-3 text-center">
                <p className="font-display text-2xl font-bold">{popularDestinations.reduce((sum, d) => sum + d.listings, 0)}</p>
                <p className="text-xs text-white/70">Total Listings</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 sm:p-5 mb-7">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 mb-4">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 focus-within:ring-2 focus-within:ring-primary-100">
              <Search size={16} className="text-slate-400" />
              <input
                value={query}
                onChange={(e) => {
                  const next = new URLSearchParams(searchParams);
                  if (e.target.value.trim()) next.set('q', e.target.value);
                  else next.delete('q');
                  setSearchParams(next);
                }}
                placeholder="Search destination or vibe (e.g. mountains, food, culture)..."
                className="w-full border-0 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none focus:ring-0"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
              <SlidersHorizontal size={16} className="text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-0 focus:ring-0 text-sm text-slate-700 outline-none cursor-pointer"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  selectedTag === tag
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-primary-300'
                }`}
              >
                {tag === 'all' ? 'All Tags' : tag}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-slate-500">{filteredDestinations.length} destination(s) found</p>
          <Link to="/services">
            <Button variant="ghost" size="sm" rightIcon={<ArrowRight size={14} />}>Browse All Services</Button>
          </Link>
        </div>

        {loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl py-16 text-center">
            <h3 className="font-semibold text-slate-800 mb-1">Loading destinations...</h3>
          </div>
        ) : filteredDestinations.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl py-16 text-center">
            <p className="text-4xl mb-3">🧭</p>
            <h3 className="font-semibold text-slate-800 mb-1">No destination found</h3>
            <p className="text-sm text-slate-500">Try a different keyword or tag.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredDestinations.map((destination) => (
              <motion.div
                key={destination.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="group h-full rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={destination.image}
                      alt={destination.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="font-display text-xl font-bold text-white">{destination.name}</h3>
                      <p className="text-white/80 text-xs mt-1">{destination.listings} active listing(s)</p>
                    </div>
                    <div className="absolute top-3 left-3">
                      <Badge variant="service" size="sm">Destination</Badge>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap gap-2 mb-4">
                      {destination.tags.map((tag) => (
                        <span key={tag} className="px-2.5 py-1 text-xs rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin size={13} />
                        Explore {destination.name}
                      </div>
                      <Link to={`/destinations/${toSlug(destination.name)}`}>
                        <Button variant="primary" size="sm" rightIcon={<ArrowRight size={13} />}>
                          See Products & Services
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-10 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-300 font-semibold mb-2">Trip Planning Tip</p>
              <h3 className="font-display text-2xl font-bold mb-1">Pick Destination First, Then Match Services</h3>
              <p className="text-sm text-slate-300">This flow reduces decision fatigue and helps compare relevant options faster.</p>
            </div>
            <Link to="/services">
              <Button variant="glass" size="lg" rightIcon={<Compass size={16} />}>Start Planning</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DestinationsPage;
