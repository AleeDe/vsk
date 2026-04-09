import { supabase } from './supabase';
import type { Category, Listing, Review } from '../types';

export interface Destination {
  id: string;
  name: string;
  image: string;
  tags: string[];
  listings: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  text: string;
  location: string;
}

type ListingRow = {
  id: string | number;
  title: string;
  slug: string;
  type: string;
  category_uuid?: string | null;
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  category_id?: string | null;
  category_name?: string | null;
  category_slug?: string | null;
  vendor_id: string | null;
  vendor_name?: string | null;
  vendor_avatar?: string | null;
  price: number;
  original_price?: number | null;
  currency: string;
  images: string[];
  description: string;
  short_description: string | null;
  attributes: Record<string, unknown>;
  rating: number;
  review_count: number;
  status: string;
  featured: boolean;
  tags: string[];
  availability?: unknown;
  processing_days: number | null;
  stock: number | null;
  variants: unknown;
  weight: number | null;
  dimensions: string | null;
  cash_on_delivery: boolean | null;
  location?: string | null;
  city: string | null;
  country: string | null;
  created_at: string;
  updated_at: string;
};

type ListingSelectRow = Omit<ListingRow, 'vendor_name' | 'vendor_avatar' | 'original_price' | 'availability' | 'location'> & {
  location_details?: unknown;
  category?: { id: string; name: string; slug: string } | Array<{ id: string; name: string; slug: string }> | null;
};

const normalizeCategoryRelation = (
  value: ListingSelectRow['category']
): { id: string; name: string; slug: string } | null => {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
};

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  type: string;
  icon: string | null;
  description: string | null;
  attributes: Record<string, unknown>;
  active: boolean;
  item_count: number;
};

type NormalizedCategoryRow = {
  id: string;
  name: string;
  slug: string;
  type: 'SERVICE' | 'PHYSICAL_PRODUCT';
  icon: string | null;
  description: string | null;
  is_active: boolean;
};

type TestimonialRow = {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  text: string;
  location: string;
};

const toListing = (row: ListingRow): Listing => ({
  id: String(row.id),
  title: row.title,
  slug: row.slug,
  type: row.type === 'PHYSICAL_PRODUCT' ? 'PHYSICAL_PRODUCT' : 'SERVICE',
  categoryId: row.category?.id ?? row.category_id ?? '',
  categoryName: row.category?.name ?? row.category_name ?? '',
  categorySlug: row.category?.slug ?? row.category_slug ?? '',
  vendorId: row.vendor_id ?? '',
  vendorName: row.vendor_name ?? '',
  vendorAvatar: row.vendor_avatar ?? undefined,
  price: row.price,
  originalPrice: row.original_price ?? undefined,
  currency: row.currency,
  images: row.images ?? [],
  description: row.description,
  shortDescription: row.short_description ?? '',
  attributes: row.attributes ?? {},
  rating: row.rating,
  reviewCount: row.review_count,
  status: row.status as Listing['status'],
  featured: row.featured,
  tags: row.tags ?? [],
  availability: Array.isArray(row.availability) ? row.availability as Listing['availability'] : undefined,
  processingDays: row.processing_days ?? undefined,
  stock: row.stock ?? undefined,
  variants: Array.isArray(row.variants) ? row.variants as Listing['variants'] : undefined,
  weight: row.weight ?? undefined,
  dimensions: row.dimensions ?? undefined,
  cashOnDelivery: row.cash_on_delivery ?? undefined,
  location: row.location ?? undefined,
  city: row.city ?? undefined,
  country: row.country ?? undefined,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const toCategory = (row: CategoryRow): Category => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  type: row.type === 'PHYSICAL_PRODUCT' ? 'PHYSICAL_PRODUCT' : 'SERVICE',
  icon: row.icon ?? '',
  description: row.description ?? '',
  attributes: (row.attributes ?? {}) as Category['attributes'],
  active: row.active,
  itemCount: row.item_count,
});

