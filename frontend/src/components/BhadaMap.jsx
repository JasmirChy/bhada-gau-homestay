import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function BhadaMap({ lat = 28.70451, lng = 80.73682, title = "Tharu Homestay Bhada Gau" }) {
  const mapRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;
    const map = L.map(mapRef.current, { scrollWheelZoom: false }).setView([lat, lng], 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    L.circleMarker([lat, lng], { radius: 10, color: "#78350F", fillColor: "#D97706", fillOpacity: 0.9 })
      .addTo(map)
      .bindPopup(`<strong>${title}</strong><br/>Dhangadhi-16, Kailali`)
      .openPopup();

    return () => map.remove();
  }, [lat, lng, title]);

  const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;

  return (
    <div className="space-y-3">
      <div ref={mapRef} className="h-80 w-full rounded-2xl border border-amber-900/20 shadow-sm z-0" />
      <div className="flex flex-wrap gap-3">
        <a href={gmapsUrl} target="_blank" rel="noreferrer" className="rounded-xl bg-amber-800 px-4 py-2 text-sm font-medium text-amber-50">
          Navigate in Google Maps
        </a>
        <a href={osmUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-amber-900/30 px-4 py-2 text-sm font-medium text-amber-950">
          OpenStreetMap Directions
        </a>
      </div>
    </div>
  );
}
