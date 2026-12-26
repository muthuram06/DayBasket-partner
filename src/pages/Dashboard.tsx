import { useCallback, useEffect, useState } from "react";
import {
  Bike,
  LogOut,
  Package,
  Clock,
  CheckCircle,
  Truck,
  RefreshCw,
  MapPin,
  Phone,
  IndianRupee,
  CalendarDays,
  AlertCircle,
  LoaderCircle,
  ClipboardList,
} from "lucide-react";
import { AxiosError } from "axios";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

interface PartnerEarningsSummary {
  currentRate: number;
  totalEarned: number;
  totalPaid: number;
  pendingBalance: number;
}

interface DashboardStats {
  totalAssigned: number;
  pendingDeliveries: number;
  completedDeliveries: number;
  readyForPickup: number;
  earnings?: PartnerEarningsSummary;
  recentOrders?: PartnerOrder[];
}

interface PartnerOrderItem {
  itemId: number;
  productId: number;
  productName: string;
  productSku: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  subtotal: number;
}

interface PartnerOrder {
  orderId: number;
  orderNumber: string;
  customerId: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryAddress: string;
  orderedAt: string;
  updatedAt: string;
  items: PartnerOrderItem[];
}

const emptyStats: DashboardStats = {
  totalAssigned: 0,
  pendingDeliveries: 0,
  completedDeliveries: 0,
  readyForPickup: 0,
};

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatAmount(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

function getErrorMessage(error: unknown) {
  const axiosError = error as AxiosError<{ message?: string }>;

  return (
    axiosError.response?.data?.message ||
    axiosError.message ||
    "Something went wrong. Please try again."
  );
}

function statusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "DELIVERED":
      return "bg-green-100 text-green-800";
    case "OUT_FOR_DELIVERY":
      return "bg-blue-100 text-blue-800";
    case "PACKED":
      return "bg-orange-100 text-orange-800";
    case "CONFIRMED":
      return "bg-purple-100 text-purple-800";
    case "CANCELLED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function displayStatus(status: string) {
  return (status || "UNKNOWN")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [orders, setOrders] = useState<PartnerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingOrder, setUpdatingOrder] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [dashboardResponse, ordersResponse] = await Promise.all([
        api.get<DashboardStats>("/partner/dashboard"),
        api.get<PartnerOrder[]>("/partner/orders"),
      ]);

      setStats({
        ...emptyStats,
        ...dashboardResponse.data,
      });

      setOrders(Array.isArray(ordersResponse.data) ? ordersResponse.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleMarkDelivered = async (order: PartnerOrder) => {
    if (order.status !== "OUT_FOR_DELIVERY") return;

    const confirmed = window.confirm(
      `Confirm that order ${order.orderNumber} has been delivered?`
    );

    if (!confirmed) return;

    setUpdatingOrder(order.orderId);
    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/partner/orders/${order.orderId}/status`,
        { status: "DELIVERED" }
      );

      setSuccess(`Order ${order.orderNumber} marked as delivered.`);
      await loadDashboard(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingOrder(null);
    }
  };

  const statCards = [
    {
      label: "Total Assigned",
      value: stats.totalAssigned,
      icon: Package,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Pending Deliveries",
      value: stats.pendingDeliveries,
      icon: Clock,
      color: "bg-orange-50 text-orange-700",
    },
    {
      label: "Ready for Pickup",
      value: stats.readyForPickup,
      icon: Truck,
      color: "bg-purple-50 text-purple-700",
    },
    {
      label: "Completed Deliveries",
      value: stats.completedDeliveries,
      icon: CheckCircle,
      color: "bg-green-50 text-green-700",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f5f8f5]">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-white px-5 py-4 shadow-sm md:px-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-800 p-2.5 text-white">
            <Bike size={24} />
          </div>

          <div>
            <h1 className="font-bold text-green-900">
              DayBasket Partner
            </h1>
            <p className="text-xs text-gray-500">
              Delivery portal
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
        >
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        {/* Welcome */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold tracking-wide text-green-700">
              PARTNER DASHBOARD
            </p>

            <h2 className="mt-2 text-2xl font-bold text-gray-900 md:text-3xl">
              Welcome, {user?.fullName || "Partner"}!
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Manage your assigned orders and delivery activities.
            </p>
          </div>

          <button
            onClick={() => void loadDashboard(true)}
            disabled={refreshing || loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    {card.label}
                  </p>

                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon size={22} />
                  </div>
                </div>

                <p className="mt-5 text-3xl font-bold text-gray-900">
                  {loading ? "—" : card.value}
                </p>
              </div>
            );
          })}
        </div>

                {/* Earnings Overview */}
        <section className="mt-10">
          <div className="mb-5">
            <p className="text-sm font-bold tracking-wide text-green-700">
              FINANCIAL OVERVIEW
            </p>

            <h3 className="mt-2 text-xl font-bold text-gray-900">
              My Earnings
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Track your delivery earnings and payments received.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Earned",
                value: stats.earnings?.totalEarned ?? 0,
                description: "From completed deliveries",
                color: "bg-green-50 text-green-700",
              },
              {
                label: "Total Paid",
                value: stats.earnings?.totalPaid ?? 0,
                description: "Payments received",
                color: "bg-blue-50 text-blue-700",
              },
              {
                label: "Pending Balance",
                value: stats.earnings?.pendingBalance ?? 0,
                description: "Awaiting payment",
                color: "bg-orange-50 text-orange-700",
              },
              {
                label: "Rate Per Delivery",
                value: stats.earnings?.currentRate ?? 40,
                description: "Current earning rate",
                color: "bg-purple-50 text-purple-700",
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    {card.label}
                  </p>

                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <IndianRupee size={21} />
                  </div>
                </div>

                <p className="mt-5 text-2xl font-bold text-gray-900">
                  {loading ? "—" : formatAmount(card.value)}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Orders */}
        <div className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Assigned Orders
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Orders assigned to your delivery account.
              </p>
            </div>

            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
              {orders.length} Orders
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border bg-white py-16">
              <LoaderCircle className="animate-spin text-green-700" size={30} />
              <span className="ml-3 text-sm text-gray-500">
                Loading your deliveries...
              </span>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <ClipboardList
                size={42}
                className="mx-auto text-gray-400"
              />
              <h4 className="mt-4 font-bold text-gray-800">
                No assigned orders yet
              </h4>
              <p className="mt-2 text-sm text-gray-500">
                New orders assigned by the administrator will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5">
              {orders.map((order) => (
                <article
                  key={order.orderId}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
                >
                  {/* Order header */}
                  <div className="flex flex-col justify-between gap-3 border-b bg-gray-50/70 px-5 py-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-medium text-gray-500">
                        ORDER NUMBER
                      </p>
                      <h4 className="mt-1 font-bold text-gray-900">
                        {order.orderNumber}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(order.status)}`}
                      >
                        {displayStatus(order.status)}
                      </span>

                      <span className="text-xs text-gray-500">
                        <CalendarDays
                          size={14}
                          className="mr-1 inline"
                        />
                        {formatDate(order.orderedAt)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-2">
                    {/* Customer details */}
                    <div>
                      <h5 className="mb-3 text-sm font-bold text-gray-800">
                        Customer Details
                      </h5>

                      <p className="font-semibold text-gray-900">
                        {order.customerName}
                      </p>

                      <p className="mt-2 text-sm text-gray-500">
                        <Phone size={14} className="mr-2 inline" />
                        {order.customerPhone || "Phone unavailable"}
                      </p>

                      <p className="mt-3 flex items-start text-sm text-gray-500">
                        <MapPin
                          size={16}
                          className="mr-2 mt-0.5 shrink-0 text-green-700"
                        />
                        {order.deliveryAddress || "Address unavailable"}
                      </p>
                    </div>

                    {/* Payment */}
                    <div>
                      <h5 className="mb-3 text-sm font-bold text-gray-800">
                        Payment Details
                      </h5>

                      <p className="text-sm text-gray-600">
                        Method:{" "}
                        <span className="font-semibold text-gray-900">
                          {order.paymentMethod || "—"}
                        </span>
                      </p>

                      <p className="mt-2 text-sm text-gray-600">
                        Payment status:{" "}
                        <span className="font-semibold text-gray-900">
                          {order.paymentStatus || "—"}
                        </span>
                      </p>

                      <p className="mt-3 text-lg font-bold text-green-800">
                        <IndianRupee size={17} className="inline" />
                        {formatAmount(order.totalAmount).replace("₹", "")}
                      </p>
                    </div>
                  </div>

                  {/* Order items */}
                  <div className="border-t px-5 py-4">
                    <h5 className="mb-3 text-sm font-bold text-gray-800">
                      Order Items
                    </h5>

                    <div className="space-y-3">
                      {(order.items || []).map((item) => (
                        <div
                          key={item.itemId}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <div>
                            <p className="font-medium text-gray-800">
                              {item.productName}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.quantity} {item.unit || "units"} ×{" "}
                              {formatAmount(item.unitPrice)}
                            </p>
                          </div>

                          <p className="font-semibold text-gray-800">
                            {formatAmount(item.subtotal)}
                          </p>
                        </div>
                      ))}

                      {(!order.items || order.items.length === 0) && (
                        <p className="text-sm text-gray-500">
                          No item details available.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col justify-between gap-3 border-t bg-gray-50/70 px-5 py-4 sm:flex-row sm:items-center">
                    <p className="text-xs text-gray-500">
                      Last updated: {formatDate(order.updatedAt)}
                    </p>

                    {order.status === "OUT_FOR_DELIVERY" && (
                      <button
                        onClick={() => void handleMarkDelivered(order)}
                        disabled={updatingOrder === order.orderId}
                        className="flex items-center justify-center gap-2 rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {updatingOrder === order.orderId ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <CheckCircle size={17} />
                        )}
                        Mark as Delivered
                      </button>
                    )}

                    {order.status === "PACKED" && (
                      <p className="text-xs font-medium text-orange-700">
                        Waiting for administrator to dispatch this order.
                      </p>
                    )}

                    {order.status === "DELIVERED" && (
                      <span className="flex items-center gap-2 text-sm font-semibold text-green-700">
                        <CheckCircle size={17} />
                        Delivery Completed
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="py-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} DayBasket. Delivery Partner Portal.
        </footer>
      </section>
    </main>
  );
}