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
  customerDestination: MapPoint | null;
  delivery: MapPoint | null;
}

function createIcon(color: string, letter: string) {
  return L.divIcon({
    className: "delivery-map-marker",
    html: `
      <div style="
        width:34px;height:34px;border-radius:50%;
        background:${color};border:3px solid white;
        box-shadow:0 2px 8px rgba(0,0,0,.35);
        display:flex;align-items:center;justify-content:center;
        color:white;font-size:16px;font-weight:bold;
      ">${letter}</div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

const pickupIcon = createIcon("#2563eb", "P");
const customerIcon = createIcon("#d97706", "C");
const deliveryIcon = createIcon("#15803d", "D");

function MapBounds({
  pickup,
  customerDestination,
  delivery,
}: DeliveryMapProps) {
  const map = useMap();

  const pickupLat = pickup?.latitude;
  const pickupLng = pickup?.longitude;

  const customerLat = customerDestination?.latitude;
  const customerLng = customerDestination?.longitude;

  const deliveryLat = delivery?.latitude;
  const deliveryLng = delivery?.longitude;

  useEffect(() => {
    const points: [number, number][] = [];

    if (pickupLat != null && pickupLng != null) {
      points.push([pickupLat, pickupLng]);
    }

    if (customerLat != null && customerLng != null) {
      points.push([customerLat, customerLng]);
    }

    if (deliveryLat != null && deliveryLng != null) {
      points.push([deliveryLat, deliveryLng]);
    }

    if (points.length === 1) {
      map.setView(points[0], 15);
    } else if (points.length > 1) {
      const bounds: LatLngBoundsExpression = points;

      map.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 15,
      });
    }
  }, [
    map,
    pickupLat,
    pickupLng,
    customerLat,
    customerLng,
    deliveryLat,
    deliveryLng,
  ]);

  return null;
}

export default function DeliveryMap({
  pickup,
  customerDestination,
  delivery,
}: DeliveryMapProps) {
  const points = [pickup, customerDestination, delivery].filter(
    (point): point is MapPoint => point !== null
  );

  if (points.length === 0) {
    return (
      <div className="flex min-h-[250px] items-center justify-center rounded-xl border border-dashed bg-gray-50 p-6 text-center">
        <p className="text-sm text-gray-500">
          Location information will appear after GPS coordinates are available.
        </p>
      </div>
    );
  }

  const initialPoint = points[0];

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
            position={[pickup.latitude, pickup.longitude]}
            icon={pickupIcon}
          >
            <Popup>
              <strong>Partner Pickup Location</strong>
              <br />
              Latitude: {pickup.latitude}
              <br />
              Longitude: {pickup.longitude}
            </Popup>
          </Marker>
        )}

        {customerDestination && (
          <Marker
            position={[
              customerDestination.latitude,
              customerDestination.longitude,
            ]}
            icon={customerIcon}
          >
            <Popup>
              <strong>Customer Selected Destination</strong>
              <br />
              Latitude: {customerDestination.latitude}
              <br />
              Longitude: {customerDestination.longitude}
            </Popup>
          </Marker>
        )}

        {delivery && (
          <Marker
            position={[delivery.latitude, delivery.longitude]}
            icon={deliveryIcon}
          >
            <Popup>
              <strong>Partner Delivery GPS</strong>
              <br />
              Latitude: {delivery.latitude}
              <br />
              Longitude: {delivery.longitude}
            </Popup>
          </Marker>
        )}

        <MapBounds
          pickup={pickup}
          customerDestination={customerDestination}
          delivery={delivery}
        />
      </MapContainer>

      <div className="flex flex-wrap gap-4 border-t bg-white px-4 py-3 text-xs font-medium text-gray-600">
        {pickup && (
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            Partner pickup
          </span>
        )}

        {customerDestination && (
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-amber-600" />
            Customer destination
          </span>
        )}

        {delivery && (
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-green-700" />
            Actual delivery GPS
          </span>
        )}
      </div>
    </div>
  );
}