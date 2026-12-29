
import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L, { type LatLngBoundsExpression } from "leaflet";

import "leaflet/dist/leaflet.css";

interface MapPoint {
  latitude: number;
  longitude: number;
}

interface DeliveryMapProps {
  pickup: MapPoint | null;
  delivery: MapPoint | null;
}

const pickupIcon = L.divIcon({
  className: "delivery-map-marker",
  html: `
    <div style="
      width:34px;height:34px;border-radius:50%;
      background:#2563eb;border:3px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,.35);
      display:flex;align-items:center;justify-content:center;
      color:white;font-size:16px;font-weight:bold;
    ">P</div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

const deliveryIcon = L.divIcon({
  className: "delivery-map-marker",
  html: `
    <div style="
      width:34px;height:34px;border-radius:50%;
      background:#15803d;border:3px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,.35);
      display:flex;align-items:center;justify-content:center;
      color:white;font-size:16px;font-weight:bold;
    ">D</div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

function MapBounds({ pickup, delivery }: DeliveryMapProps) {
  const map = useMap();

  useEffect(() => {
    const points: [number, number][] = [];

    if (pickup) {
      points.push([pickup.latitude, pickup.longitude]);
    }

    if (delivery) {
      points.push([delivery.latitude, delivery.longitude]);
    }

    if (points.length === 1) {
      map.setView(points[0], 15);
    } else if (points.length === 2) {
      const bounds: LatLngBoundsExpression = points;

      map.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 15,
      });
    }
  }, [map, pickup, delivery]);

  return null;
}

export default function DeliveryMap({
  pickup,
  delivery,
}: DeliveryMapProps) {
  if (!pickup && !delivery) {
    return (
      <div className="flex min-h-[250px] items-center justify-center rounded-xl border border-dashed bg-gray-50 p-6 text-center">
        <p className="text-sm text-gray-500">
          GPS locations will appear here after they are captured.
        </p>
      </div>
    );
  }

  const initialPoint = pickup || delivery!;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200">
      <MapContainer
        center={[
          initialPoint.latitude,
          initialPoint.longitude,
        ]}
        zoom={15}
        scrollWheelZoom
        style={{
          height: "360px",
          width: "100%",
          zIndex: 0,
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {pickup && (
          <Marker
            position={[
              pickup.latitude,
              pickup.longitude,
            ]}
            icon={pickupIcon}
          >
            <Popup>
              <strong>Pickup Location</strong>
              <br />
              Latitude: {pickup.latitude}
              <br />
              Longitude: {pickup.longitude}
            </Popup>
          </Marker>
        )}

        {delivery && (
          <Marker
            position={[
              delivery.latitude,
              delivery.longitude,
            ]}
            icon={deliveryIcon}
          >
            <Popup>
              <strong>Customer Delivery Location</strong>
              <br />
              Latitude: {delivery.latitude}
              <br />
              Longitude: {delivery.longitude}
            </Popup>
          </Marker>
        )}

        <MapBounds pickup={pickup} delivery={delivery} />
      </MapContainer>

      <div className="flex flex-wrap gap-5 border-t bg-white px-4 py-3 text-xs font-medium text-gray-600">
        {pickup && (
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            Pickup location
          </span>
        )}

        {delivery && (
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-green-700" />
            Customer delivery location
          </span>
        )}
      </div>
    </div>
  );
}