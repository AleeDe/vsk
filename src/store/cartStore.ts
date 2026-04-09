import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem } from '../types';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isValidPersistedCartItem = (item: unknown): item is CartItem => {
  if (!item || typeof item !== 'object') return false;

  const row = item as Partial<CartItem>;
  if (!row.listingId || typeof row.listingId !== 'string' || !UUID_REGEX.test(row.listingId)) return false;
  if (!row.type || (row.type !== 'SERVICE' && row.type !== 'PHYSICAL_PRODUCT')) return false;
  if (!row.title || typeof row.title !== 'string') return false;
  if (!row.image || typeof row.image !== 'string') return false;
  if (typeof row.price !== 'number' || Number.isNaN(row.price) || row.price < 0) return false;
  if (typeof row.quantity !== 'number' || Number.isNaN(row.quantity) || row.quantity <= 0) return false;
  return true;
};

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  // Actions
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;
  // Computed
  totalItems: () => number;
  subtotal: () => number;
  hasPhysicalProducts: () => boolean;
  hasServices: () => boolean;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) => {
        const id = `cart_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        set((state) => {
          // Check if same listing + same variants exists (products only)
          if (item.type === 'PHYSICAL_PRODUCT' && item.selectedVariants) {
            const existing = state.items.find(
              (i) =>
                i.listingId === item.listingId &&
                JSON.stringify(i.selectedVariants) === JSON.stringify(item.selectedVariants)
            );
            if (existing) {
              return {
                items: state.items.map((i) =>
                  i.id === existing.id
                    ? { ...i, quantity: Math.min(i.quantity + 1, i.stock ?? 99) }
                    : i
                ),
              };
            }
          }
          return { items: [...state.items, { ...item, id }] };
        });
      },

      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, quantity: Math.min(quantity, i.stock ?? 99) } : i
          ),
        }));
      },

      clearCart: () => set({ items: [] }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),
      setCartOpen: (open) => set({ isOpen: open }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      hasPhysicalProducts: () =>
        get().items.some((i) => i.type === 'PHYSICAL_PRODUCT'),

      hasServices: () =>
        get().items.some((i) => i.type === 'SERVICE'),
    }),
    {
      name: 'vsk-cart',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState) => {
        const state = persistedState as Partial<CartStore> | undefined;
        const safeItems = Array.isArray(state?.items)
          ? state.items.filter(isValidPersistedCartItem)
          : [];

        return {
          ...(state ?? {}),
          items: safeItems,
          isOpen: false,
        } as CartStore;
      },
    }
  )
);
