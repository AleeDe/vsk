import { create } from 'zustand';

interface UIStore {
  theme: 'light' | 'dark';
  mobileMenuOpen: boolean;
  searchOpen: boolean;
  searchQuery: string;
  // Actions
  toggleTheme: () => void;
  setTheme: (t: 'light' | 'dark') => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  setSearchOpen: (open: boolean) => void;
  setSearchQuery: (q: string) => void;
}

export const useUIStore = create<UIStore>()((set) => ({
  theme: 'light',
  mobileMenuOpen: false,
  searchOpen: false,
  searchQuery: '',

  toggleTheme: () =>
    set((s) => {
      const next = s.theme === 'light' ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      return { theme: next };
    }),
  setTheme: (theme) => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    set({ theme });
  },
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  toggleMobileMenu: () => set((s) => ({ mobileMenuOpen: !s.mobileMenuOpen })),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
