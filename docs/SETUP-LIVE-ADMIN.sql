-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.profiles (
  id uuid NOT NULL,
  full_name text NOT NULL DEFAULT ''::text CHECK (char_length(full_name) <= 120),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 32),
  whatsapp text,
  role USER-DEFINED NOT NULL DEFAULT 'tenant'::user_role,
  account_type USER-DEFINED,
  avatar_url text,
  bio text,
  verified boolean NOT NULL DEFAULT false,
  is_banned boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  is_super_admin boolean NOT NULL DEFAULT false,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.listings (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  landlord_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(title) >= 4 AND char_length(title) <= 160),
  description text NOT NULL DEFAULT ''::text CHECK (char_length(description) <= 8000),
  property_type text NOT NULL DEFAULT 'House'::text,
  city text NOT NULL DEFAULT 'Harare'::text,
  suburb text NOT NULL,
  address_line text,
  rent_usd numeric NOT NULL CHECK (rent_usd >= 0::numeric),
  deposit_usd numeric NOT NULL DEFAULT 0 CHECK (deposit_usd >= 0::numeric),
  bedrooms smallint NOT NULL DEFAULT 1 CHECK (bedrooms >= 0 AND bedrooms <= 30),
  bathrooms smallint NOT NULL DEFAULT 1 CHECK (bathrooms >= 0 AND bathrooms <= 30),
  furnished boolean NOT NULL DEFAULT false,
  available_from date,
  water_source text,
  water_reliability text,
  electricity text,
  security ARRAY NOT NULL DEFAULT '{}'::text[],
  amenities ARRAY NOT NULL DEFAULT '{}'::text[],
  house_rules text,
  lat double precision,
  lng double precision,
  map_lat double precision,
  map_lng double precision,
  status USER-DEFINED NOT NULL DEFAULT 'draft'::listing_status,
  verified boolean NOT NULL DEFAULT false,
  featured boolean NOT NULL DEFAULT false,
  views integer NOT NULL DEFAULT 0,
  last_renewed_at timestamp with time zone NOT NULL DEFAULT now(),
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + '30 days'::interval),
  rejection_reason text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT listings_pkey PRIMARY KEY (id),
  CONSTRAINT listings_landlord_id_fkey FOREIGN KEY (landlord_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.listing_photos (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL,
  storage_path text,
  url text,
  alt text,
  sort_order smallint NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT listing_photos_pkey PRIMARY KEY (id),
  CONSTRAINT listing_photos_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id)
);
CREATE TABLE public.conversations (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL,
  tenant_id uuid NOT NULL,
  landlord_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  last_message_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT conversations_pkey PRIMARY KEY (id),
  CONSTRAINT conversations_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id),
  CONSTRAINT conversations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.profiles(id),
  CONSTRAINT conversations_landlord_id_fkey FOREIGN KEY (landlord_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.messages (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL,
  sender_id uuid NOT NULL,
  body text NOT NULL CHECK (char_length(body) >= 1 AND char_length(body) <= 4000),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  read_at timestamp with time zone,
  CONSTRAINT messages_pkey PRIMARY KEY (id),
  CONSTRAINT messages_conversation_id_fkey FOREIGN KEY (conversation_id) REFERENCES public.conversations(id),
  CONSTRAINT messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.saved_listings (
  user_id uuid NOT NULL,
  listing_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT saved_listings_pkey PRIMARY KEY (user_id, listing_id),
  CONSTRAINT saved_listings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id),
  CONSTRAINT saved_listings_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id)
);
CREATE TABLE public.reports (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL,
  reporter_id uuid,
  reason text NOT NULL CHECK (char_length(reason) >= 3 AND char_length(reason) <= 80),
  details text CHECK (details IS NULL OR char_length(details) <= 2000),
  status USER-DEFINED NOT NULL DEFAULT 'open'::report_status,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  resolved_at timestamp with time zone,
  CONSTRAINT reports_pkey PRIMARY KEY (id),
  CONSTRAINT reports_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id),
  CONSTRAINT reports_reporter_id_fkey FOREIGN KEY (reporter_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.donations (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text,
  amount numeric CHECK (amount IS NULL OR amount > 0::numeric),
  currency text NOT NULL DEFAULT 'USD'::text,
  reference text,
  message text,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'declined'::text])),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT donations_pkey PRIMARY KEY (id)
);
CREATE TABLE public.landlord_leads (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) >= 2 AND char_length(full_name) <= 120),
  phone text NOT NULL CHECK (char_length(phone) >= 7 AND char_length(phone) <= 32),
  email text,
  suburb text,
  properties smallint CHECK (properties IS NULL OR properties >= 1 AND properties <= 500),
  message text CHECK (message IS NULL OR char_length(message) <= 1000),
  status text NOT NULL DEFAULT 'new'::text CHECK (status = ANY (ARRAY['new'::text, 'contacted'::text, 'converted'::text, 'closed'::text])),
  source text NOT NULL DEFAULT 'website'::text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT landlord_leads_pkey PRIMARY KEY (id)
);
CREATE TABLE public.agents (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  full_name text NOT NULL CHECK (char_length(full_name) >= 2 AND char_length(full_name) <= 120),
  phone text NOT NULL CHECK (char_length(phone) >= 7 AND char_length(phone) <= 32),
  whatsapp text,
  agency_name text,
  suburb text,
  landlord_name text NOT NULL CHECK (char_length(landlord_name) >= 2 AND char_length(landlord_name) <= 120),
  landlord_phone text,
  property_suburb text,
  property_address text,
  mandate_reference text,
  message text CHECK (message IS NULL OR char_length(message) <= 1000),
  verification_code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'verified'::text, 'rejected'::text])),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  reviewed_at timestamp with time zone,
  reviewed_by uuid,
  CONSTRAINT agents_pkey PRIMARY KEY (id),
  CONSTRAINT agents_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT agents_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES auth.users(id)
);
CREATE TABLE public.admin_activity (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  table_name text NOT NULL,
  record_id uuid,
  action text NOT NULL,
  summary text,
  actor_id uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT admin_activity_pkey PRIMARY KEY (id),
  CONSTRAINT admin_activity_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.user_flags (
  user_id uuid NOT NULL,
  banned boolean NOT NULL DEFAULT false,
  reason text,
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT user_flags_pkey PRIMARY KEY (user_id),
  CONSTRAINT user_flags_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id),
  CONSTRAINT user_flags_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id)
);
CREATE TABLE public.tenant_recommendations (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE,
  recommender_name text NOT NULL CHECK (char_length(recommender_name) >= 2 AND char_length(recommender_name) <= 120),
  recommender_phone text NOT NULL CHECK (char_length(recommender_phone) >= 7 AND char_length(recommender_phone) <= 32),
  recommender_email text,
  neighbourhood text NOT NULL CHECK (char_length(neighbourhood) >= 2 AND char_length(neighbourhood) <= 120),
  tenant_name text NOT NULL CHECK (char_length(tenant_name) >= 2 AND char_length(tenant_name) <= 120),
  tenant_phone text NOT NULL CHECK (char_length(tenant_phone) >= 7 AND char_length(tenant_phone) <= 32),
  tenant_email text,
  budget_usd numeric CHECK (budget_usd IS NULL OR budget_usd >= 0::numeric),
  bedrooms integer CHECK (bedrooms IS NULL OR bedrooms >= 1 AND bedrooms <= 20),
  move_in text,
  relationship text,
  reason text NOT NULL CHECK (char_length(reason) >= 10 AND char_length(reason) <= 1000),
  listing_id uuid,
  landlord_id uuid,
  landlord_name text,
  status text NOT NULL DEFAULT 'new'::text CHECK (status = ANY (ARRAY['new'::text, 'contacted'::text, 'shared'::text, 'closed'::text])),
  consent boolean NOT NULL DEFAULT false CHECK (consent),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  reviewed_at timestamp with time zone,
  CONSTRAINT tenant_recommendations_pkey PRIMARY KEY (id),
  CONSTRAINT tenant_recommendations_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id),
  CONSTRAINT tenant_recommendations_landlord_id_fkey FOREIGN KEY (landlord_id) REFERENCES public.profiles(id)
);