export const fetchCatalogListings = async (): Promise<Listing[]> => {
  const { data, error } = await supabase
    .from('listings')
    .select('id, title, slug, type, category_uuid, category:categories!listings_category_uuid_fkey(id, name, slug), vendor_id, price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location_details, city, country, created_at, updated_at')
    .order('created_at', { ascending: false });

  if (error) throw error;

  const rows = (data ?? []) as ListingSelectRow[];
  const vendorIds = Array.from(new Set(rows.map((row) => row.vendor_id).filter((id): id is string => Boolean(id))));

  const vendorMap = new Map<string, { full_name: string | null; avatar_url: string | null }>();
  if (vendorIds.length > 0) {
    const { data: vendorRows, error: vendorError } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url')
      .in('id', vendorIds);

    if (vendorError) throw vendorError;
    for (const vendor of vendorRows ?? []) {
      vendorMap.set(vendor.id, {
        full_name: vendor.full_name,
        avatar_url: vendor.avatar_url,
      });
    }
  }

  return rows.map((row) => {
    const vendor = row.vendor_id ? vendorMap.get(row.vendor_id) : undefined;
    const category = normalizeCategoryRelation(row.category);
    return toListing({
      ...row,
      category,
      id: String(row.id),
      vendor_name: vendor?.full_name ?? 'Partner',
      vendor_avatar: vendor?.avatar_url ?? null,
      original_price: null,
      availability: null,
      location: row.location_details ? JSON.stringify(row.location_details) : null,
    } as ListingRow);
  });
};

export const fetchCatalogListingById = async (id: string): Promise<Listing | null> => {
  const { data, error } = await supabase
    .from('listings')
    .select('id, title, slug, type, category_uuid, category:categories!listings_category_uuid_fkey(id, name, slug), vendor_id, price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location_details, city, country, created_at, updated_at')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as ListingSelectRow;
  let vendorName = 'Partner';
  let vendorAvatar: string | null = null;

  if (row.vendor_id) {
    const { data: vendor, error: vendorError } = await supabase
      .from('profiles')
      .select('full_name, avatar_url')
      .eq('id', row.vendor_id)
      .maybeSingle();

    if (vendorError) throw vendorError;
    vendorName = vendor?.full_name ?? 'Partner';
    vendorAvatar = vendor?.avatar_url ?? null;
  }

  const category = normalizeCategoryRelation(row.category);

  return toListing({
    ...row,
    category,
    id: String(row.id),
    vendor_name: vendorName,
    vendor_avatar: vendorAvatar,
    original_price: null,
    availability: null,
    location: row.location_details ? JSON.stringify(row.location_details) : null,
  } as ListingRow);
};

export const fetchCatalogListingsByIds = async (ids: string[]): Promise<Listing[]> => {
  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from('listings')
    .select('id, title, slug, type, category_uuid, category:categories!listings_category_uuid_fkey(id, name, slug), vendor_id, price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location_details, city, country, created_at, updated_at')
    .in('id', ids);

  if (error) throw error;

  const rows = (data ?? []) as ListingSelectRow[];
  const vendorIds = Array.from(new Set(rows.map((row) => row.vendor_id).filter((vendorId): vendorId is string => Boolean(vendorId))));

  const vendorMap = new Map<string, { full_name: string | null; avatar_url: string | null }>();
  if (vendorIds.length > 0) {
    const { data: vendorRows, error: vendorError } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url')
      .in('id', vendorIds);

    if (vendorError) throw vendorError;
    for (const vendor of vendorRows ?? []) {
      vendorMap.set(vendor.id, {
        full_name: vendor.full_name,
        avatar_url: vendor.avatar_url,
      });
    }
  }

  return rows.map((row) => {
    const vendor = row.vendor_id ? vendorMap.get(row.vendor_id) : undefined;
    const category = normalizeCategoryRelation(row.category);
    return toListing({
      ...row,
      category,
      id: String(row.id),
      vendor_name: vendor?.full_name ?? 'Partner',
      vendor_avatar: vendor?.avatar_url ?? null,
      original_price: null,
      availability: null,
      location: row.location_details ? JSON.stringify(row.location_details) : null,
    } as ListingRow);
  });
};

