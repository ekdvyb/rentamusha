import { publicStorageUrl, supabase } from './supabase'
import { isUuid } from './format'
import type {
  AdminActivity,
  AgentLookupResult,
  AgentRecord,
  AgentStatus,
  Conversation,
  Donation,
  LandlordLead,
  LandlordLeadStatus,
  Listing,
  ListingPhoto,
  ListingPublic,
  ListingStatus,
  Message,
  Profile,
  Report,
  ReportStatus,
  TenantRecommendation,
  TenantRecommendationStatus,
  UserFlag
} from './types'

export function photoUrl(photo: ListingPhoto | null | undefined) {
  if (!photo) return ''
  if (photo.url) return photo.url
  if (photo.storage_path) return publicStorageUrl('listing-photos', photo.storage_path)
  return ''
}

export function coverUrl(listing: Pick<ListingPublic, 'cover_url' | 'cover_path'>) {
  if (listing.cover_url) return listing.cover_url
  if (listing.cover_path) return publicStorageUrl('listing-photos', listing.cover_path)
  return ''
}

export interface ListingFilters {
  q?: string
  suburb?: string
  minRent?: number
  maxRent?: number
  bedrooms?: number
  propertyType?: string
  furnished?: boolean
  verifiedOnly?: boolean
  sort?: 'newest' | 'rent_asc' | 'rent_desc'
}

