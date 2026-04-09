import { create } from 'zustand';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import type { User, UserRole } from '../types';
import { supabase } from '../lib/supabase';

type SupabaseUserRole = 'CUSTOMER' | 'PARTNER' | 'ADMIN';

interface ProfileRow {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: SupabaseUserRole;
  phone: string | null;
  created_at: string;
}

interface ProfileRpcRow {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: SupabaseUserRole;
  phone: string | null;
  created_at: string;
}

interface AuthUserShape {
  id: string;
  email?: string;
  app_metadata?: Record<string, unknown>;
}

interface AuthResult {
  error: string | null;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  isInitialized: boolean;
  // Actions
  initialize: () => Promise<void>;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  clearAuthError: () => void;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (payload: { name: string; email: string; password: string }) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  // Utility
  hasRole: (role: UserRole) => boolean;
}

let authSubscriptionSet = false;

const roleMap: Record<SupabaseUserRole, UserRole> = {
  CUSTOMER: 'customer',
  PARTNER: 'partner',
  ADMIN: 'admin',
};

const parseRole = (value: unknown): UserRole | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.toUpperCase();
  if (normalized === 'ADMIN') return 'admin';
  if (normalized === 'PARTNER') return 'partner';
  if (normalized === 'CUSTOMER') return 'customer';
  return null;
};

const toUser = (authUser: AuthUserShape, profile: ProfileRow | null): User => {
  const metadataRole = parseRole(authUser.app_metadata?.role ?? authUser.app_metadata?.user_role);
  return {
    id: authUser.id,
    name: profile?.full_name?.trim() || authUser.email?.split('@')[0] || 'User',
    email: authUser.email || '',
    avatar: profile?.avatar_url || undefined,
    role: profile ? roleMap[profile.role] : (metadataRole ?? 'customer'),
    phone: profile?.phone || undefined,
    createdAt: profile?.created_at || new Date().toISOString(),
  };
};

const getProfile = async (userId: string): Promise<ProfileRow | null> => {
  if (userId === (await supabase.auth.getUser()).data.user?.id) {
    const { data: rpcData, error: rpcError } = await supabase.rpc('get_my_profile');
    if (!rpcError && Array.isArray(rpcData) && rpcData.length > 0) {
      return rpcData[0] as ProfileRpcRow;
    }
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, role, phone, created_at')
      .eq('id', userId)
      .maybeSingle();

    if (!error) {
      if (data || attempt === 2) {
        return data;
      }

      await new Promise((resolve) => window.setTimeout(resolve, 120));
      continue;
    }

    if (attempt === 2) {
      console.error('Failed to fetch profile:', error.message);
      return null;
    }

    await new Promise((resolve) => window.setTimeout(resolve, 120));
  }

  return null;
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  authError: null,
  isInitialized: false,

  initialize: async () => {
    if (get().isInitialized) {
      return;
    }

    set({ isLoading: true, authError: null });

    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) {
      set({
        isLoading: false,
        isInitialized: true,
        authError: error.message,
      });
      return;
    }

    if (session?.user) {
      const profile = await getProfile(session.user.id);
      set({
        user: toUser(session.user, profile),
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
      });

      if (!profile) {
        window.setTimeout(() => {
          void (async () => {
            const delayedProfile = await getProfile(session.user.id);
            if (!delayedProfile) return;

            set((state) => {
              if (!state.user || state.user.id !== session.user.id) {
                return state;
              }
              return { ...state, user: toUser(session.user, delayedProfile) };
            });
          })();
        }, 1000);
      }
    } else {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
      });
    }

    if (!authSubscriptionSet) {
      supabase.auth.onAuthStateChange((_event: AuthChangeEvent, currentSession: Session | null) => {
        void (async () => {
          if (currentSession?.user) {
            const profile = await getProfile(currentSession.user.id);
            set({
              user: toUser(currentSession.user, profile),
              isAuthenticated: true,
              isLoading: false,
              authError: null,
            });

            if (!profile) {
              window.setTimeout(() => {
                void (async () => {
                  const delayedProfile = await getProfile(currentSession.user.id);
                  if (!delayedProfile) return;

                  set((state) => {
                    if (!state.user || state.user.id !== currentSession.user.id) {
                      return state;
                    }
                    return { ...state, user: toUser(currentSession.user, delayedProfile) };
                  });
                })();
              }, 1000);
            }

            return;
          }

          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            authError: null,
          });
        })();
      });

      authSubscriptionSet = true;
    }
  },

  setUser: (user) =>
    set({ user, isAuthenticated: !!user }),

  setLoading: (isLoading) => set({ isLoading }),

  clearAuthError: () => set({ authError: null }),

  login: async (email, password) => {
    set({ isLoading: true, authError: null });

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      set({ isLoading: false, authError: error.message });
      return { error: error.message };
    }

    set({ isLoading: false, authError: null });
    return { error: null };
  },

  register: async ({ name, email, password }) => {
    set({ isLoading: true, authError: null });

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (error) {
      set({ isLoading: false, authError: error.message });
      return { error: error.message };
    }

    set({ isLoading: false, authError: null });
    return { error: null };
  },

  requestPasswordReset: async (email) => {
    set({ isLoading: true, authError: null });

    const redirectTo = `${window.location.origin}/auth/reset-password`;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    const requestClientReset = async (): Promise<AuthResult> => {
      const { error: clientResetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });

      if (clientResetError) {
        set({ isLoading: false, authError: clientResetError.message });
        return { error: clientResetError.message };
      }

      set({ isLoading: false, authError: null });
      return { error: null };
    };

    const { error } = await supabase.functions.invoke('send-password-reset', {
      headers: {
        Authorization: `Bearer ${anonKey}`,
      },
      body: {
        email,
        redirectTo,
      },
    });

    if (error) {
      let errorMessage = error.message;
      let statusCode: number | null = null;

      const maybeContext = (error as { context?: Response }).context;
      if (maybeContext) {
        statusCode = maybeContext.status;
        try {
          const body = await maybeContext.json() as { error?: string };
          if (body?.error) {
            errorMessage = body.error;
          }
        } catch {
          // Keep fallback error message
        }
      }

      // If function JWT verification blocks anonymous forgot-password requests,
      // fall back to Supabase Auth's native reset endpoint.
      if (statusCode === 401 || statusCode === 403) {
        return requestClientReset();
      }

      set({ isLoading: false, authError: errorMessage });
      return { error: errorMessage };
    }

    set({ isLoading: false, authError: null });
    return { error: null };
  },

  updatePassword: async (newPassword) => {
    set({ isLoading: true, authError: null });

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      set({ isLoading: false, authError: error.message });
      return { error: error.message };
    }

    set({ isLoading: false, authError: null });
    return { error: null };
  },

  logout: async () => {
    set({ isLoading: true, authError: null });
    const { error } = await supabase.auth.signOut();

    if (error) {
      set({ isLoading: false, authError: error.message });
      return;
    }

    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      authError: null,
    });
  },

  hasRole: (role) => get().user?.role === role,
}));
