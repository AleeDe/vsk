-- Auto-generated from src/data/mockData.ts
-- Run this in Supabase SQL editor to seed catalog data.

create table if not exists public.catalog_categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  type text not null,
  icon text,
  description text,
  attributes jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  item_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.catalog_listings (
  id text primary key,
  title text not null,
  slug text not null unique,
  type text not null,
  category_id text,
  category_name text,
  category_slug text,
  vendor_id text,
  vendor_name text,
  vendor_avatar text,
  price numeric(12,2) not null,
  original_price numeric(12,2),
  currency text not null default 'PKR',
  images text[] not null default '{}'::text[],
  description text not null,
  short_description text,
  attributes jsonb not null default '{}'::jsonb,
  rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  status text not null default 'active',
  featured boolean not null default false,
  tags text[] not null default '{}'::text[],
  availability jsonb,
  processing_days integer,
  stock integer,
  variants jsonb,
  weight numeric(10,2),
  dimensions text,
  cash_on_delivery boolean,
  location text,
  city text,
  country text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.catalog_reviews (
  id text primary key,
  listing_id text not null references public.catalog_listings(id) on delete cascade,
  user_id text not null,
  user_name text not null,
  user_avatar text,
  rating integer not null,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  helpful integer not null default 0
);

create table if not exists public.catalog_partners (
  id text primary key,
  user_id text not null,
  business_name text not null,
  description text,
  logo text,
  website text,
  phone text,
  email text,
  kyc_status text,
  categories text[] not null default '{}'::text[],
  rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  total_orders integer not null default 0,
  total_revenue numeric(14,2) not null default 0,
  active_listings integer not null default 0,
  commission_tier text,
  bank_details jsonb,
  documents jsonb,
  city text,
  created_at timestamptz not null default now()
);

create table if not exists public.catalog_orders (
  id text primary key,
  customer_id text not null,
  customer_name text not null,
  status text not null,
  payment_method text,
  payment_status text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  fees numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  currency text not null default 'PKR',
  shipping_address jsonb,
  customer_details jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.catalog_destinations (
  id text primary key,
  name text not null unique,
  image text,
  tags text[] not null default '{}'::text[],
  listings_count integer not null default 0
);

create table if not exists public.catalog_testimonials (
  id text primary key,
  name text not null,
  role text,
  avatar text,
  rating integer not null default 5,
  text text not null,
  location text
);

create table if not exists public.catalog_commission_rates (
  id text primary key,
  category_id text not null,
  category_name text not null,
  percentage numeric(5,2) not null,
  effective_date date not null
);

truncate table
  public.catalog_reviews,
  public.catalog_orders,
  public.catalog_partners,
  public.catalog_listings,
  public.catalog_categories,
  public.catalog_destinations,
  public.catalog_testimonials,
  public.catalog_commission_rates
restart identity cascade;

insert into public.catalog_categories (id, name, slug, type, icon, description, attributes, active, item_count) values ('cat_accommodation', 'Accommodation', 'accommodation', 'SERVICE', '🏨', 'Hotels, apartments, guest houses and luxury stays', '{"amenities":{"label":"Amenities","type":"select","options":["WiFi","Pool","Gym","Parking","Breakfast","Airport Transfer"]},"room_type":{"label":"Room Type","type":"select","options":["Single","Double","Suite","Deluxe","Presidential"]},"star_rating":{"label":"Star Rating","type":"number"}}'::jsonb, true, 48);
insert into public.catalog_categories (id, name, slug, type, icon, description, attributes, active, item_count) values ('cat_food', 'Food Services', 'food', 'SERVICE', '🍽️', 'Restaurants, home kitchens, catering and meal services', '{"cuisine":{"label":"Cuisine Type","type":"select","options":["Pakistani","Chinese","Italian","Continental","BBQ","Fast Food","Seafood","Indian"]},"service_mode":{"label":"Service Mode","type":"select","options":["Dine-in","Delivery","Both","Catering"]},"delivery_time":{"label":"Delivery Time","type":"text"}}'::jsonb, true, 62);
insert into public.catalog_categories (id, name, slug, type, icon, description, attributes, active, item_count) values ('cat_visa', 'Visa Services', 'visa', 'SERVICE', '🛂', 'Visa processing, consultation and appointment booking', '{"destination":{"label":"Destination Country","type":"text"},"visa_type":{"label":"Visa Type","type":"select","options":["Tourist","Business","Student","Transit","Work"]},"processing_days":{"label":"Processing Days","type":"number"}}'::jsonb, true, 24);
insert into public.catalog_categories (id, name, slug, type, icon, description, attributes, active, item_count) values ('cat_documentation', 'Documentation', 'documentation', 'SERVICE', '📋', 'Passport, attestation, translation and verification services', '{"document_type":{"label":"Document Type","type":"select","options":["Passport","CNIC","Attestation","Translation","Verification","Police Clearance"]},"urgency":{"label":"Urgency","type":"select","options":["Standard","Express","Urgent"]},"turnaround":{"label":"Turnaround","type":"text"}}'::jsonb, true, 18);
insert into public.catalog_categories (id, name, slug, type, icon, description, attributes, active, item_count) values ('cat_accessories', 'Travel Accessories', 'accessories', 'PHYSICAL_PRODUCT', '🎒', 'Bags, backpacks, luggage and travel gear', '{"brand":{"label":"Brand","type":"text"},"capacity":{"label":"Capacity (L)","type":"number"},"material":{"label":"Material","type":"text"}}'::jsonb, true, 85);
insert into public.catalog_categories (id, name, slug, type, icon, description, attributes, active, item_count) values ('cat_clothing', 'Clothing', 'clothing', 'PHYSICAL_PRODUCT', '🧥', 'Travel-ready clothing and seasonal wear', '{"size":{"label":"Size","type":"select","options":["XS","S","M","L","XL","XXL"]},"color":{"label":"Color","type":"text"},"season":{"label":"Season","type":"select","options":["Summer","Winter","All-Season"]}}'::jsonb, true, 134);
insert into public.catalog_categories (id, name, slug, type, icon, description, attributes, active, item_count) values ('cat_food_products', 'Food & Dry Fruits', 'food-items', 'PHYSICAL_PRODUCT', '🥜', 'Dry fruits, snacks and local food specialties', '{"weight":{"label":"Weight (g)","type":"number"},"organic":{"label":"Organic","type":"boolean"},"origin":{"label":"Origin","type":"text"}}'::jsonb, true, 96);
insert into public.catalog_categories (id, name, slug, type, icon, description, attributes, active, item_count) values ('cat_essentials', 'Travel Essentials', 'essentials', 'PHYSICAL_PRODUCT', '🧳', 'Travel kits, first-aid, toiletries and utilities', '{"includes":{"label":"Includes","type":"text"},"pieces":{"label":"Number of Pieces","type":"number"}}'::jsonb, true, 43);

insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_hotel_serena', 'Serena Hotel Islamabad', 'serena-hotel-islamabad', 'SERVICE', 'cat_accommodation', 'Accommodation', 'accommodation', 'vendor_1', 'Serena Hotels Group', 'https://api.dicebear.com/7.x/initials/svg?seed=Serena', 32000, 38000, 'PKR', '{"https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80","https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80","https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80"}'::text[], 'Experience unparalleled luxury at Serena Hotel Islamabad — a landmark 5-star property nestled in the heart of the capital. Featuring world-class dining, a full-service spa, and stunning views of the Margalla Hills.', 'Iconic 5-star luxury in the heart of Islamabad', '{"star_rating":5,"room_type":"Deluxe","amenities":["WiFi","Pool","Gym","Parking","Breakfast","Airport Transfer"]}'::jsonb, 4.7, 312, 'active', true, '{"5-star","luxury","business","spa"}'::text[], null, 0, null, null, null, null, null, 'F-7/2, Islamabad', 'Islamabad', 'Pakistan', '2024-01-10T09:00:00Z', '2025-12-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_hotel_pc_lahore', 'Pearl Continental Hotel Lahore', 'pearl-continental-lahore', 'SERVICE', 'cat_accommodation', 'Accommodation', 'accommodation', 'vendor_2', 'PC Hotels Pakistan', 'https://api.dicebear.com/7.x/initials/svg?seed=PC', 28000, 34000, 'PKR', '{"https://images.unsplash.com/photo-1551882547-ff40c63fe2e2?w=800&q=80","https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&q=80"}'::text[], 'The Pearl Continental Lahore stands as a beacon of luxury in the cultural capital of Pakistan. With 350+ rooms, multiple restaurants, and a rooftop pool, it offers a premier stay experience.', 'Premier 5-star hotel in cultural Lahore', '{"star_rating":5,"room_type":"Suite","amenities":["WiFi","Pool","Gym","Parking","Breakfast"]}'::jsonb, 4.5, 487, 'active', true, '{"5-star","luxury","lahore"}'::text[], null, null, null, null, null, null, null, 'Shahrah-e-Quaid-e-Azam, Lahore', 'Lahore', 'Pakistan', '2024-02-01T09:00:00Z', '2025-11-20T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_hotel_avari', 'Avari Towers Karachi', 'avari-towers-karachi', 'SERVICE', 'cat_accommodation', 'Accommodation', 'accommodation', 'vendor_3', 'Avari Hotels', null, 24000, 29000, 'PKR', '{"https://images.unsplash.com/photo-1529290130-4ca3753253ae?w=800&q=80","https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80"}'::text[], 'Avari Towers Karachi — the crown jewel of Karachi''s skyline. Situated in the business district, this 5-star tower offers breathtaking sea views and world-class amenities.', 'Iconic tower hotel with sea views in Karachi', '{"star_rating":5,"room_type":"Deluxe","amenities":["WiFi","Pool","Gym","Parking"]}'::jsonb, 4.4, 256, 'active', false, '{"5-star","sea-view","business","karachi"}'::text[], null, null, null, null, null, null, null, 'Fatima Jinnah Road, Karachi', 'Karachi', 'Pakistan', '2024-03-01T09:00:00Z', '2025-10-15T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_hotel_one_link', 'One Link Place Hotel', 'one-link-place-islamabad', 'SERVICE', 'cat_accommodation', 'Accommodation', 'accommodation', 'vendor_4', 'One Link Hospitality', null, 18500, null, 'PKR', '{"https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800&q=80"}'::text[], 'Modern 4-star hotel in Islamabad''s business center, offering contemporary rooms, meeting facilities, and exceptional service.', 'Modern 4-star in Islamabad business district', '{"star_rating":4,"room_type":"Standard","amenities":["WiFi","Gym","Parking","Breakfast"]}'::jsonb, 4.2, 143, 'active', false, '{"4-star","business","islamabad"}'::text[], null, null, null, null, null, null, null, null, 'Islamabad', 'Pakistan', '2024-04-01T09:00:00Z', '2025-09-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_hotel_skardu', 'Shangrila Resort Skardu', 'shangrila-resort-skardu', 'SERVICE', 'cat_accommodation', 'Accommodation', 'accommodation', 'vendor_5', 'Shangrila Resorts', null, 15000, 18000, 'PKR', '{"https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80"}'::text[], 'Known as "Heaven on Earth", Shangrila Resort at Upper Kachura Lake offers breathtaking mountain and lake views in the heart of Gilgit-Baltistan.', 'Heaven on Earth resort overlooking Kachura Lake', '{"star_rating":3,"room_type":"Cottage","amenities":["Lake View","Restaurant","Boating"]}'::jsonb, 4.6, 389, 'active', true, '{"resort","mountain","lakes","northern-areas"}'::text[], null, null, null, null, null, null, null, 'Upper Kachura Lake, Skardu', 'Skardu', 'Pakistan', '2024-05-01T09:00:00Z', '2025-08-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_hotel_malam_jabba', 'Malam Jabba Ski Resort', 'malam-jabba-ski-resort', 'SERVICE', 'cat_accommodation', 'Accommodation', 'accommodation', 'vendor_6', 'PTDC Resorts', null, 12000, null, 'PKR', '{"https://images.unsplash.com/photo-1551524559-8af4e6624178?w=800&q=80"}'::text[], 'Pakistan''s premier ski destination — Malam Jabba offers ski slopes, chairlift rides, and cozy mountain lodges in the heart of Swat Valley.', 'Pakistan''s premier ski destination in Swat Valley', '{"star_rating":3,"amenities":["Ski Slopes","Chairlift","Restaurant","Bonfire"]}'::jsonb, 4.3, 201, 'active', false, '{"ski","winter","adventure","swat"}'::text[], null, null, null, null, null, null, null, null, 'Swat', 'Pakistan', '2024-06-01T09:00:00Z', '2025-07-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_food_monal', 'The Monal Restaurant', 'the-monal-islamabad', 'SERVICE', 'cat_food', 'Food Services', 'food', 'vendor_7', 'Monal Group', null, 2500, null, 'PKR', '{"https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80","https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80"}'::text[], 'Perched atop the Margalla Hills, The Monal offers a breathtaking panoramic view of Islamabad paired with exquisite Pakistani and Continental cuisine.', 'Iconic hilltop restaurant with Islamabad panorama', '{"cuisine":"Pakistani","service_mode":"Dine-in","delivery_time":"N/A"}'::jsonb, 4.5, 1240, 'active', true, '{"fine-dining","view","bbq","continental"}'::text[], null, null, null, null, null, null, null, 'Margalla Hills, Islamabad', 'Islamabad', 'Pakistan', '2024-01-15T09:00:00Z', '2025-12-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_food_cooco', 'Cooco''s Den', 'coocos-den-lahore', 'SERVICE', 'cat_food', 'Food Services', 'food', 'vendor_8', 'Cooco''s Lahore', null, 3200, null, 'PKR', '{"https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80"}'::text[], 'Lahore''s most iconic rooftop restaurant inside the Walled City. With live music, traditional Pakistani cuisine, and views of Badshahi Mosque.', 'Iconic rooftop dining near Badshahi Mosque', '{"cuisine":"Pakistani","service_mode":"Dine-in","delivery_time":"N/A"}'::jsonb, 4.7, 867, 'active', true, '{"rooftop","cultural","traditional","walled-city"}'::text[], null, null, null, null, null, null, null, null, 'Lahore', 'Pakistan', '2024-02-10T09:00:00Z', '2025-11-15T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_food_kolachi', 'Kolachi Restaurant', 'kolachi-karachi', 'SERVICE', 'cat_food', 'Food Services', 'food', 'vendor_9', 'Kolachi Group', null, 2800, null, 'PKR', '{"https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80"}'::text[], 'Kolachi sits right on the Arabian Sea coast. Known for the freshest seafood, live fish tanks, and an unbeatable sunset dining experience.', 'Seaside seafood dining on the Arabian Sea', '{"cuisine":"Seafood","service_mode":"Dine-in","delivery_time":"N/A"}'::jsonb, 4.4, 932, 'active', false, '{"seafood","sea-view","fresh-fish","karachi"}'::text[], null, null, null, null, null, null, null, null, 'Karachi', 'Pakistan', '2024-03-15T09:00:00Z', '2025-10-25T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_visa_usa', 'USA B1/B2 Tourist Visa Processing', 'usa-tourist-visa', 'SERVICE', 'cat_visa', 'Visa Services', 'visa', 'vendor_10', 'Global Visa Consultants', null, 12500, null, 'PKR', '{"https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80"}'::text[], 'Complete USA B1/B2 tourist and business visa processing service. Includes document checklist, application filing, interview preparation, and appointment booking.', 'Complete USA tourist visa processing with interview prep', '{"destination":"United States","visa_type":"Tourist","processing_days":21}'::jsonb, 4.3, 189, 'active', true, '{"usa","tourist","b1","b2"}'::text[], null, 21, null, null, null, null, null, null, 'Islamabad', 'Pakistan', '2024-04-01T09:00:00Z', '2025-12-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_visa_uk', 'UK Standard Visitor Visa', 'uk-visitor-visa', 'SERVICE', 'cat_visa', 'Visa Services', 'visa', 'vendor_10', 'Global Visa Consultants', null, 8500, null, 'PKR', '{"https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80"}'::text[], 'UK Standard Visitor visa service with expert guidance, biometric appointment booking, and document review to maximize approval chances.', 'UK standard visitor visa with biometric support', '{"destination":"United Kingdom","visa_type":"Tourist","processing_days":15}'::jsonb, 4.5, 245, 'active', false, '{"uk","visitor","london"}'::text[], null, 15, null, null, null, null, null, null, 'Lahore', 'Pakistan', '2024-04-15T09:00:00Z', '2025-11-20T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_visa_schengen', 'Schengen Visa Processing (26 Countries)', 'schengen-visa', 'SERVICE', 'cat_visa', 'Visa Services', 'visa', 'vendor_11', 'EuroVisa Experts', null, 9800, 11500, 'PKR', '{"https://images.unsplash.com/photo-1499856374882-3f3a6f4b4c2e?w=800&q=80"}'::text[], 'Schengen visa processing for all 26 member countries. Covers France, Germany, Italy, Spain and more with guaranteed document checklist and VFS/TLS appointment.', 'Schengen single visa for 26 European countries', '{"destination":"Schengen Zone","visa_type":"Tourist","processing_days":18}'::jsonb, 4.4, 312, 'active', true, '{"europe","schengen","multi-country"}'::text[], null, 18, null, null, null, null, null, null, 'Islamabad', 'Pakistan', '2024-05-01T09:00:00Z', '2025-10-15T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_prod_osprey', 'Osprey Farpoint 40 Travel Backpack', 'osprey-farpoint-40', 'PHYSICAL_PRODUCT', 'cat_accessories', 'Travel Accessories', 'accessories', 'vendor_12', 'TrailBlazer Store', null, 18500, 22000, 'PKR', '{"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80","https://images.unsplash.com/photo-1622260614153-03223fb72052?w=800&q=80"}'::text[], 'The Osprey Farpoint 40 is the ultimate travel backpack. With a lockable main compartment, padded laptop sleeve, and comfortable harness system, it''s approved as carry-on luggage on most airlines.', 'Award-winning 40L travel backpack, airline carry-on approved', '{"brand":"Osprey","capacity":40,"material":"Nylon 200D"}'::jsonb, 4.8, 524, 'active', true, '{"backpack","travel","carry-on","osprey"}'::text[], null, null, 23, '[{"id":"v1","name":"Color","options":[{"id":"o1","value":"Tunnel Vision Grey","stock":10},{"id":"o2","value":"Night Navy","stock":8,"priceAdjustment":0},{"id":"o3","value":"Jasper Red","stock":5}]},{"id":"v2","name":"Size","options":[{"id":"o4","value":"S/M","stock":15},{"id":"o5","value":"M/L","stock":8}]}]'::jsonb, 1.4, '53 x 36 x 23 cm', true, null, null, null, '2024-06-01T09:00:00Z', '2025-12-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_prod_jacket', 'North Face ThermoBall Eco Jacket', 'north-face-thermoball-jacket', 'PHYSICAL_PRODUCT', 'cat_clothing', 'Clothing', 'clothing', 'vendor_12', 'TrailBlazer Store', null, 14500, 18000, 'PKR', '{"https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80"}'::text[], 'The North Face ThermoBall Eco Jacket — lightweight, packable, and incredibly warm. Perfect for northern Pakistan trips to Hunza, Gilgit, and the Karakoram. Made with recycled materials.', 'Lightweight packable jacket for northern travel', '{"brand":"The North Face","season":"Winter"}'::jsonb, 4.6, 287, 'active', true, '{"jacket","winter","north-face","northern-areas"}'::text[], null, null, 45, '[{"id":"v3","name":"Size","options":[{"id":"o6","value":"S","stock":8},{"id":"o7","value":"M","stock":15},{"id":"o8","value":"L","stock":14},{"id":"o9","value":"XL","stock":8}]},{"id":"v4","name":"Color","options":[{"id":"o10","value":"Summit Navy","stock":25},{"id":"o11","value":"Saffron","stock":20}]}]'::jsonb, 0.5, '40 x 30 x 10 cm (packable)', true, null, null, null, '2024-07-01T09:00:00Z', '2025-11-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_prod_dry_fruits', 'Hunza Premium Dry Fruit Gift Box', 'hunza-dry-fruit-gift-box', 'PHYSICAL_PRODUCT', 'cat_food_products', 'Food & Dry Fruits', 'food-items', 'vendor_13', 'Hunza Organic Co.', null, 3800, 4500, 'PKR', '{"https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=800&q=80"}'::text[], 'Premium assortment of Hunza Valley dry fruits: walnuts, almonds, apricots, cherries, and mulberries. Naturally sun-dried with no preservatives. Gift-boxed and vacuum-sealed for freshness.', 'Premium Hunza Valley dry fruits, naturally sun-dried, 1kg gift box', '{"weight":1000,"organic":true,"origin":"Hunza Valley, Gilgit-Baltistan"}'::jsonb, 4.9, 742, 'active', true, '{"dry-fruits","hunza","organic","gift"}'::text[], null, null, 187, '[{"id":"v5","name":"Pack Size","options":[{"id":"o12","value":"500g","stock":80,"priceAdjustment":-1800},{"id":"o13","value":"1kg","stock":80},{"id":"o14","value":"2kg","stock":27,"priceAdjustment":3800}]}]'::jsonb, 1000, null, true, null, null, null, '2024-08-01T09:00:00Z', '2025-12-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_prod_travel_kit', 'Premium Travel Toiletries Kit', 'premium-travel-kit', 'PHYSICAL_PRODUCT', 'cat_essentials', 'Travel Essentials', 'essentials', 'vendor_14', 'TravelReady PK', null, 2200, null, 'PKR', '{"https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=800&q=80"}'::text[], '18-piece premium travel kit including TSA-approved containers, shampoo, conditioner, lotion, razor, toothbrush, and a compact organizer bag. Perfect for air travel.', '18-piece TSA-approved travel toiletries kit', '{"includes":"Shampoo, Conditioner, Lotion, Razor, Toothbrush, Organizer","pieces":18}'::jsonb, 4.3, 156, 'active', false, '{"travel-kit","toiletries","tsa-approved"}'::text[], null, null, 95, null, 0.6, null, true, null, null, null, '2024-09-01T09:00:00Z', '2025-10-01T09:00:00Z');
insert into public.catalog_listings (id, title, slug, type, category_id, category_name, category_slug, vendor_id, vendor_name, vendor_avatar, price, original_price, currency, images, description, short_description, attributes, rating, review_count, status, featured, tags, availability, processing_days, stock, variants, weight, dimensions, cash_on_delivery, location, city, country, created_at, updated_at) values ('lst_prod_luggage_lock', 'TSA Combination Luggage Lock', 'tsa-luggage-lock', 'PHYSICAL_PRODUCT', 'cat_accessories', 'Travel Accessories', 'accessories', 'vendor_14', 'TravelReady PK', null, 850, 1200, 'PKR', '{"https://images.unsplash.com/photo-1546953304-5d96f43c2e94?w=800&q=80"}'::text[], 'Re-settable 3-dial combination lock approved by the Transportation Security Administration. Suitable for luggage, zippers, and backpacks.', 'TSA-approved 3-dial resettable combination lock', '{"brand":"SafeTravel","material":"Zinc Alloy"}'::jsonb, 4.2, 98, 'active', false, '{"lock","tsa","security"}'::text[], null, null, 340, '[{"id":"v6","name":"Color","options":[{"id":"o15","value":"Black","stock":120},{"id":"o16","value":"Silver","stock":120},{"id":"o17","value":"Gold","stock":100}]}]'::jsonb, 0.08, null, true, null, null, null, '2024-10-01T09:00:00Z', '2025-09-01T09:00:00Z');

insert into public.catalog_reviews (id, listing_id, user_id, user_name, user_avatar, rating, title, body, created_at, helpful) values ('rev_1', 'lst_hotel_serena', 'user_2', 'Ahmed Tariq', 'https://api.dicebear.com/7.x/avataaars/svg?seed=ahmed', 5, 'Absolutely world-class experience', 'Stayed for 3 nights and the service was impeccable. The breakfast buffet alone is worth it. The Margalla Hills view from the room was stunning.', '2025-11-01T09:00:00Z', 24);
insert into public.catalog_reviews (id, listing_id, user_id, user_name, user_avatar, rating, title, body, created_at, helpful) values ('rev_2', 'lst_hotel_serena', 'user_3', 'Sara Malik', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sara', 4, 'Great hotel, slightly overpriced', 'Beautiful property and excellent staff. The spa is phenomenal. Rooms are spacious and clean. Only gripe is the restaurant prices are quite steep.', '2025-10-15T09:00:00Z', 18);
insert into public.catalog_reviews (id, listing_id, user_id, user_name, user_avatar, rating, title, body, created_at, helpful) values ('rev_3', 'lst_prod_osprey', 'user_4', 'Usman Ghani', null, 5, 'Best travel backpack ever!', 'This bag is a travel game-changer. Used it for a 3-week Europe trip — fit everything perfectly and never checked it in. Worth every rupee.', '2025-11-20T09:00:00Z', 41);

insert into public.catalog_partners (id, user_id, business_name, description, logo, website, phone, email, kyc_status, categories, rating, review_count, total_orders, total_revenue, active_listings, commission_tier, bank_details, documents, city, created_at) values ('vendor_1', 'user_p1', 'Serena Hotels Group', 'Pakistan''s premier luxury hotel chain with properties across major cities.', 'https://api.dicebear.com/7.x/initials/svg?seed=Serena', null, '+92 51 2873700', 'reservations@serena.com.pk', 'approved', '{"cat_accommodation"}'::text[], 4.7, 312, 1847, 58200000, 6, 'premium', null, null, 'Islamabad', '2024-01-05T09:00:00Z');
insert into public.catalog_partners (id, user_id, business_name, description, logo, website, phone, email, kyc_status, categories, rating, review_count, total_orders, total_revenue, active_listings, commission_tier, bank_details, documents, city, created_at) values ('vendor_12', 'user_p12', 'TrailBlazer Store', 'Premium travel gear and outdoor equipment for the modern adventurer.', 'https://api.dicebear.com/7.x/initials/svg?seed=TrailBlazer', null, '+92 300 9874563', 'info@trailblazer.pk', 'approved', '{"cat_accessories","cat_clothing"}'::text[], 4.6, 890, 2340, 42500000, 18, 'standard', null, null, 'Lahore', '2024-03-15T09:00:00Z');
insert into public.catalog_partners (id, user_id, business_name, description, logo, website, phone, email, kyc_status, categories, rating, review_count, total_orders, total_revenue, active_listings, commission_tier, bank_details, documents, city, created_at) values ('vendor_new_1', 'user_p20', 'Northern Trails Tourism', 'Specialist tour operator for northern Pakistan adventures.', 'https://api.dicebear.com/7.x/initials/svg?seed=Northern', null, '+92 344 1234567', 'info@northerntrails.pk', 'pending', '{"cat_accommodation","cat_food"}'::text[], 0, 0, 0, 0, 0, 'standard', null, null, 'Gilgit', '2026-03-28T09:00:00Z');

insert into public.catalog_orders (id, customer_id, customer_name, status, payment_method, payment_status, items, subtotal, tax, fees, total, currency, shipping_address, customer_details, created_at, updated_at) values ('ORD-2025-001', 'user_1', 'Ayesha Khan', 'confirmed', 'stripe', 'paid', '[{"id":"oi_1","listingId":"lst_hotel_serena","type":"SERVICE","title":"Serena Hotel Islamabad — 3 Nights","image":"https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80","price":96000,"quantity":1,"vendorId":"vendor_1","vendorName":"Serena Hotels Group","categoryName":"Accommodation","status":"confirmed","commissionRate":15,"commissionAmount":14400,"vendorEarnings":81600,"serviceDetails":{"checkIn":"2026-04-10","checkOut":"2026-04-13","guests":2}},{"id":"oi_2","listingId":"lst_prod_osprey","type":"PHYSICAL_PRODUCT","title":"Osprey Farpoint 40 — Night Navy / M/L","image":"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80","price":18500,"quantity":1,"vendorId":"vendor_12","vendorName":"TrailBlazer Store","categoryName":"Travel Accessories","status":"confirmed","commissionRate":12,"commissionAmount":2220,"vendorEarnings":16280,"selectedVariants":{"Color":"Night Navy","Size":"M/L"}}]'::jsonb, 114500, 0, 0, 114500, 'PKR', '{"street":"House 12, Street 4","city":"Islamabad","state":"Federal","country":"Pakistan","postalCode":"44000"}'::jsonb, '{"name":"Ayesha Khan","email":"ayesha@example.com","phone":"+92 300 1234567"}'::jsonb, '2026-04-01T10:00:00Z', '2026-04-01T11:30:00Z');
insert into public.catalog_orders (id, customer_id, customer_name, status, payment_method, payment_status, items, subtotal, tax, fees, total, currency, shipping_address, customer_details, created_at, updated_at) values ('ORD-2025-002', 'user_1', 'Ayesha Khan', 'completed', 'jazzcash', 'paid', '[{"id":"oi_3","listingId":"lst_prod_dry_fruits","type":"PHYSICAL_PRODUCT","title":"Hunza Premium Dry Fruit Gift Box — 1kg","image":"https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=400&q=80","price":3800,"quantity":2,"vendorId":"vendor_13","vendorName":"Hunza Organic Co.","categoryName":"Food & Dry Fruits","status":"completed","commissionRate":12,"commissionAmount":912,"vendorEarnings":6688,"selectedVariants":{"Pack Size":"1kg"}}]'::jsonb, 7600, 0, 0, 7600, 'PKR', '{"street":"House 12, Street 4","city":"Islamabad","state":"Federal","country":"Pakistan","postalCode":"44000"}'::jsonb, '{"name":"Ayesha Khan","email":"ayesha@example.com","phone":"+92 300 1234567"}'::jsonb, '2026-03-20T10:00:00Z', '2026-03-25T14:00:00Z');

insert into public.catalog_destinations (id, name, image, tags, listings_count) values ('d1', 'Hunza Valley', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80', '{"Mountains","Lakes","Culture"}'::text[], 24);
insert into public.catalog_destinations (id, name, image, tags, listings_count) values ('d2', 'Lahore', 'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=600&q=80', '{"Culture","Food","Heritage"}'::text[], 38);
insert into public.catalog_destinations (id, name, image, tags, listings_count) values ('d3', 'Islamabad', 'https://images.unsplash.com/photo-1564149504298-09b29c1c3a01?w=600&q=80', '{"Capital","Parks","Business"}'::text[], 45);
insert into public.catalog_destinations (id, name, image, tags, listings_count) values ('d4', 'Skardu', 'https://images.unsplash.com/photo-1551882547-ff40c63fe2e2?w=600&q=80', '{"K2 Base","Lakes","Trekking"}'::text[], 18);
insert into public.catalog_destinations (id, name, image, tags, listings_count) values ('d5', 'Swat Valley', 'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80', '{"Scenic","Ski","River"}'::text[], 21);
insert into public.catalog_destinations (id, name, image, tags, listings_count) values ('d6', 'Karachi', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80', '{"Beach","Business","Food"}'::text[], 52);

insert into public.catalog_testimonials (id, name, role, avatar, rating, text, location) values ('t1', 'Muhammad Raza', 'Travel Blogger', 'https://api.dicebear.com/7.x/avataaars/svg?seed=raza', 5, 'VSK completely changed how I plan trips. I booked my hotel, visa service, and travel gear all in one place. The checkout experience is seamless.', 'Lahore');
insert into public.catalog_testimonials (id, name, role, avatar, rating, text, location) values ('t2', 'Fatima Zahra', 'Frequent Traveler', 'https://api.dicebear.com/7.x/avataaars/svg?seed=fatima', 5, 'I was impressed by the quality of the local vendors on VSK. Got authentic Hunza dry fruits delivered in 2 days. Will definitely order again!', 'Islamabad');
insert into public.catalog_testimonials (id, name, role, avatar, rating, text, location) values ('t3', 'Bilal Ahmed', 'Business Traveler', 'https://api.dicebear.com/7.x/avataaars/svg?seed=bilal', 4, 'The visa processing service was fantastic. Everything was handled professionally and my UK visa came through without any hassle.', 'Karachi');

insert into public.catalog_commission_rates (id, category_id, category_name, percentage, effective_date) values ('cr_1', 'cat_accommodation', 'Accommodation', 15, '2025-01-01');
insert into public.catalog_commission_rates (id, category_id, category_name, percentage, effective_date) values ('cr_2', 'cat_food', 'Food Services', 12, '2025-01-01');
insert into public.catalog_commission_rates (id, category_id, category_name, percentage, effective_date) values ('cr_3', 'cat_visa', 'Visa Services', 18, '2025-01-01');
insert into public.catalog_commission_rates (id, category_id, category_name, percentage, effective_date) values ('cr_4', 'cat_documentation', 'Documentation', 20, '2025-01-01');
insert into public.catalog_commission_rates (id, category_id, category_name, percentage, effective_date) values ('cr_5', 'cat_accessories', 'Accessories', 12, '2025-01-01');
insert into public.catalog_commission_rates (id, category_id, category_name, percentage, effective_date) values ('cr_6', 'cat_clothing', 'Clothing', 12, '2025-01-01');
insert into public.catalog_commission_rates (id, category_id, category_name, percentage, effective_date) values ('cr_7', 'cat_food_products', 'Food & Dry Fruits', 10, '2025-01-01');
insert into public.catalog_commission_rates (id, category_id, category_name, percentage, effective_date) values ('cr_8', 'cat_essentials', 'Travel Essentials', 12, '2025-01-01');
