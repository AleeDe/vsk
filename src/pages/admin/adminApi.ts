import { supabase } from '../../lib/supabase';

export type AdminProfile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: 'CUSTOMER' | 'PARTNER' | 'ADMIN';
  created_at: string;
};

export type AdminListing = {
  id: string;
  title: string;
  type: 'SERVICE' | 'PHYSICAL_PRODUCT';
  category_name: string | null;
  category_slug: string | null;
  vendor_id: string;
  price: number;
  currency: string;
  status: string;
  featured: boolean;
  stock: number | null;
  city: string | null;
  created_at: string;
};

export type AdminOrder = {
  id: string;
  customer_id: string;
  status: string;
  payment_status: string;
  payment_method: string | null;
  total: number;
  currency: string;
  created_at: string;
};

export type AdminOrderItem = {
  id: string;
  order_id: string;
  listing_id: string | null;
  title: string;
  type: 'SERVICE' | 'PHYSICAL_PRODUCT';
  quantity: number;
  price: number;
  currency: string;
  status: string;
  vendor_id: string;
  created_at: string;
};

export type AdminCategory = {
  id: string;
  slug: string;
  name: string;
  type: 'SERVICE' | 'PHYSICAL_PRODUCT';
  icon: string | null;
  description: string | null;
  is_active: boolean;
  sort_order?: number;
  created_at: string;
  item_count?: number;
};

export type SalesFeeRule = {
  id: string;
  min_sales: number;
  max_sales: number | null;
  rate_percent: number;
  fixed_fee_per_order: number;
  is_active: boolean;
  effective_from: string;
  created_at: string;
};

export type PartnerMonthlySettlement = {
  id: string;
  partner_id: string;
  partner_name: string | null;
  period_month: string;
  gross_sales: number;
  refunds: number;
  net_sales: number;
  order_count: number;
  rate_percent: number;
  fixed_fee_per_order: number;
  platform_fee: number;
  partner_payout: number;
  status: 'PENDING' | 'FINALIZED' | 'PAID';
  created_at: string;
};

export type DashboardStats = {
  totalUsers: number;
  totalPartners: number;
  totalListings: number;
  totalOrders: number;
  totalRevenue: number;
  activeListings: number;
  activeFeeRules: number;
  settlementCount: number;
  totalNetSales: number;
  totalPlatformFees: number;
};

export const fetchDashboardStats = async (): Promise<DashboardStats> => {
  const [profilesResult, listingsResult, ordersResult, feeRulesResult, settlementsResult] = await Promise.all([
    supabase.from('profiles').select('role', { count: 'exact' }),
    supabase.from('listings').select('status', { count: 'exact' }),
    supabase.from('orders').select('total', { count: 'exact' }),
    supabase
      .from('sales_fee_rules')
      .select('is_active', { count: 'exact' })
      .then((result) => {
        if (result.error && result.error.code === '42P01') {
          return { data: [] as Array<{ is_active: boolean }>, error: null };
        }
        return result;
      }),
    supabase
      .from('partner_monthly_settlements')
      .select('net_sales, platform_fee', { count: 'exact' })
      .then((result) => {
        if (result.error && result.error.code === '42P01') {
          return { data: [] as Array<{ net_sales: number; platform_fee: number }>, error: null };
        }
        return result;
      }),
  ]);

  if (profilesResult.error) throw profilesResult.error;
  if (listingsResult.error) throw listingsResult.error;
  if (ordersResult.error) throw ordersResult.error;
  if (feeRulesResult.error) throw feeRulesResult.error;
  if (settlementsResult.error) throw settlementsResult.error;

  const profiles = profilesResult.data ?? [];
  const listings = listingsResult.data ?? [];
  const orders = ordersResult.data ?? [];
  const feeRules = feeRulesResult.data ?? [];
  const settlements = settlementsResult.data ?? [];

  return {
    totalUsers: profiles.length,
    totalPartners: profiles.filter((p) => p.role === 'PARTNER').length,
    totalListings: listings.length,
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0),
    activeListings: listings.filter((listing) => listing.status === 'active').length,
    activeFeeRules: feeRules.filter((row) => row.is_active).length,
    settlementCount: settlements.length,
    totalNetSales: settlements.reduce((sum, row) => sum + (Number(row.net_sales) || 0), 0),
    totalPlatformFees: settlements.reduce((sum, row) => sum + (Number(row.platform_fee) || 0), 0),
  };
};

export const fetchAdminProfiles = async (): Promise<AdminProfile[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, phone, role, created_at')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as AdminProfile[];
};

