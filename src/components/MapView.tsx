import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { money } from '../lib/format'

export interface MapListing {
  id: string
  title: string
  rent_usd: number
  suburb?: string
  map_lat: number | null
  map_lng: number | null
}

function priceIcon(label: string) {
  const element = document.createElement('div')
  element.className = 'rm-map-pin'
  element.textContent = label
  return L.divIcon({
    html: element,
    className: 'rm-map-pin-wrap',
    iconSize: [72, 30],
    iconAnchor: [36, 30],
    popupAnchor: [0, -28]
  })
}

const TILES = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

export function MapView({
  listings,
  center = [-17.8252, 31.0335],
  zoom = 11,
  height = 420,
  className
}: {
  listings: MapListing[]
  center?: [number, number]
  zoom?: number
  height?: number | string
  className?: string
}) {
  const container = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!container.current) return
    const map = L.map(container.current, { scrollWheelZoom: false })
    map.setView(center, zoom)
    L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
    }
    // The map is created once; markers are handled by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const layer = L.layerGroup().addTo(map)
    const points: [number, number][] = []

    for (const listing of listings) {
      if (listing.map_lat == null || listing.map_lng == null) continue
      const marker = L.marker([listing.map_lat, listing.map_lng], {
        icon: priceIcon(money(listing.rent_usd))
      }).addTo(layer)

      const wrap = document.createElement('div')
      wrap.className = 'min-w-[170px]'
      const link = document.createElement('a')
      link.href = `#/listing/${listing.id}`
      link.textContent = listing.title
      link.className = 'font-bold text-green-900 underline'
      const meta = document.createElement('div')
      meta.className = 'mt-1 text-xs text-muted'
      meta.textContent = `${money(listing.rent_usd)}/month${listing.suburb ? ` · ${listing.suburb}` : ''}`
      wrap.append(link, meta)
      marker.bindPopup(wrap)
      points.push([listing.map_lat, listing.map_lng])
    }

    if (points.length === 1) map.setView(points[0], 14)
    else if (points.length > 1) map.fitBounds(L.latLngBounds(points).pad(0.2), { maxZoom: 14 })

    return () => {
      layer.remove()
    }
  }, [listings])

  return (
    <div
      ref={container}
      className={className}
      style={{ height, width: '100%', borderRadius: '1.25rem', zIndex: 0 }}
      aria-label="Map of listings"
    />
  )
}
