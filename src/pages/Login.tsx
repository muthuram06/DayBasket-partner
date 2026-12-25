import { useState, type FormEvent } from "react";
import { Bike, LockKeyhole, Mail, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to log in. Please try again.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen bg-[#f5f8f5]">
      <section className="hidden flex-1 flex-col justify-between bg-[#14532d] p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white p-3 text-green-800">
            <Bike size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">DayBasket</h1>
            <p className="text-sm text-green-100">Delivery Partner</p>
          </div>
        </div>

        <div className="max-w-lg">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-green-200">
            Deliver with confidence
          </p>
          <h2 className="text-5xl font-bold leading-tight">
            Every delivery makes someone's day better.
          </h2>
          <p className="mt-6 text-lg leading-8 text-green-100">
            Manage your assigned orders, keep track of deliveries and
            make everyday essentials reach customers on time.
          </p>
        </div>

        <p className="text-sm text-green-200">
          © {new Date().getFullYear()} DayBasket. All rights reserved.
        </p>
      </section>

      <section className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-green-800 p-3 text-white">
              <Bike size={26} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-green-900">
                DayBasket
              </h1>
              <p className="text-sm text-gray-500">Delivery Partner</p>
            </div>
          </div>

          <div className="mb-8">
            <span className="rounded-full bg-green-100 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-green-800">
              Partner portal
            </span>

            <h2 className="mt-6 text-3xl font-bold text-gray-900">
              Welcome back
            </h2>

            <p className="mt-2 text-gray-500">
              Sign in to manage your deliveries.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Email address
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 focus-within:border-green-700">
                <Mail size={19} className="text-gray-400" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="partner@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Password
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 focus-within:border-green-700">
                <LockKeyhole size={19} className="text-gray-400" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-4 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign in"}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-8 text-center text-xs leading-6 text-gray-500">
            Access is provided to registered DayBasket delivery partners.
            Contact your administrator if you need assistance.
          </p>
        </div>
      </section>
    </main>
  );
}