export const updateProfileRole = async (profileId: string, role: AdminProfile['role']) => {
  const { error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', profileId);

  if (error) throw error;
};

export const fetchAdminListings = async (): Promise<AdminListing[]> => {
  const { data, error } = await supabase
    .from('listings')
    .select('id, title, type, category:categories!listings_category_uuid_fkey(name, slug), vendor_id, price, currency, status, featured, stock, city, created_at')
    .order('created_at', { ascending: false });

  if (error) throw error;

  const normalizeCategory = (
    value: { name: string; slug: string } | Array<{ name: string; slug: string }> | null
  ): { name: string; slug: string } | null => {
    if (!value) return null;
    return Array.isArray(value) ? (value[0] ?? null) : value;
  };

  return ((data ?? []) as Array<{
    id: string;
    title: string;
    type: 'SERVICE' | 'PHYSICAL_PRODUCT';
    category: { name: string; slug: string } | Array<{ name: string; slug: string }> | null;
    vendor_id: string;
    price: number;
    currency: string;
    status: string;
    featured: boolean;
    stock: number | null;
    city: string | null;
    created_at: string;
  }>).map((row) => {
    const category = normalizeCategory(row.category);
    return {
    id: row.id,
    title: row.title,
    type: row.type,
    category_name: category?.name ?? null,
    category_slug: category?.slug ?? null,
    vendor_id: row.vendor_id,
    price: row.price,
    currency: row.currency,
    status: row.status,
    featured: row.featured,
    stock: row.stock,
    city: row.city,
    created_at: row.created_at,
  }});
};

export const updateListingStatus = async (listingId: string, status: string) => {
  const { error } = await supabase
    .from('listings')
    .update({ status })
    .eq('id', listingId);

  if (error) throw error;
};

export const setListingFeatured = async (listingId: string, featured: boolean) => {
  const { error } = await supabase
    .from('listings')
    .update({ featured })
    .eq('id', listingId);

  if (error) throw error;
};

export const fetchAdminOrders = async (): Promise<AdminOrder[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select('id, customer_id, status, payment_status, payment_method, total, currency, created_at')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as AdminOrder[];
};

export const fetchAdminOrderItems = async (): Promise<AdminOrderItem[]> => {
  const { data, error } = await supabase
    .from('order_items')
    .select('id, order_id, listing_id, title, type, quantity, price, currency, status, vendor_id, created_at')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as AdminOrderItem[];
};

export const fetchAdminCategories = async (): Promise<AdminCategory[]> => {
  const { data, error } = await supabase
    .from('categories')
    .select('id, slug, name, type, icon, description, is_active, sort_order, created_at')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;

  const { data: listingCounts, error: listingError } = await supabase
    .from('listings')
    .select('category_uuid')
    .eq('status', 'active')
    .not('category_uuid', 'is', null);

  if (listingError) throw listingError;

  const countMap = new Map<string, number>();
  for (const row of listingCounts ?? []) {
    const key = row.category_uuid as string;
    countMap.set(key, (countMap.get(key) ?? 0) + 1);
  }

  return ((data ?? []) as AdminCategory[]).map((row) => ({
    ...row,
    item_count: countMap.get(row.id) ?? 0,
  }));
};

export const createAdminCategory = async (payload: {
  slug: string;
  name: string;
  type: 'SERVICE' | 'PHYSICAL_PRODUCT';
  icon?: string | null;
  description?: string | null;
  sort_order?: number;
}) => {
  const { error } = await supabase
    .from('categories')
    .insert({
      slug: payload.slug,
      name: payload.name,
      type: payload.type,
      icon: payload.icon ?? null,
      description: payload.description ?? null,
      sort_order: payload.sort_order ?? 0,
      is_active: true,
    });

  if (error) throw error;
};

export const updateAdminCategory = async (
  categoryId: string,
  payload: Partial<Pick<AdminCategory, 'slug' | 'name' | 'type' | 'icon' | 'description' | 'is_active' | 'sort_order'>>
) => {
  const { error } = await supabase
    .from('categories')
    .update(payload)
    .eq('id', categoryId);

  if (error) throw error;
};

export const deleteAdminCategory = async (categoryId: string) => {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId);

  if (error) throw error;
};

export const uploadCategoryIcon = async (file: File): Promise<string> => {
  const extension = file.name.split('.').pop() ?? 'png';
  const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from('category-icons')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage.from('category-icons').getPublicUrl(filePath);
  return data.publicUrl;
};

export const fetchSalesFeeRules = async (): Promise<SalesFeeRule[]> => {
  const { data, error } = await supabase
    .from('sales_fee_rules')
    .select('id, min_sales, max_sales, rate_percent, fixed_fee_per_order, is_active, effective_from, created_at')
    .order('min_sales', { ascending: true });

  if (error) throw error;
  return (data ?? []) as SalesFeeRule[];
};

export const fetchPartnerMonthlySettlements = async (): Promise<PartnerMonthlySettlement[]> => {
  const { data, error } = await supabase
    .from('partner_monthly_settlements')
    .select('id, partner_id, period_month, gross_sales, refunds, net_sales, order_count, rate_percent, fixed_fee_per_order, platform_fee, partner_payout, status, created_at, partner:profiles!partner_monthly_settlements_partner_id_fkey(full_name)')
    .order('period_month', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;

  return ((data ?? []) as Array<{
    id: string;
    partner_id: string;
    period_month: string;
    gross_sales: number;
    refunds: number;
    net_sales: number;
    order_count: number;
    rate_percent: number;
    fixed_fee_per_order: number;
    platform_fee: number;
    partner_payout: number;
    status: 'PENDING' | 'FINALIZED' | 'PAID';
    created_at: string;
    partner: { full_name: string | null } | Array<{ full_name: string | null }> | null;
  }>).map((row) => {
    const partner = Array.isArray(row.partner) ? (row.partner[0] ?? null) : row.partner;
    return {
      id: row.id,
      partner_id: row.partner_id,
      partner_name: partner?.full_name ?? null,
      period_month: row.period_month,
      gross_sales: row.gross_sales,
      refunds: row.refunds,
      net_sales: row.net_sales,
      order_count: row.order_count,
      rate_percent: row.rate_percent,
      fixed_fee_per_order: row.fixed_fee_per_order,
      platform_fee: row.platform_fee,
      partner_payout: row.partner_payout,
      status: row.status,
      created_at: row.created_at,
    };
  });
};
