import { useCallback, useEffect, useState } from "react";
import {
  MapPin,
  Package,
  RefreshCw,
  Truck,
  User,
  Phone,
  Navigation,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  capturePickupLocation,
  getMyDeliveries,
  type DeliveryOrder,
} from "../services/deliveryService";

function getCurrentLocation(): Promise<{
  latitude: number;
  longitude: number;
  accuracyMeters: number;
}> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Your browser does not support GPS location."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracyMeters: position.coords.accuracy,
        });
      },
      (error) => {
        const messages: Record<number, string> = {
          1: "Location permission was denied. Please allow location access.",
          2: "Your current location is unavailable. Please try again.",
          3: "GPS request timed out. Please try again.",
        };

        reject(
          new Error(
            messages[error.code] || "Unable to retrieve GPS location."
          )
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  });
}

export default function MyDeliveries() {
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [capturingOrder, setCapturingOrder] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOrders = useCallback(async (refresh = false) => {
    try {
      setError("");

      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getMyDeliveries();
      setOrders(data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load assigned deliveries. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handlePickup = async (orderId: number) => {
    try {
      setCapturingOrder(orderId);
      setError("");
      setSuccess("");

      const location = await getCurrentLocation();

      if (location.accuracyMeters > 100) {
        throw new Error(
          `GPS accuracy is ${Math.round(
            location.accuracyMeters
          )} metres. Please move to an open area and try again.`
        );
      }

      await capturePickupLocation(orderId, location);

      setSuccess(`Pickup GPS saved for order #${orderId}.`);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to capture pickup location."
      );
    } finally {
      setCapturingOrder(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <RefreshCw className="animate-spin text-green-600" />
        <span className="ml-2 text-gray-600">Loading deliveries...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Deliveries
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage assigned orders and capture pickup GPS locations.
          </p>
        </div>

        <button
          onClick={() => void loadOrders(true)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={18} className="shrink-0" />
          {success}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center">
          <Package className="mx-auto mb-3 text-gray-400" size={40} />
          <h2 className="font-semibold text-gray-800">
            No active deliveries
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            New assigned orders will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {orders.map((order) => {
            const isOutForDelivery =
              order.status?.toUpperCase() === "OUT_FOR_DELIVERY";

            return (
              <div
                key={order.orderId}
                className="overflow-hidden rounded-xl border bg-white shadow-sm"
              >
                <div className="flex items-center justify-between border-b p-4">
                  <div>
                    <p className="text-xs text-gray-500">Order number</p>
                    <h2 className="font-bold text-gray-900">
                      {order.orderNumber || `#${order.orderId}`}
                    </h2>
                  </div>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {order.status?.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <User size={18} className="mt-1 text-gray-400" />
                    <div>
                      <p className="text-sm font-semibold">
                        {order.customerName || "Customer"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.customerEmail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone size={18} className="mt-1 text-gray-400" />
                    <p className="text-sm text-gray-700">
                      {order.customerPhone || "Phone unavailable"}
                    </p>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="mt-1 text-gray-400" />
                    <p className="text-sm text-gray-700">
                      {order.deliveryAddress || "Address unavailable"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                    <div>
                      <p className="text-xs text-gray-500">Order total</p>
                      <p className="font-bold">
                        ₹{Number(order.totalAmount || 0).toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Items</p>
                      <p className="font-semibold">
                        {order.items?.length || 0}
                      </p>
                    </div>
                  </div>

                  {isOutForDelivery && (
                    <button
                      onClick={() => void handlePickup(order.orderId)}
                      disabled={capturingOrder === order.orderId}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {capturingOrder === order.orderId ? (
                        <RefreshCw size={17} className="animate-spin" />
                      ) : (
                        <Navigation size={17} />
                      )}

                      {capturingOrder === order.orderId
                        ? "Capturing GPS..."
                        : "Capture Pickup GPS"}
                    </button>
                  )}

                  {!isOutForDelivery && (
                    <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                      <Truck size={17} />
                      Waiting for order to be marked out for delivery.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}