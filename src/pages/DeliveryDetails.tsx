import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DeliveryMap from "../components/common/DeliveryMap";

import {
  ArrowLeft,
  MapPin,
  Navigation,
  Package,
  Phone,
  User,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Truck,
  LocateFixed,
  Route,
} from "lucide-react";
import { AxiosError } from "axios";

import {
  getDeliveryDetails,
  getDeliveryLocation,
  capturePickupLocation,
  completeDelivery,
  type DeliveryOrder,
  type DeliveryLocation,
} from "../services/deliveryService";

interface GpsCoordinates {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
}

function getCurrentLocation(): Promise<GpsCoordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(
        new Error("Your browser does not support GPS location.")
      );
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
            messages[error.code] ||
              "Unable to retrieve your GPS location."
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

function getErrorMessage(error: unknown): string {
  const axiosError = error as AxiosError<{ message?: string }>;

  return (
    axiosError.response?.data?.message ||
    (error instanceof Error
      ? error.message
      : "Something went wrong. Please try again.")
  );
}

function formatDate(value?: string | null) {
  if (!value) return "Not recorded";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatStatus(status: string) {
  return (status || "UNKNOWN")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function DeliveryDetails() {
  const { orderId } = useParams<{ orderId: string }>();

  const numericOrderId = Number(orderId);

  const [order, setOrder] = useState<DeliveryOrder | null>(null);
  const [location, setLocation] = useState<DeliveryLocation | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [processing, setProcessing] = useState<
    "pickup" | "delivery" | null
  >(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const pickupSaved = Boolean(
    location?.pickupRecordedAt &&
      location?.pickupLatitude != null &&
      location?.pickupLongitude != null
  );

  const deliveryCompleted =
    order?.status?.toUpperCase() === "DELIVERED";

  const loadDetails = useCallback(
    async (refresh = false) => {
      if (!Number.isInteger(numericOrderId) || numericOrderId <= 0) {
        setError("Invalid order ID.");
        setLoading(false);
        return;
      }

      try {
        setError("");

        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const orderData = await getDeliveryDetails(numericOrderId);
        setOrder(orderData);

        try {
          const locationData = await getDeliveryLocation(numericOrderId);
          setLocation(locationData);
        } catch {
          setLocation(null);
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [numericOrderId]
  );

  useEffect(() => {
    void loadDetails();
  }, [loadDetails]);

  const handleCapturePickup = async () => {
    if (!order || processing) return;

    try {
      setProcessing("pickup");
      setError("");
      setSuccess("");

      const gps = await getCurrentLocation();

      if (gps.accuracyMeters > 100) {
        throw new Error(
          `GPS accuracy is ${Math.round(
            gps.accuracyMeters
          )} metres. Please move to an open area and try again.`
        );
      }

      await capturePickupLocation(order.orderId, gps);

      setSuccess("Pickup GPS location captured successfully.");

      await loadDetails(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessing(null);
    }
  };

  const handleCompleteDelivery = async () => {
    if (!order || processing) return;

    if (!pickupSaved) {
      setError("Please capture pickup GPS before completing delivery.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you have delivered order ${
        order.orderNumber || `#${order.orderId}`
      } to the customer?`
    );

    if (!confirmed) return;

    try {
      setProcessing("delivery");
      setError("");
      setSuccess("");

      const gps = await getCurrentLocation();

      if (gps.accuracyMeters > 100) {
        throw new Error(
          `GPS accuracy is ${Math.round(
            gps.accuracyMeters
          )} metres. Please move to an open area and try again.`
        );
      }

      const response = await completeDelivery(order.orderId, gps);

      setSuccess(
        response.distanceKm != null
          ? `Delivery completed successfully. Recorded straight-line distance: ${Number(
              response.distanceKm
            ).toFixed(2)} km.`
          : "Delivery completed successfully. Your earning has been recorded."
      );

      await loadDetails(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <RefreshCw
          size={25}
          className="animate-spin text-green-700"
        />
        <span className="ml-3 text-gray-600">
          Loading delivery details...
        </span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-5">
        <AlertCircle size={42} className="text-red-500" />

        <h2 className="mt-4 text-xl font-bold text-gray-900">
          Unable to load delivery
        </h2>

        <p className="mt-2 text-center text-sm text-gray-500">
          {error || "The requested order could not be found."}
        </p>

        <Link
          to="/deliveries"
          className="mt-5 rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900"
        >
          Back to Deliveries
        </Link>
      </div>
    );
  }

  const orderNumber = order.orderNumber || `#${order.orderId}`;

  const pickupPoint =
    location?.pickupLatitude != null &&
    location?.pickupLongitude != null
      ? {
          latitude: location.pickupLatitude,
          longitude: location.pickupLongitude,
        }
      : null;

  const deliveryPoint =
    location?.deliveryLatitude != null &&
    location?.deliveryLongitude != null
      ? {
          latitude: location.deliveryLatitude,
          longitude: location.deliveryLongitude,
        }
      : null;

  const customerDestination =
    order.deliveryLatitude != null &&
    order.deliveryLongitude != null
      ? {
          latitude: order.deliveryLatitude,
          longitude: order.deliveryLongitude,
        }
      : null;

  return (
    <main className="min-h-screen bg-[#f5f8f5]">
      {/* Header */}
      <header className="border-b bg-white px-5 py-4 shadow-sm md:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 font-bold text-green-900"
          >
            <Truck size={22} />
            DayBasket Partner
          </Link>

          <Link
            to="/deliveries"
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-green-800"
          >
            <ArrowLeft size={17} />
            Back to Deliveries
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl space-y-6 px-5 py-8">
        {/* Page Heading */}
        <div>
          <p className="text-sm font-bold tracking-wide text-green-700">
            DELIVERY MANAGEMENT
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900 md:text-3xl">
            Delivery Details
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Capture pickup and customer delivery GPS locations.
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* Order Summary */}
        <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-gray-50 px-5 py-4">
            <div>
              <p className="text-xs font-medium text-gray-500">
                ORDER NUMBER
              </p>

              <h2 className="mt-1 text-lg font-bold text-gray-900">
                {orderNumber}
              </h2>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              {formatStatus(order.status)}
            </span>
          </div>

          <div className="grid gap-6 p-5 md:grid-cols-2">
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
                <User size={18} className="text-green-700" />
                Customer Information
              </h3>

              <p className="font-semibold text-gray-900">
                {order.customerName || "Customer"}
              </p>

              <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                <Phone size={15} />
                {order.customerPhone || "Phone unavailable"}
              </p>

              <p className="mt-3 flex items-start gap-2 text-sm text-gray-600">
                <MapPin size={17} className="mt-0.5 shrink-0 text-green-700" />
                {order.deliveryAddress || "Delivery address unavailable"}
              </p>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
                <Package size={18} className="text-green-700" />
                Order Information
              </h3>

              <p className="text-sm text-gray-600">
                Total Amount:{" "}
                <span className="font-bold text-gray-900">
                  ₹{Number(order.totalAmount || 0).toFixed(2)}
                </span>
              </p>

              <p className="mt-2 text-sm text-gray-600">
                Payment Method:{" "}
                <span className="font-semibold text-gray-900">
                  {order.paymentMethod || "Unavailable"}
                </span>
              </p>

              <p className="mt-2 text-sm text-gray-600">
                Payment Status:{" "}
                <span className="font-semibold text-gray-900">
                  {order.paymentStatus || "Unavailable"}
                </span>
              </p>
            </div>
          </div>

          {/* Order Items */}
          <div className="border-t px-5 py-4">
            <h3 className="mb-3 font-bold text-gray-800">
              Order Items
            </h3>

            {order.items && order.items.length > 0 ? (
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item.itemId}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-gray-800">
                        {item.productName}
                      </p>

                      <p className="text-xs text-gray-500">
                        {item.quantity} {item.unit || "units"} × ₹
                        {Number(item.unitPrice || 0).toFixed(2)}
                      </p>
                    </div>

                    <p className="font-semibold text-gray-800">
                      ₹{Number(item.subtotal || 0).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No item details available.
              </p>
            )}
          </div>
        </section>

        {/* GPS Tracking */}
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <LocateFixed className="text-green-700" size={21} />
              GPS Location Tracking
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Capture the pickup point and customer delivery point.
            </p>
          </div>

          {/* Pickup GPS */}
          <div className="rounded-xl border border-gray-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-bold text-gray-900">
                  <Package size={18} className="text-blue-700" />
                  Pickup Location
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Record your location when collecting the order.
                </p>
              </div>

              {pickupSaved ? (
                <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                  <CheckCircle2 size={14} />
                  Saved
                </span>
              ) : (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                  Not captured
                </span>
              )}
            </div>

            {pickupSaved && location && (
              <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                <p>Latitude: {location.pickupLatitude}</p>
                <p>Longitude: {location.pickupLongitude}</p>

                <p className="mt-1 text-xs text-gray-500">
                  Recorded: {formatDate(location.pickupRecordedAt)}
                </p>

                <p className="text-xs text-gray-500">
                  Accuracy: {location.pickupAccuracyMeters} metres
                </p>
              </div>
            )}

            {!pickupSaved &&
              order.status?.toUpperCase() === "OUT_FOR_DELIVERY" && (
                <button
                  onClick={() => void handleCapturePickup()}
                  disabled={processing !== null}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {processing === "pickup" ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <Navigation size={17} />
                  )}

                  {processing === "pickup"
                    ? "Capturing Pickup GPS..."
                    : "Capture Pickup GPS"}
                </button>
              )}

            {!pickupSaved &&
              order.status?.toUpperCase() !== "OUT_FOR_DELIVERY" && (
                <p className="mt-4 text-sm text-amber-700">
                  The administrator must dispatch the order before pickup GPS can be captured.
                </p>
              )}
          </div>

          {/* Delivery GPS */}
          <div className="mt-4 rounded-xl border border-gray-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-bold text-gray-900">
                  <MapPin size={18} className="text-green-700" />
                  Customer Delivery Location
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Capture GPS after reaching the customer.
                </p>
              </div>

              {deliveryCompleted ? (
                <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                  <CheckCircle2 size={14} />
                  Completed
                </span>
              ) : (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                  Awaiting delivery
                </span>
              )}
            </div>

            {deliveryCompleted && location?.deliveryLatitude != null && (
              <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                <p>Latitude: {location.deliveryLatitude}</p>
                <p>Longitude: {location.deliveryLongitude}</p>

                <p className="mt-1 text-xs text-gray-500">
                  Recorded: {formatDate(location.deliveryRecordedAt)}
                </p>

                <p className="text-xs text-gray-500">
                  Accuracy: {location.deliveryAccuracyMeters} metres
                </p>
              </div>
            )}

            {!deliveryCompleted && (
              <button
                onClick={() => void handleCompleteDelivery()}
                disabled={
                  processing !== null ||
                  !pickupSaved ||
                  order.status?.toUpperCase() !== "OUT_FOR_DELIVERY"
                }
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-green-800 px-4 py-3 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processing === "delivery" ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={17} />
                )}

                {processing === "delivery"
                  ? "Capturing GPS and completing..."
                  : "Capture Delivery GPS & Complete"}
              </button>
            )}

            {!pickupSaved && !deliveryCompleted && (
              <p className="mt-2 text-xs text-amber-700">
                Capture pickup GPS first to enable delivery completion.
              </p>
            )}
          </div>

          {/* Interactive OpenStreetMap */}
          <div className="mt-5">
            <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-900">
              <MapPin size={19} className="text-green-700" />
              Pickup, Customer Destination and Delivery Map
            </h3>

            <DeliveryMap
              pickup={pickupPoint}
              delivery={deliveryPoint}
              customerDestination={customerDestination}
            />

            {!customerDestination && (
              <p className="mt-2 text-sm text-amber-700">
                Customer GPS destination is unavailable for this order.
                Please refer to the delivery address above.
              </p>
            )}
          </div>


        {/* Refresh */}
        <div className="flex justify-end">
          <button
            onClick={() => void loadDetails(true)}
            disabled={refreshing || processing !== null}
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Details
          </button>
        </div>


          {/* Distance */}
          {location?.distanceKm != null && (
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-green-50 p-4">
              <Route size={23} className="text-green-700" />

              <div>
                <p className="text-xs font-medium text-green-700">
                  Calculated straight-line distance
                </p>

                <p className="text-xl font-bold text-green-900">
                  {Number(location.distanceKm).toFixed(2)} km
                </p>
              </div>
            </div>
          )}

          <p className="mt-4 text-xs text-gray-500">
            GPS capture requires browser location permission. Distance is
            calculated using the Haversine formula (straight-line distance),
            not actual road distance.
          </p>

          <Link
            to="/dashboard"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900"
          >
            Back to Dashboard
          </Link>
        </section>
      </section>
    </main>
  );
}