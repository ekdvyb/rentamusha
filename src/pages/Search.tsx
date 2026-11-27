import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Map, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { fetchListings, type ListingFilters } from '../lib/api'
import { HARARE_SUBURBS, PROPERTY_TYPES } from '../lib/content'
import { safeError } from '../lib/format'
import type { ListingPublic } from '../lib/types'
import { ListingCard } from '../components/ListingCard'
import { MapView } from '../components/MapView'
import { EmptyState, Modal, PageLoader, inputClass } from '../components/ui'

function filtersFromParams(params: URLSearchParams): ListingFilters {
  const maxRent = Number(params.get('maxRent'))
  const minRent = Number(params.get('minRent'))
  const bedrooms = Number(params.get('bedrooms'))
  return {
    q: params.get('q') || undefined,
    suburb: params.get('suburb') || undefined,
    minRent: Number.isFinite(minRent) && minRent > 0 ? minRent : undefined,
    maxRent: Number.isFinite(maxRent) && maxRent > 0 ? maxRent : undefined,
    bedrooms: Number.isFinite(bedrooms) && bedrooms > 0 ? bedrooms : undefined,
    propertyType: params.get('type') || undefined,
    furnished: params.get('furnished') === '1',
    verifiedOnly: params.get('verified') === '1',
    sort: (params.get('sort') as ListingFilters['sort']) || 'newest'
  }
}

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const [qInput, setQInput] = useState(params.get('q') ?? '')
  const [listings, setListings] = useState<ListingPublic[]>([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [showMap, setShowMap] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const key = params.toString()

  useEffect(() => {
    setQInput(params.get('q') ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    fetchListings(filtersFromParams(new URLSearchParams(key)), 24, 0)
      .then((result) => {
        if (!active) return
        setListings(result.listings)
        setCount(result.count)
      })
      .catch((err) => {
        if (active) setError(safeError(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [key])

  const activeFilters = useMemo(() => {
    const ignored = new Set(['sort'])
    return [...params.keys()].filter((name) => !ignored.has(name)).length
  }, [params])

  function update(name: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  function submitSearch(event: React.FormEvent) {
    event.preventDefault()
    update('q', qInput.trim() || null)
  }

  async function loadMore() {
    setLoadingMore(true)
    try {
      const result = await fetchListings(filtersFromParams(new URLSearchParams(key)), 24, listings.length)
      setListings((current) => [...current, ...result.listings])
      setCount(result.count)
    } catch (err) {
      setError(safeError(err))
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <div className="container-x py-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">Browse homes</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-green-950">
            {params.get('suburb') ? `Homes in ${params.get('suburb')}` : 'Homes in Harare'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {loading
              ? 'Searching…'
              : count === 0 && activeFilters === 0
                ? 'No homes are listed yet. Be the first landlord to list in Harare.'
                : `${count} ${count === 1 ? 'home matches' : 'homes match'} your search`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMap((value) => !value)}
            className={showMap ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
          >
            <Map size={14} /> {showMap ? 'Hide map' : 'Show map'}
          </button>
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="btn-outline btn-sm lg:hidden"
          >
            <SlidersHorizontal size={14} /> Filters
            {activeFilters > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-green-600 px-1 text-[10px] text-white">
                {activeFilters}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <form onSubmit={submitSearch} className="relative flex-1">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600" />
          <input
            className={`${inputClass} py-3 pl-10 pr-24`}
            value={qInput}
            onChange={(event) => setQInput(event.target.value)}
            placeholder="Suburb, house or feature..."
          />
          <button type="submit" className="btn-primary btn-sm absolute right-1.5 top-1/2 -translate-y-1/2">
            Search
          </button>
        </form>
        <select
          className={`${inputClass} py-3 sm:w-48`}
          value={params.get('sort') ?? 'newest'}
          onChange={(event) => update('sort', event.target.value === 'newest' ? null : event.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="rent_asc">Rent: low to high</option>
          <option value="rent_desc">Rent: high to low</option>
        </select>
      </div>

      {showMap && (
        <div className="card mt-5 overflow-hidden p-2">
          <MapView listings={listings} height={360} />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="card sticky top-24 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-green-950">Filters</h2>
              {activeFilters > 0 && (
                <button
                  type="button"
                  onClick={() => setParams(new URLSearchParams(), { replace: true })}
                  className="text-[11px] font-bold text-green-700 hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
            <FilterFields params={params} update={update} />
          </div>
        </aside>

        <div>
          {error && (
            <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <PageLoader label="Finding homes…" />
          ) : listings.length === 0 ? (
            activeFilters === 0 ? (
              <EmptyState
                title="No homes listed yet"
                body="We are signing up Harare landlords now. If you have a house to rent, list it free and we will check it within one working day."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Link to="/list-your-property" className="btn-primary btn-sm">
                      List your property
                    </Link>
                    <Link to="/safety" className="btn-outline btn-sm">
                      Read the safety guide
                    </Link>
                  </div>
                }
              />
            ) : (
              <EmptyState
                title="No homes match those filters"
                body="Try a wider budget, a different suburb, or clear the filters to see everything."
                action={
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    onClick={() => setParams(new URLSearchParams(), { replace: true })}
                  >
                    <RotateCcw size={14} /> Clear filters
                  </button>
                }
              />
            )
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
              {listings.length < count && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => void loadMore()}
                    disabled={loadingMore}
                  >
                    {loadingMore ? 'Loading…' : `Load more homes (${count - listings.length} left)`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filter homes" size="sm">
        <FilterFields params={params} update={update} />
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            className="btn-primary flex-1"
            onClick={() => setFiltersOpen(false)}
          >
            Show {count} homes
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={() => setParams(new URLSearchParams(), { replace: true })}
          >
            <X size={15} /> Clear
          </button>
        </div>
      </Modal>
    </div>
  )
}

function FilterFields({
  params,
  update
}: {
  params: URLSearchParams
  update: (name: string, value: string | null) => void
}) {
  const currentSuburb = params.get('suburb') ?? ''
  const isListedSuburb = !currentSuburb || (HARARE_SUBURBS as readonly string[]).includes(currentSuburb)
  const [otherSuburb, setOtherSuburb] = useState(isListedSuburb ? '' : currentSuburb)

  return (
    <div className="mt-4 space-y-4">
      <label className="block">
        <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-muted">Suburb</span>
        <select
          className={inputClass}
          value={isListedSuburb ? currentSuburb : 'Other'}
          onChange={(event) => {
            if (event.target.value === 'Other') {
              update('suburb', otherSuburb || null)
            } else {
              setOtherSuburb('')
              update('suburb', event.target.value || null)
            }
          }}
        >
          <option value="">All Harare suburbs</option>
          {HARARE_SUBURBS.map((suburb) => (
            <option key={suburb} value={suburb}>
              {suburb}
            </option>
          ))}
          <option value="Other">Other location, type below</option>
        </select>
      </label>
      {!isListedSuburb && (
        <label className="block">
          <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-muted">
            Other location
          </span>
          <input
            className={inputClass}
            value={otherSuburb}
            onChange={(event) => {
              setOtherSuburb(event.target.value)
              update('suburb', event.target.value || null)
            }}
            placeholder="e.g. a suburb not on the list"
            maxLength={120}
          />
        </label>
      )}

      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-muted">Min rent</span>
          <select
            className={inputClass}
            value={params.get('minRent') ?? ''}
            onChange={(event) => update('minRent', event.target.value || null)}
          >
            <option value="">Any</option>
            <option value="300">$300</option>
            <option value="500">$500</option>
            <option value="800">$800</option>
            <option value="1200">$1,200</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-muted">Max rent</span>
          <select
            className={inputClass}
            value={params.get('maxRent') ?? ''}
            onChange={(event) => update('maxRent', event.target.value || null)}
          >
            <option value="">Any</option>
            <option value="300">$300</option>
            <option value="500">$500</option>
            <option value="800">$800</option>
            <option value="1200">$1,200</option>
            <option value="2000">$2,000</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-muted">Bedrooms</span>
        <select
          className={inputClass}
          value={params.get('bedrooms') ?? ''}
          onChange={(event) => update('bedrooms', event.target.value || null)}
        >
          <option value="">Any</option>
          <option value="1">1+</option>
          <option value="2">2+</option>
          <option value="3">3+</option>
          <option value="4">4+</option>
        </select>
      </label>

      <label className="block">
        <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-muted">Property type</span>
        <select
          className={inputClass}
          value={params.get('type') ?? ''}
          onChange={(event) => update('type', event.target.value || null)}
        >
          <option value="">Any type</option>
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>

      <div className="space-y-2 border-t border-black/5 pt-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-green-950">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-green-900/20 accent-green-600"
            checked={params.get('furnished') === '1'}
            onChange={(event) => update('furnished', event.target.checked ? '1' : null)}
          />
          Furnished only
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-green-950">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-green-900/20 accent-green-600"
            checked={params.get('verified') === '1'}
            onChange={(event) => update('verified', event.target.checked ? '1' : null)}
          />
          Verified homes only
        </label>
      </div>
    </div>
  )
}
