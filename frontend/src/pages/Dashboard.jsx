
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const fetchUser = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/me",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load user details");
        }

        setUser(data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-600">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="mb-4 text-red-600">{error}</p>
        <button
          onClick={logout}
          className="rounded-lg bg-brand-700 px-5 py-2 text-white"
        >
          Back to login
        </button>
      </div>
    );
  }

  if (!user) return null;

  const createdDate = new Date(user.created_at);

  return (
    <section className="min-h-[80vh] bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-brand-700">
              SMART RENT
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Welcome, {user.name}!
            </h1>
            <p className="mt-2 text-slate-600">
              Welcome to your Smart Rent dashboard.
            </p>
          </div>

          <button
            onClick={logout}
            className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700"
          >
            Log out
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Full Name</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {user.name}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Account Role</p>
            <h2 className="mt-2 text-xl font-semibold capitalize text-slate-900">
              {user.role}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
            <p className="text-sm text-slate-500">Account Created</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">
              {Number.isNaN(createdDate.getTime())
                ? "Date unavailable"
                : createdDate.toLocaleString()}
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}
