import { Bike, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-[#f5f8f5]">
      <header className="flex items-center justify-between border-b bg-white px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-800 p-2 text-white">
            <Bike size={23} />
          </div>
          <div>
            <h1 className="font-bold text-green-900">DayBasket Partner</h1>
            <p className="text-xs text-gray-500">Delivery portal</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <p className="text-sm font-medium text-green-700">
          PARTNER DASHBOARD
        </p>

        <h2 className="mt-2 text-3xl font-bold text-gray-900">
          Welcome, {user?.fullName || "Partner"}!
        </h2>

        <p className="mt-3 text-gray-500">
          Your delivery workspace is being prepared.
        </p>

        <div className="mt-8 rounded-2xl border border-green-100 bg-white p-8">
          <Bike size={36} className="text-green-800" />

          <h3 className="mt-5 text-xl font-bold text-gray-900">
            Your delivery dashboard
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Assigned orders, delivery updates and delivery history will
            appear here once the partner APIs are connected.
          </p>
        </div>
      </section>
    </main>
  );
}