export async function fetchListings(filters: ListingFilters = {}, limit = 24, offset = 0) {
  let query = supabase.from('listings_public').select('*', { count: 'exact' })

  const q = filters.q?.trim().replace(/[%,()'"\\]/g, ' ')
  if (q) {
    query = query.or(`title.ilike.%${q}%,suburb.ilike.%${q}%,description.ilike.%${q}%`)
  }
  if (filters.suburb) query = query.ilike('suburb', filters.suburb)
  if (filters.minRent != null) query = query.gte('rent_usd', filters.minRent)
  if (filters.maxRent != null) query = query.lte('rent_usd', filters.maxRent)
  if (filters.bedrooms != null) query = query.gte('bedrooms', filters.bedrooms)
  if (filters.propertyType) query = query.eq('property_type', filters.propertyType)
  if (filters.furnished) query = query.eq('furnished', true)
  if (filters.verifiedOnly) query = query.eq('verified', true)

  if (filters.sort === 'rent_asc') query = query.order('rent_usd', { ascending: true })
  else if (filters.sort === 'rent_desc') query = query.order('rent_usd', { ascending: false })
  else query = query.order('created_at', { ascending: false })

  const { data, error, count } = await query.range(offset, offset + limit - 1)
  if (error) throw error
  return { listings: (data ?? []) as ListingPublic[], count: count ?? 0 }
}

export async function fetchFeatured(limit = 6) {
  const { data, error } = await supabase
    .from('listings_public')
    .select('*')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? []) as ListingPublic[]
}

export interface ListingDetailResult {
  listing: Listing | ListingPublic
  photos: ListingPhoto[]
  landlord: Profile | null
  privateView: boolean
}

export async function fetchListingDetail(
  id: string,
  authenticated: boolean
): Promise<ListingDetailResult | null> {
  // A malformed id should look like a missing listing, not a database error.
  if (!isUuid(id)) return null

  if (authenticated) {
    const { data, error } = await supabase.from('listings').select('*').eq('id', id).maybeSingle()
    if (error) throw error
    if (data) {
      const [photosResult, landlordResult] = await Promise.all([
        supabase.from('listing_photos').select('*').eq('listing_id', id).order('sort_order'),
        supabase.from('profiles').select('*').eq('id', data.landlord_id).maybeSingle()
      ])
      return {
        listing: data as Listing,
        photos: (photosResult.data ?? []) as ListingPhoto[],
        landlord: (landlordResult.data ?? null) as Profile | null,
        privateView: true
      }
    }
  }

  const { data, error } = await supabase
    .from('listings_public')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null

  const { data: photos } = await supabase
    .from('listing_photos')
    .select('*')
    .eq('listing_id', id)
    .order('sort_order')

  return {
    listing: data as ListingPublic,
    photos: (photos ?? []) as ListingPhoto[],
    landlord: null,
    privateView: false
  }
}

export async function recordListingView(id: string) {
  if (!isUuid(id)) return
  await supabase.rpc('increment_listing_views', { p_listing_id: id })
}

export async function fetchSavedIds(userId: string) {
  const { data, error } = await supabase
    .from('saved_listings')
    .select('listing_id')
    .eq('user_id', userId)
  if (error) throw error
  return (data ?? []).map((row) => row.listing_id as string)
}

export async function fetchSavedListings(userId: string) {
  const ids = await fetchSavedIds(userId)
  if (!ids.length) return []
  const { data, error } = await supabase.from('listings_public').select('*').in('id', ids)
  if (error) throw error
  const byId = new Map(((data ?? []) as ListingPublic[]).map((listing) => [listing.id, listing]))
  return ids.map((id) => byId.get(id)).filter((listing): listing is ListingPublic => Boolean(listing))
}

export async function saveListing(userId: string, listingId: string) {
  const { error } = await supabase
    .from('saved_listings')
    .insert({ user_id: userId, listing_id: listingId })
  if (error && error.code !== '23505') throw error
}

export async function unsaveListing(userId: string, listingId: string) {
  const { error } = await supabase
    .from('saved_listings')
    .delete()
    .eq('user_id', userId)
    .eq('listing_id', listingId)
  if (error) throw error
}

export async function startConversation(listingId: string) {
  const { data, error } = await supabase.rpc('start_conversation', { p_listing_id: listingId })
  if (error) throw error
  return data as string
}

const PROFILE_PREVIEW_FIELDS = 'id, full_name, avatar_url, verified, account_type'
const LISTING_PREVIEW_FIELDS =
  'id, title, suburb, rent_usd, listing_photos(storage_path, url, sort_order)'

export async function fetchConversations(userId: string) {
  const { data, error } = await supabase
    .from('conversations')
    .select(
      `*,
      listing:listings(${LISTING_PREVIEW_FIELDS}),
      tenant:profiles!conversations_tenant_id_fkey(${PROFILE_PREVIEW_FIELDS}),
      landlord:profiles!conversations_landlord_id_fkey(${PROFILE_PREVIEW_FIELDS})`
    )
    .or(`tenant_id.eq.${userId},landlord_id.eq.${userId}`)
    .order('last_message_at', { ascending: false })
  if (error) throw error

  const rows = (data ?? []) as Conversation[]
  if (!rows.length) return { conversations: rows, unread: {} as Record<string, number> }

  const ids = rows.map((conversation) => conversation.id)
  const { data: messageRows, error: messageError } = await supabase
    .from('messages')
    .select('id, conversation_id, sender_id, body, created_at, read_at')
    .in('conversation_id', ids)
    .order('created_at', { ascending: false })
    .limit(1000)
  if (messageError) throw messageError

  const messages = (messageRows ?? []) as Message[]
  const lastMessages: Record<string, Message> = {}
  const unread: Record<string, number> = {}

  for (const message of messages) {
    if (!lastMessages[message.conversation_id]) lastMessages[message.conversation_id] = message
    if (message.sender_id !== userId && !message.read_at) {
      unread[message.conversation_id] = (unread[message.conversation_id] ?? 0) + 1
    }
  }

  const conversations = rows.map((conversation) => ({
    ...conversation,
    last_message: lastMessages[conversation.id] ?? null
  }))

  return { conversations, unread }
}

export async function fetchConversation(id: string) {
  if (!isUuid(id)) return null
  const { data, error } = await supabase
    .from('conversations')
    .select(
      `*,
      listing:listings(${LISTING_PREVIEW_FIELDS}, landlord_id),
      tenant:profiles!conversations_tenant_id_fkey(${PROFILE_PREVIEW_FIELDS}),
      landlord:profiles!conversations_landlord_id_fkey(${PROFILE_PREVIEW_FIELDS})`
    )
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data as Conversation | null
}

export async function fetchMessages(conversationId: string) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data ?? []) as Message[]
}

export async function sendMessage(conversationId: string, senderId: string, body: string) {
  const clean = body.trim()
  if (!clean) throw new Error('Write a message first.')
  if (clean.length > 4000) throw new Error('Messages must be 4,000 characters or fewer.')
  const { data, error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: senderId, body: clean })
    .select('*')
    .single()
  if (error) throw error
  return data as Message
}

export async function markConversationRead(conversationId: string) {
  await supabase.rpc('mark_conversation_read', { p_conversation_id: conversationId })
}