export const fetchCatalogCategories = async (type?: 'SERVICE' | 'PHYSICAL_PRODUCT'): Promise<Category[]> => {
  // Preferred path: normalized categories table.
  let normalizedQuery = supabase
    .from('categories')
    .select('id, name, slug, type, icon, description, is_active')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (type) {
    normalizedQuery = normalizedQuery.eq('type', type);
  }

  const normalizedResult = await normalizedQuery;
  if (!normalizedResult.error) {
    const categoryRows = (normalizedResult.data ?? []) as NormalizedCategoryRow[];

    const { data: listingRows, error: listingError } = await supabase
      .from('listings')
      .select('category_uuid')
      .eq('status', 'active')
      .not('category_uuid', 'is', null);

    if (listingError) throw listingError;

    const counts = new Map<string, number>();
    for (const row of listingRows ?? []) {
      const key = row.category_uuid as string;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    return categoryRows.map((row) => toCategory({
      id: row.id,
      name: row.name,
      slug: row.slug,
      type: row.type,
      icon: row.icon,
      description: row.description,
      attributes: {},
      active: row.is_active,
      item_count: counts.get(row.id) ?? 0,
    }));
  }

  // Fallback path for environments where normalization migration has not run yet.
  let query = supabase
    .from('listings')
    .select('category_id, category_name, category_slug, type')
    .eq('status', 'active')
    .not('category_slug', 'is', null);

  if (type) {
    query = query.eq('type', type);
  }

  const { data, error } = await query;
  if (error) throw error;

  const categoryMap = new Map<string, CategoryRow>();
  for (const row of data ?? []) {
    const slug = row.category_slug as string;
    const existing = categoryMap.get(slug);
    if (existing) {
      existing.item_count += 1;
      continue;
    }

    categoryMap.set(slug, {
      id: (row.category_id as string | null) ?? `cat_${slug}`,
      name: (row.category_name as string | null) ?? slug,
      slug,
      type: row.type as string,
      icon: null,
      description: null,
      attributes: {},
      active: true,
      item_count: 1,
    });
  }

  return Array.from(categoryMap.values())
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(toCategory);
};

export const fetchCatalogReviewsByListingId = async (listingId: string): Promise<Review[]> => {
  void listingId;
  return [];
};

export const fetchCatalogDestinations = async (): Promise<Destination[]> => {
  const { data, error } = await supabase
    .from('listings')
    .select('city, country, images, type')
    .eq('status', 'active')
    .not('city', 'is', null);

  if (error) throw error;

  const byCity = new Map<string, Destination>();
  for (const row of data ?? []) {
    const name = row.city as string;
    const key = name.toLowerCase().replace(/\s+/g, '-');
    const existing = byCity.get(key);
    const rowImages = Array.isArray(row.images) ? (row.images as string[]) : [];
    const image = rowImages[0] ?? 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80';

    if (!existing) {
      byCity.set(key, {
        id: key,
        name,
        image,
        tags: [],
        listings: 1,
      });
    } else {
      existing.listings += 1;
      if (!existing.image && image) {
        existing.image = image;
      }
    }

    const destination = byCity.get(key);
    if (!destination) continue;

    const label = row.type === 'SERVICE' ? 'Services' : 'Shopping';
    if (!destination.tags.includes(label)) {
      destination.tags.push(label);
    }

    const country = (row.country as string | null) ?? 'Pakistan';
    if (!destination.tags.includes(country)) {
      destination.tags.push(country);
    }
  }

  return Array.from(byCity.values()).sort((a, b) => b.listings - a.listings);
};

export const fetchCatalogTestimonials = async (): Promise<Testimonial[]> => {
  const rows: TestimonialRow[] = [
    {
      id: 't1',
      name: 'Muhammad Raza',
      role: 'Travel Blogger',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=raza',
      rating: 5,
      text: 'VSK completely changed how I plan trips. I booked my hotel, visa service, and travel gear all in one place. The checkout experience is seamless.',
      location: 'Lahore',
    },
    {
      id: 't2',
      name: 'Fatima Zahra',
      role: 'Frequent Traveler',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=fatima',
      rating: 5,
      text: 'I was impressed by the quality of local vendors on VSK. Got authentic Hunza dry fruits delivered in 2 days. Will definitely order again!',
      location: 'Islamabad',
    },
    {
      id: 't3',
      name: 'Bilal Ahmed',
      role: 'Business Traveler',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bilal',
      rating: 4,
      text: 'The visa processing service was fantastic. Everything was handled professionally and my UK visa came through without hassle.',
      location: 'Karachi',
    },
  ];

  return rows;
};
