export type Role = 'tenant' | 'landlord' | 'agent' | 'admin'
export type AccountType = 'owner' | 'agent'
export type ListingStatus = 'draft' | 'pending' | 'active' | 'rented' | 'suspended' | 'rejected'
export type ReportStatus = 'open' | 'resolved' | 'dismissed'

export interface AdminActivity {
  id: string
  table_name: string
  record_id: string | null
  action: 'INSERT' | 'UPDATE' | 'DELETE'
  summary: string | null
  actor_id: string | null
  created_at: string
}

export interface UserFlag {
  user_id: string
  banned: boolean
  reason: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  full_name: string
  phone: string | null
  whatsapp: string | null
  role: Role
  account_type: AccountType | null
  avatar_url: string | null
  bio: string | null
  verified: boolean
  is_banned: boolean
  is_super_admin?: boolean
  created_at: string
  updated_at: string
}

export interface ListingPublic {
  id: string
  landlord_id: string
  title: string
  description: string
  property_type: string
  city: string
  suburb: string
  rent_usd: number
  deposit_usd: number
  bedrooms: number
  bathrooms: number
  furnished: boolean
  available_from: string | null
  water_source: string | null
  water_reliability: string | null
  electricity: string | null
  security: string[]
  amenities: string[]
  house_rules: string | null
  map_lat: number | null
  map_lng: number | null
  status: ListingStatus
  verified: boolean
  featured: boolean
  views: number
  last_renewed_at: string
  expires_at: string
  created_at: string
  updated_at: string
  landlord_name: string
  landlord_verified: boolean
  landlord_account_type: AccountType | null
  landlord_avatar: string | null
  cover_url?: string | null
  cover_path?: string | null
}

export interface Listing extends Omit<ListingPublic, 'landlord_name' | 'landlord_verified' | 'landlord_account_type' | 'landlord_avatar'> {
  address_line: string | null
  lat: number | null
  lng: number | null
  rejection_reason: string | null
}

export interface ListingPhoto {
  id: string
  listing_id: string
  storage_path: string | null
  url: string | null
  alt: string | null
  sort_order: number
  created_at?: string
}

export interface Conversation {
  id: string
  listing_id: string
  tenant_id: string
  landlord_id: string
  created_at: string
  last_message_at: string
  listing?: {
    id: string
    title: string
    suburb: string
    rent_usd?: number
    landlord_id?: string
    listing_photos?: ListingPhoto[]
  } | null
  tenant?: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'verified' | 'account_type'> | null
  landlord?: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'verified' | 'account_type'> | null
  last_message?: Message | null
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  body: string
  created_at: string
  read_at: string | null
}

export interface Report {
  id: string
  listing_id: string
  reporter_id: string | null
  reason: string
  details: string | null
  status: ReportStatus
  created_at: string
  resolved_at: string | null
  listings?: { title: string } | null
}

export interface Donation {
  id: string
  name: string | null
  amount: number | null
  currency: string
  reference: string | null
  message: string | null
  status: 'pending' | 'confirmed' | 'declined'
  created_at: string
}

export type AgentStatus = 'pending' | 'verified' | 'rejected'

export interface AgentRecord {
  id: string
  user_id: string | null
  full_name: string
  phone: string
  whatsapp: string | null
  agency_name: string | null
  suburb: string | null
  landlord_name: string
  landlord_phone: string | null
  property_suburb: string | null
  property_address: string | null
  mandate_reference: string | null
  message: string | null
  verification_code: string
  status: AgentStatus
  created_at: string
  reviewed_at: string | null
  reviewed_by: string | null
}

export interface AgentLookupResult {
  full_name: string
  agency_name: string | null
  suburb: string | null
  status: AgentStatus
  verification_code: string
  linked_landlord: string | null
  verified_at: string | null
}

export type LandlordLeadStatus = 'new' | 'contacted' | 'converted' | 'closed'

export type TenantRecommendationStatus = 'new' | 'contacted' | 'shared' | 'closed'

export interface TenantRecommendation {
  id: string
  reference_code: string
  recommender_name: string
  recommender_phone: string
  recommender_email: string | null
  neighbourhood: string
  tenant_name: string
  tenant_phone: string
  tenant_email: string | null
  budget_usd: number | null
  bedrooms: number | null
  move_in: string | null
  relationship: string | null
  reason: string
  listing_id: string | null
  landlord_id: string | null
  landlord_name: string | null
  status: TenantRecommendationStatus
  consent: boolean
  created_at: string
  reviewed_at: string | null
}

export interface LandlordLead {
  id: string
  full_name: string
  phone: string
  email: string | null
  suburb: string | null
  properties: number | null
  message: string | null
  status: LandlordLeadStatus
  source: string
  created_at: string
}
