import { useEffect, useRef } from 'react'
import L from 'leaflet'

const TILES = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

function pinIcon() {
  const element = document.createElement('div')
  element.className = 'rm-picker-pin'
  return L.divIcon({
    html: element,
    className: 'rm-picker-pin-wrap',
    iconSize: [26, 26],
    iconAnchor: [13, 13]
  })
}

export function MapPicker({
  lat,
  lng,
  onChange,
  height = 280
}: {
  lat: number
  lng: number
  onChange: (lat: number, lng: number) => void
  height?: number
}) {
  const container = useRef<HTMLDivElement | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useEffect(() => {
    if (!container.current) return
    const map = L.map(container.current, { scrollWheelZoom: false }).setView([lat, lng], 14)
    L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(map)

    const marker = L.marker([lat, lng], { icon: pinIcon(), draggable: true }).addTo(map)
    markerRef.current = marker

    marker.on('dragend', () => {
      const position = marker.getLatLng()
      onChangeRef.current(position.lat, position.lng)
    })

    map.on('click', (event: L.LeafletMouseEvent) => {
      marker.setLatLng(event.latlng)
      onChangeRef.current(event.latlng.lat, event.latlng.lng)
    })

    return () => {
      map.remove()
      markerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const marker = markerRef.current
    if (marker) marker.setLatLng([lat, lng])
  }, [lat, lng])

  return (
    <div
      ref={container}
      style={{ height, width: '100%', borderRadius: '1rem', zIndex: 0 }}
      aria-label="Drag the pin to the approximate location of the home"
    />
  )
}
