"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";

const customIcon = L.icon({
  iconUrl: "/images/map-pin.png",   // your uploaded image
  iconSize: [42, 42],                  // width, height
  iconAnchor: [21, 42],                // point of the icon which will correspond to marker's location
  popupAnchor: [0, -32],               // position of popup relative to icon
});

export default function ShopMap({
  position,
  setPosition,
  editable,
}: {
  position: [number, number] | null;
  setPosition: (pos: [number, number]) => void;
  editable: boolean;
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
    return position ? <Marker position={position} icon={customIcon}/> : null;
  }

  if (!mounted) return null

  return (
    <MapContainer
      center={position ?? [14.5995, 120.9842]}
      zoom={16}
      className="w-full h-full"
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <LocationPicker />
    </MapContainer>
  );
}
