import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { fetchCatalogListingsByIds } from '../../lib/catalogApi';
import type { Listing } from '../../types';

type WishlistRow = {
  id: string;
  listing_ref: string | null;
  created_at: string;
};

const WishlistPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<WishlistRow[]>([]);
  const [listingsById, setListingsById] = useState<Record<string, Listing>>({});

  useEffect(() => {
    const loadWishlist = async () => {
      if (!user) {
        setItems([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const { data, error } = await supabase
        .from('wishlist_items')
        .select('id, listing_ref, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        toast.error(error.message);
        setItems([]);
      } else {
        const rows = (data ?? []) as WishlistRow[];
        setItems(rows);

        const listingIds = rows
          .map((row) => row.listing_ref)
          .filter((value): value is string => Boolean(value));

        if (listingIds.length > 0) {
          const listings = await fetchCatalogListingsByIds(listingIds);
          const mapped = listings.reduce<Record<string, Listing>>((acc, listing) => {
            acc[listing.id] = listing;
            return acc;
          }, {});
          setListingsById(mapped);
        } else {
          setListingsById({});
        }
      }

      setLoading(false);
    };

    void loadWishlist();
  }, [user]);

  const removeItem = async (itemId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('wishlist_items')
      .delete()
      .eq('id', itemId)
      .eq('user_id', user.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== itemId));
    toast.success('Removed from wishlist.');
  };

  if (!user) {
    return (
      <div className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <h1 className="text-2xl font-bold text-slate-900">Your Wishlist</h1>
          <p className="mt-2 text-slate-500">Please sign in to access your saved items.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Profile</p>
          <h1 className="text-3xl font-bold text-slate-900">Wishlist</h1>
          <p className="mt-1 text-sm text-slate-500">Items you saved for later bookings and purchases.</p>
        </div>
        <div className="rounded-full bg-pink-50 px-4 py-1.5 text-sm font-semibold text-pink-700">
          {items.length} saved
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-card">Loading wishlist...</div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <Heart className="mx-auto h-8 w-8 text-pink-500" />
          <h2 className="mt-3 text-xl font-semibold text-slate-900">No saved items yet</h2>
          <p className="mt-1 text-sm text-slate-500">Start exploring and tap the heart icon to build your shortlist.</p>
          <Link to="/services" className="mt-4 inline-block text-sm font-semibold text-primary-600 hover:text-primary-700">
            Browse services
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const listing = item.listing_ref ? listingsById[item.listing_ref] : undefined;
            if (!listing) return null;

            const detailHref = listing.type === 'SERVICE'
              ? `/services/${listing.categorySlug}/${listing.id}`
              : `/product/${listing.id}`;

            return (
              <div key={item.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
                <div className="grid grid-cols-[120px_1fr]">
                  <img
                    src={listing.images[0] ?? 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&q=80'}
                    alt={listing.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{listing.categoryName ?? 'Listing'}</p>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{listing.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">{[listing.city, listing.country].filter(Boolean).join(', ') || 'Pakistan'}</p>
                    <p className="mt-3 text-sm font-semibold text-slate-900">
                      {listing.currency} {listing.price.toLocaleString()}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Link
                        to={detailHref}
                        className="inline-flex h-9 items-center justify-center rounded-xl bg-primary-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
                      >
                        View
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          void removeItem(item.id);
                        }}
                        leftIcon={<Trash2 size={14} />}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
