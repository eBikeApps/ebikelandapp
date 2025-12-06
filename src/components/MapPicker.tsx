// src/components/MapPicker.tsx
'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { MapPin } from 'lucide-react'

const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false })

interface MapPickerProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void
  initialPosition?: [number, number]
  showControls?: boolean
}

export default function MapPicker({ onLocationSelect, initialPosition, showControls = true }: MapPickerProps) {
  const [position, setPosition] = useState<[number, number]>(initialPosition || [32.0853, 34.7818])
  const [address, setAddress] = useState('')
  const [mapReady, setMapReady] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    setMapReady(true)

    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(link)

    import('leaflet').then(L => {
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })
    })
  }, [])

  const searchAddress = async () => {
    if (!address.trim()) return
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address + ', ישראל')}&limit=1`)
      .then(res => res.json())
      .then(data => {
        if (data[0]) {
          const { lat, lon } = data[0]
          const newPos: [number, number] = [parseFloat(lat), parseFloat(lon)]
          setPosition(newPos)
          onLocationSelect(parseFloat(lat), parseFloat(lon), address)
        }
      })
  }

  const handleMapClick = (e: any) => {
    const { lat, lng } = e.latlng
    setPosition([lat, lng])
    onLocationSelect(lat, lng, 'מיקום שנבחר במפה')
  }

  if (!mapReady) return <div className="h-96 bg-gray-900 rounded-xl flex items-center justify-center text-gray-500">טוען מפה...</div>

  return (
    <div className="space-y-4">
      {showControls && (
        <div className="relative">
          <Input
            placeholder="חפש כתובת (דיזנגוף 100 תל אביב)"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchAddress()}
            className="pr-12 bg-gray-900 border-gray-700 text-white"
          />
          <Button
            onClick={searchAddress}
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-emerald-500 hover:bg-emerald-600"
          >
            <MapPin className="w-5 h-5" />
          </Button>
        </div>
      )}

      <div className="h-96 rounded-xl overflow-hidden border-4 border-gray-800">
        <MapContainer center={position} zoom={17} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={position}>
            <Popup>התקלה כאן</Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  )
}