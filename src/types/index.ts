// ─── Core Types for VSK Travel Marketplace ───────────────────────────────────

export type ItemType = 'SERVICE' | 'PHYSICAL_PRODUCT';
export type ServiceCategory = 'accommodation' | 'food' | 'visa' | 'documentation';
export type ProductCategory = 'accessories' | 'clothing' | 'food_items' | 'gifts' | 'essentials';
export type ListingStatus = 'draft' | 'pending_approval' | 'active' | 'rejected' | 'suspended';
export type OrderStatus = 'pending_payment' | 'awaiting_confirmation' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
export type PaymentMethod = 'stripe' | 'jazzcash' | 'easypaisa' | 'bank_transfer' | 'wallet' | 'cod';
export type UserRole = 'customer' | 'partner' | 'admin';
export type KycStatus = 'unverified' | 'pending' | 'approved' | 'rejected';

// ─── User ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  phone?: string;
  createdAt: string;
}

// ─── Category ─────────────────────────────────────────────────────────────────
export interface Category {
  id: string;
  name: string;
  slug: string;
  type: ItemType;
  icon: string;
  description: string;
  attributes: Record<string, AttributeDef>;
  active: boolean;
  itemCount: number;
}

export interface AttributeDef {
  label: string;
  type: 'text' | 'number' | 'select' | 'date' | 'boolean' | 'range';
  options?: string[];
  required?: boolean;
}

// ─── Product / Service Listing ────────────────────────────────────────────────
export interface Listing {
  id: string;
  title: string;
  slug: string;
  type: ItemType;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  vendorId: string;
  vendorName: string;
  vendorAvatar?: string;
  price: number;
  originalPrice?: number;
  currency: string;
  images: string[];
  description: string;
  shortDescription: string;
  attributes: Record<string, unknown>;
  rating: number;
  reviewCount: number;
  status: ListingStatus;
  featured: boolean;
  tags: string[];
  // Service-specific
  availability?: AvailabilitySlot[];
  processingDays?: number;
  // Product-specific
  stock?: number;
  variants?: ProductVariant[];
  weight?: number;
  dimensions?: string;
  cashOnDelivery?: boolean;
  // Location
  location?: string;
  city?: string;
  country?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  name: string;           // e.g., "Size", "Color"
  options: VariantOption[];
}

export interface VariantOption {
  id: string;
  value: string;          // e.g., "M", "Blue"
  priceAdjustment?: number;
  stock?: number;
  sku?: string;
}

export interface AvailabilitySlot {
  date: string;
  available: boolean;
  price?: number;
  slots?: number;
}

// ─── Cart ─────────────────────────────────────────────────────────────────────
export interface CartItem {
  id: string;             // unique cart line id
  listingId: string;
  type: ItemType;
  title: string;
  image: string;
  price: number;
  currency: string;
  quantity: number;       // always 1 for services
  vendorName: string;
  categoryName: string;
  // Service extras
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  serviceDate?: string;
  // Product extras
  selectedVariants?: Record<string, string>;  // { Size: 'M', Color: 'Blue' }
  stock?: number;
  cashOnDeliveryAvailable?: boolean;
}

// ─── Order ────────────────────────────────────────────────────────────────────
export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  items: OrderItem[];
  subtotal: number;
  tax: number;
  fees: number;
  total: number;
  currency: string;
  shippingAddress?: Address;
  customerDetails: CustomerDetails;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  listingId: string;
  type: ItemType;
  title: string;
  image: string;
  price: number;
  quantity: number;
  vendorId: string;
  vendorName: string;
  categoryName: string;
  status: OrderStatus;
  // Snapshots
  selectedVariants?: Record<string, string>;
  serviceDetails?: Record<string, unknown>;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
}

// ─── Partner ──────────────────────────────────────────────────────────────────
export interface Partner {
  id: string;
  userId: string;
  businessName: string;
  description: string;
  logo?: string;
  website?: string;
  phone: string;
  email: string;
  kycStatus: KycStatus;
  categories: string[];
  rating: number;
  reviewCount: number;
  totalOrders: number;
  totalRevenue: number;
  activeListings: number;
  bankDetails?: BankDetails;
  documents?: Document[];
  createdAt: string;
  city: string;
}

export interface BankDetails {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban?: string;
}

export interface Document {
  type: 'registration' | 'tax_id' | 'license' | 'id_card';
  url: string;
  uploadedAt: string;
  verified: boolean;
}

// ─── Review ───────────────────────────────────────────────────────────────────
export interface Review {
  id: string;
  listingId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  helpful: number;
}

// ─── Search ───────────────────────────────────────────────────────────────────
export interface SearchResult {
  id: string;
  title: string;
  type: ItemType;
  category: string;
  price: number;
  image: string;
  rating: number;
  location?: string;
}

// ─── Filter State ─────────────────────────────────────────────────────────────
export interface FilterState {
  priceRange: [number, number];
  rating: number;
  location: string;
  category: string;
  sortBy: 'relevance' | 'price_low' | 'price_high' | 'rating' | 'newest';
  // Service filters
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  cuisineType?: string;
  deliveryMode?: 'delivery' | 'dine_in' | 'both';
  destinationCountry?: string;
  visaType?: string;
  urgency?: 'standard' | 'express' | 'urgent';
  // Product filters
  inStock?: boolean;
  cashOnDelivery?: boolean;
  vendor?: string;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export interface DashboardStat {
  label: string;
  value: string | number;
  change: number;
  changeLabel: string;
  icon: string;
  color: 'blue' | 'teal' | 'green' | 'amber' | 'purple' | 'red';
}

export interface EarningsPeriod {
  month: string;
  gross: number;
  commission: number;
  net: number;
  orders: number;
}
