import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

export const useWishlist = () => {
  const user = useAuthStore((state) => state.user);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadWishlist = async () => {
      if (!user) {
        setWishlistIds(new Set());
        return;
      }

      setLoading(true);
      const { data, error } = await supabase
        .from('wishlist_items')
        .select('listing_ref')
        .eq('user_id', user.id);

      if (error) {
        toast.error(error.message);
        setWishlistIds(new Set());
      } else {
        setWishlistIds(new Set((data ?? []).map((row) => row.listing_ref as string).filter(Boolean)));
      }

      setLoading(false);
    };

    void loadWishlist();
  }, [user]);

  const isWishlisted = useCallback(
    (listingId: string) => wishlistIds.has(listingId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (listingId: string, listingTitle?: string) => {
      if (!user) {
        toast.error('Please sign in to save items to your wishlist.');
        return;
      }

      const currentlySaved = wishlistIds.has(listingId);

      if (currentlySaved) {
        const { error } = await supabase
          .from('wishlist_items')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_ref', listingId);

        if (error) {
          toast.error(error.message);
          return;
        }

        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(listingId);
          return next;
        });
        toast.success('Removed from wishlist.');
        return;
      }

      const { error } = await supabase
        .from('wishlist_items')
        .insert({ user_id: user.id, listing_ref: listingId });

      if (error) {
        toast.error(error.message);
        return;
      }

      setWishlistIds((prev) => new Set(prev).add(listingId));
      toast.success(`Saved${listingTitle ? `: ${listingTitle}` : ''}`);
    },
    [user, wishlistIds]
  );

  return useMemo(
    () => ({ isWishlisted, toggleWishlist, loading }),
    [isWishlisted, toggleWishlist, loading]
  );
};