export async function fetchMyListings(userId: string) {
  const { data, error } = await supabase
    .from('listings')
    .select('*, listing_photos(id, storage_path, url, sort_order)')
    .eq('landlord_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as (Listing & { listing_photos: ListingPhoto[] })[]
}

export async function fetchListingForEdit(id: string) {
  if (!isUuid(id)) return null
  const { data, error } = await supabase
    .from('listings')
    .select('*, listing_photos(id, storage_path, url, sort_order)')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data as (Listing & { listing_photos: ListingPhoto[] }) | null
}

export async function createListing(payload: Record<string, unknown>) {
  const { data, error } = await supabase.from('listings').insert(payload).select('id').single()
  if (error) throw error
  return data.id as string
}

export async function updateListing(id: string, payload: Record<string, unknown>) {
  const { error } = await supabase.from('listings').update(payload).eq('id', id)
  if (error) throw error
}

export async function deleteListing(id: string) {
  const { error } = await supabase.from('listings').delete().eq('id', id)
  if (error) throw error
}

export async function insertListingPhotos(
  rows: { listing_id: string; storage_path: string; url: string; alt?: string; sort_order: number }[]
) {
  if (!rows.length) return
  const { error } = await supabase.from('listing_photos').insert(rows)
  if (error) throw error
}

export async function deleteListingPhoto(photo: ListingPhoto) {
  if (photo.storage_path) {
    await supabase.storage.from('listing-photos').remove([photo.storage_path])
  }
  const { error } = await supabase.from('listing_photos').delete().eq('id', photo.id)
  if (error) throw error
}

export async function renewListing(id: string) {
  const { error } = await supabase.rpc('renew_listing', { p_listing_id: id })
  if (error) throw error
}

export async function setListingStatus(
  id: string,
  status: ListingStatus,
  rejectionReason?: string
) {
  const { error } = await supabase
    .from('listings')
    .update({ status, rejection_reason: rejectionReason ?? null })
    .eq('id', id)
  if (error) throw error
}

export async function fetchProfile(id: string) {
  if (!isUuid(id)) return null
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as Profile | null
}

export async function updateProfile(id: string, patch: Record<string, unknown>) {
  const { error } = await supabase.from('profiles').update(patch).eq('id', id)
  if (error) throw error
}

export async function submitReport(input: {
  listing_id: string
  reporter_id: string
  reason: string
  details: string
}) {
  const { error } = await supabase.from('reports').insert(input)
  if (error) throw error
}

export async function submitDonation(input: {
  name: string
  amount: number | null
  reference: string
  message: string
}) {
  const { error } = await supabase.from('donations').insert({
    name: input.name || null,
    amount: input.amount,
    reference: input.reference || null,
    message: input.message || null,
    currency: 'USD',
    status: 'pending'
  })
  if (error) throw error
}

export async function fetchStats() {
  const [homes, landlords] = await Promise.all([
    supabase.from('listings_public').select('id', { count: 'exact', head: true }),
    supabase.from('profiles_public').select('id', { count: 'exact', head: true }).eq('role', 'landlord')
  ])
  return { homes: homes.count ?? 0, landlords: landlords.count ?? 0 }
}

export async function submitLandlordLead(input: {
  fullName: string
  phone: string
  email?: string
  suburb?: string
  properties?: number | null
  message?: string
  source?: 'website' | 'sell-your-home'
}) {
  const { error } = await supabase.rpc('request_landlord_callback', {
    p_full_name: input.fullName,
    p_phone: input.phone,
    p_email: input.email || null,
    p_suburb: input.suburb || null,
    p_properties: input.properties ?? null,
    p_message: input.message || null,
    p_source: input.source || 'website'
  })
  if (error) throw error
}

export async function deleteMyAccount() {
  const { error } = await supabase.rpc('delete_my_account')
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Agent registry
// ---------------------------------------------------------------------------
export interface AgentRegistrationInput {
  fullName: string
  phone: string
  whatsapp?: string
  agencyName?: string
  suburb?: string
  landlordName: string
  landlordPhone?: string
  propertySuburb?: string
  propertyAddress?: string
  mandateReference?: string
  message?: string
}

export async function registerAgent(input: AgentRegistrationInput) {
  const { data, error } = await supabase.rpc('register_agent', {
    p_full_name: input.fullName.trim(),
    p_phone: input.phone.trim(),
    p_whatsapp: input.whatsapp?.trim() || null,
    p_agency_name: input.agencyName?.trim() || null,
    p_suburb: input.suburb?.trim() || null,
    p_landlord_name: input.landlordName.trim(),
    p_landlord_phone: input.landlordPhone?.trim() || null,
    p_property_suburb: input.propertySuburb?.trim() || null,
    p_property_address: input.propertyAddress?.trim() || null,
    p_mandate_reference: input.mandateReference?.trim() || null,
    p_message: input.message?.trim() || null
  })
  if (error) throw error
  return data as string
}

export async function lookupAgent(identifier: string) {
  const { data, error } = await supabase.rpc('lookup_agent', {
    p_identifier: identifier.trim()
  })
  if (error) throw error
  return (data ?? []) as AgentLookupResult[]
}

export async function fetchAgents() {
  const { data, error } = await supabase
    .from('agents')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return (data ?? []) as AgentRecord[]
}

export async function setAgentStatus(id: string, status: AgentStatus) {
  const { error } = await supabase
    .from('agents')
    .update({ status, reviewed_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------
export async function fetchAdminListings() {
  const { data, error } = await supabase
    .from('listings')
    .select('*, landlord:profiles!listings_landlord_id_fkey(full_name, phone, verified, account_type)')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return data ?? []
}

export async function fetchAdminLandlords() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .in('role', ['landlord', 'admin'])
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Profile[]
}

export async function setLandlordVerified(id: string, verified: boolean) {
  const { error } = await supabase.from('profiles').update({ verified }).eq('id', id)
  if (error) throw error
}

export async function fetchReports() {
  const { data, error } = await supabase
    .from('reports')
    .select('*, listings(title)')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return (data ?? []) as Report[]
}

export async function setReportStatus(id: string, status: ReportStatus) {
  const { error } = await supabase
    .from('reports')
    .update({ status, resolved_at: status === 'open' ? null : new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function fetchDonations() {
  const { data, error } = await supabase
    .from('donations')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return (data ?? []) as Donation[]
}

export async function setDonationStatus(id: string, status: 'pending' | 'confirmed' | 'declined') {
  const { error } = await supabase.from('donations').update({ status }).eq('id', id)
  if (error) throw error
}

export async function fetchAdminCounts() {
  const [pending, openReports, landlords, newLeads, pendingAgents, newRecommendations] =
    await Promise.all([
      supabase.from('listings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'open'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'landlord'),
      supabase.from('landlord_leads').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      supabase.from('agents').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase
        .from('tenant_recommendations')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'new')
    ])
  return {
    pending: pending.count ?? 0,
    openReports: openReports.count ?? 0,
    landlords: landlords.count ?? 0,
    newLeads: newLeads.count ?? 0,
    pendingAgents: pendingAgents.count ?? 0,
    newRecommendations: newRecommendations.count ?? 0
  }
}

export async function fetchLandlordLeads() {
  const { data, error } = await supabase
    .from('landlord_leads')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return (data ?? []) as LandlordLead[]
}

export async function setLandlordLeadStatus(id: string, status: LandlordLeadStatus) {
  const { error } = await supabase.from('landlord_leads').update({ status }).eq('id', id)
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Neighbour tenant recommendations
// ---------------------------------------------------------------------------
export interface TenantRecommendationInput {
  recommenderName: string
  recommenderPhone: string
  recommenderEmail?: string
  neighbourhood: string
  tenantName: string
  tenantPhone: string
  tenantEmail?: string
  budgetUsd?: number | null
  bedrooms?: number | null
  moveIn?: string
  relationship?: string
  reason: string
  listingId?: string | null
  landlordName?: string
  consent: boolean
}

export async function submitTenantRecommendation(input: TenantRecommendationInput) {
  const { data, error } = await supabase.rpc('recommend_tenant', {
    p_recommender_name: input.recommenderName.trim(),
    p_recommender_phone: input.recommenderPhone.trim(),
    p_reason: input.reason.trim(),
    p_tenant_name: input.tenantName.trim(),
    p_tenant_phone: input.tenantPhone.trim(),
    p_recommender_email: input.recommenderEmail?.trim() || null,
    p_neighbourhood: input.neighbourhood.trim(),
    p_tenant_email: input.tenantEmail?.trim() || null,
    p_budget_usd: input.budgetUsd ?? null,
    p_bedrooms: input.bedrooms ?? null,
    p_move_in: input.moveIn?.trim() || null,
    p_relationship: input.relationship?.trim() || null,
    p_listing_id: input.listingId || null,
    p_landlord_name: input.landlordName?.trim() || null,
    p_consent: input.consent
  })
  if (error) throw error
  return data as string
}

export async function fetchTenantRecommendations() {
  const { data, error } = await supabase
    .from('tenant_recommendations')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return (data ?? []) as TenantRecommendation[]
}

export async function fetchLandlordRecommendations() {
  const { data, error } = await supabase
    .from('tenant_recommendations')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return (data ?? []) as TenantRecommendation[]
}

export async function setTenantRecommendationStatus(
  id: string,
  status: TenantRecommendationStatus
) {
  const { error } = await supabase
    .from('tenant_recommendations')
    .update({ status, reviewed_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function fetchAdminActivity(limit = 50) {
  const { data, error } = await supabase
    .from('admin_activity')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? []) as AdminActivity[]
}

export async function fetchUserFlags() {
  const { data, error } = await supabase
    .from('user_flags')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return (data ?? []) as UserFlag[]
}

export async function setUserRole(userId: string, role: 'tenant' | 'landlord' | 'agent' | 'admin') {
  const { error } = await supabase.rpc('set_user_role', { target_user: userId, new_role: role })
  if (error) throw error
}

export async function setUserBan(userId: string, banned: boolean, reason = '') {
  const { error } = await supabase.rpc('set_user_ban', {
    target_user: userId,
    ban: banned,
    reason: reason || null
  })
  if (error) throw error
}
