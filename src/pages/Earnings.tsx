import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Wallet,
  TrendingUp,
  CreditCard,
  IndianRupee,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Clock,
  History,
  ReceiptText,
  CalendarDays,
  Bike,
} from "lucide-react";
import { AxiosError } from "axios";
import api from "../services/api";

interface PartnerEarningsSummary {
  currentRate: number;
  totalEarned: number;
  totalPaid: number;
  pendingBalance: number;
}

interface EarningRecord {
  earningId: number;
  orderId: number;
  orderNumber: string;
  earningRate: number;
  earningAmount: number;
  earnedAt: string;
}

interface PaymentRecord {
  paymentId: number;
  amount: number;
  paymentMethod: string;
  referenceNumber?: string;
  notes?: string;
  paidAt: string;
}

interface EarningsResponse {
  summary: PartnerEarningsSummary;
  earningsHistory: EarningRecord[];
  paymentHistory: PaymentRecord[];
}

const emptyEarnings: EarningsResponse = {
  summary: {
    currentRate: 40,
    totalEarned: 0,
    totalPaid: 0,
    pendingBalance: 0,
  },
  earningsHistory: [],
  paymentHistory: [],
};

function formatAmount(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function displayPaymentMethod(method?: string) {
  return (method || "OTHER")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getErrorMessage(error: unknown) {
  const axiosError = error as AxiosError<{ message?: string }>;

  if (!axiosError.response) {
    return "Unable to connect to the server. Please try again.";
  }

  return (
    axiosError.response.data?.message ||
    "Unable to load your financial information."
  );
}

export default function Earnings() {
  const [data, setData] = useState<EarningsResponse>(emptyEarnings);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadEarnings = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get<EarningsResponse>(
        "/partner/earnings"
      );

      const result = response.data;

      setData({
        summary: {
          ...emptyEarnings.summary,
          ...result.summary,
        },
        earningsHistory: Array.isArray(result.earningsHistory)
          ? result.earningsHistory
          : [],
        paymentHistory: Array.isArray(result.paymentHistory)
          ? result.paymentHistory
          : [],
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadEarnings();
  }, [loadEarnings]);

  const summaryCards = [
    {
      title: "Total Earned",
      amount: data.summary.totalEarned,
      description: "Income from completed deliveries",
      icon: TrendingUp,
      color: "bg-green-50 text-green-700",
      border: "border-green-100",
    },
    {
      title: "Total Paid",
      amount: data.summary.totalPaid,
      description: "Payments recorded by admin",
      icon: CheckCircle2,
      color: "bg-blue-50 text-blue-700",
      border: "border-blue-100",
    },
    {
      title: "Pending Balance",
      amount: data.summary.pendingBalance,
      description: "Amount awaiting payout",
      icon: Wallet,
      color: "bg-amber-50 text-amber-700",
      border: "border-amber-100",
    },
    {
      title: "Rate Per Delivery",
      amount: data.summary.currentRate,
      description: "Current earning rate",
      icon: IndianRupee,
      color: "bg-purple-50 text-purple-700",
      border: "border-purple-100",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5F8F5]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-800 p-2.5 text-white">
              <Bike size={24} />
            </div>

            <div>
              <h1 className="font-bold text-green-900">
                DayBasket Partner
              </h1>
              <p className="text-xs text-gray-500">
                Delivery partner portal
              </p>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <ArrowLeft size={17} />
            Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold tracking-widest text-green-700">
              FINANCIAL MANAGEMENT
            </p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
              Earnings & Payments
            </h2>

            <p className="mt-2 max-w-xl text-sm text-gray-500">
              Monitor your delivery income, track payouts and
              review your financial transaction history.
            </p>
          </div>

          <button
            onClick={() => void loadEarnings(true)}
            disabled={loading || refreshing}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />

            <div className="flex-1">
              <p className="font-semibold">
                Unable to load financial information
              </p>
              <p className="mt-1">{error}</p>
            </div>

            <button
              onClick={() => void loadEarnings(true)}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Summary cards */}
        <section className="mt-8">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-gray-900">
              Financial Overview
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Your current earnings and payment position.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;

              return (
                <article
                  key={card.title}
                  className={`rounded-2xl border ${card.border} bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-500">
                      {card.title}
                    </p>

                    <div className={`rounded-xl p-3 ${card.color}`}>
                      <Icon size={22} />
                    </div>
                  </div>

                  <p className="mt-5 text-2xl font-bold tracking-tight text-gray-900">
                    {loading ? "—" : formatAmount(card.amount)}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {card.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Earnings history */}
        <section className="mt-10">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-800">
              <History size={22} />
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Delivery Earnings History
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Earnings generated from successfully completed deliveries.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <LoaderCircle
                  className="animate-spin text-green-700"
                  size={27}
                />
                <span className="ml-3 text-sm text-gray-500">
                  Loading delivery earnings...
                </span>
              </div>
            ) : data.earningsHistory.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                  <Wallet size={27} />
                </div>

                <h4 className="mt-4 font-bold text-gray-900">
                  No earnings yet
                </h4>

                <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                  Once you successfully complete deliveries,
                  your earning transactions will appear here.
                </p>

                <Link
                  to="/deliveries"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-900"
                >
                  <Bike size={16} />
                  View Deliveries
                </Link>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="px-6 py-4 font-semibold">
                          Order Details
                        </th>
                        <th className="px-6 py-4 font-semibold">
                          Earning Date
                        </th>
                        <th className="px-6 py-4 font-semibold">
                          Rate
                        </th>
                        <th className="px-6 py-4 text-right font-semibold">
                          Earned Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {data.earningsHistory.map((record) => (
                        <tr
                          key={record.earningId}
                          className="transition hover:bg-green-50/40"
                        >
                          <td className="px-6 py-4">
                            <p className="font-semibold text-gray-900">
                              {record.orderNumber ||
                                `Order #${record.orderId}`}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              Earning ID: {record.earningId}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                            <CalendarDays
                              size={15}
                              className="mr-2 inline text-gray-400"
                            />
                            {formatDate(record.earnedAt)}
                          </td>

                          <td className="px-6 py-4 text-gray-600">
                            {formatAmount(record.earningRate)}
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-right">
                            <span className="font-bold text-green-700">
                              +{formatAmount(record.earningAmount)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col justify-between gap-2 border-t bg-gray-50 px-6 py-4 text-xs text-gray-500 sm:flex-row">
                  <span>
                    {data.earningsHistory.length} earning transaction(s)
                  </span>
                  <span>
                    Generated from completed deliveries
                  </span>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Payment history */}
        <section className="mt-10">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-800">
              <CreditCard size={22} />
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Payment History
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Payouts recorded by the DayBasket administrator.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <LoaderCircle
                  className="animate-spin text-blue-700"
                  size={27}
                />
                <span className="ml-3 text-sm text-gray-500">
                  Loading payment history...
                </span>
              </div>
            ) : data.paymentHistory.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <ReceiptText size={27} />
                </div>

                <h4 className="mt-4 font-bold text-gray-900">
                  No payments recorded
                </h4>

                <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                  Payments recorded by the administrator will
                  appear here with their dates and references.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="px-6 py-4 font-semibold">
                          Payment Date
                        </th>
                        <th className="px-6 py-4 font-semibold">
                          Payment Method
                        </th>
                        <th className="px-6 py-4 font-semibold">
                          Reference
                        </th>
                        <th className="px-6 py-4 font-semibold">
                          Notes
                        </th>
                        <th className="px-6 py-4 text-right font-semibold">
                          Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {data.paymentHistory.map((payment) => (
                        <tr
                          key={payment.paymentId}
                          className="transition hover:bg-blue-50/40"
                        >
                          <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                            <CalendarDays
                              size={15}
                              className="mr-2 inline text-gray-400"
                            />
                            {formatDate(payment.paidAt)}
                          </td>

                          <td className="px-6 py-4 font-medium text-gray-800">
                            {displayPaymentMethod(payment.paymentMethod)}
                          </td>

                          <td className="px-6 py-4 text-gray-600">
                            {payment.referenceNumber || "—"}
                          </td>

                          <td className="max-w-xs px-6 py-4 text-gray-500">
                            {payment.notes || "—"}
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-right font-bold text-blue-700">
                            {formatAmount(payment.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-t bg-gray-50 px-6 py-4 text-xs text-gray-500">
                  {data.paymentHistory.length} payment transaction(s)
                </div>
              </>
            )}
          </div>
        </section>

        {/* Information */}
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
          <Clock size={19} className="mt-0.5 shrink-0 text-green-800" />

          <div>
            <p className="text-sm font-semibold text-green-900">
              About your earnings
            </p>
            <p className="mt-1 text-xs leading-5 text-green-800">
              Earnings are generated after successful delivery completion.
              Payments are recorded by the administrator. Contact
              DayBasket support if you have questions about a payout.
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="py-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} DayBasket. Delivery Partner Portal.
        </footer>
      </section>
    </main>
  );
}