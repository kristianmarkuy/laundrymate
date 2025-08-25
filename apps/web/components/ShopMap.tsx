"use client";

import { MapContainer, TileLayer, Marker, useMapEvents, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";

const customIcon = L.icon({
  iconUrl: "/images/map-pin.png",   // your uploaded image
  iconSize: [42, 42],
  iconAnchor: [21, 42],
  popupAnchor: [0, -32],
});

type Shop = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
};

export default function ShopMap({
  position,
  setPosition,
  editable,
  shops,
}: {
  position: [number, number] | null;
  setPosition: (pos: [number, number]) => void;
  editable: boolean;
  shops: Shop[]; // all shops to display
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function LocationPicker() {
    useMapEvents({
      click(e) {
        if (editable) {
          setPosition([e.latlng.lat, e.latlng.lng]);
        }
      },
    });
    return position ? <Marker position={position} icon={customIcon} /> : null;
  }

  if (!mounted) return null;

  return (
    <MapContainer
      center={position ?? [12.0685024, 124.5908124]}
      zoom={13}
      className="w-full h-full"
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* Show all shops */}
      {shops.map((shop) => (
        <Marker
          key={shop.id}
          position={[shop.latitude, shop.longitude]}
          icon={customIcon}
        >
          <Popup>
            <div>
              <strong>{shop.name}</strong>
              <br />
              {shop.latitude.toFixed(5)}, {shop.longitude.toFixed(5)}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Editable marker (if adding/updating shop) */}
      <LocationPicker />
    </MapContainer>
  );
}
