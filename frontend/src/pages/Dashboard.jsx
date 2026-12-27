import API_URL from "../api/api";

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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
          `${API_URL}/auth/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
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
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F5ED]">
        <p className="font-medium text-[#315E4B]">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F5ED] px-6">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="mb-5 text-red-600">{error}</p>
          <button
            onClick={logout}
            className="rounded-xl bg-[#173F35] px-6 py-3 font-semibold text-white hover:bg-[#315E4B]"
          >
            Back to login
          </button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const createdDate = new Date(user.created_at);

  return (
    <div className="min-h-screen bg-[#F7F5ED] md:flex">
      {/* Sidebar */}
      <aside className="flex w-full flex-col justify-between bg-[#173F35] px-6 py-7 text-white md:min-h-screen md:w-64">
        <div>
          <Link to="/" className="text-2xl font-bold tracking-wide">
            SMART RENT
          </Link>

          <p className="mt-2 text-sm text-[#D4E2D5]">
            Property Management System
          </p>

          <nav className="mt-12 space-y-3">
            <Link
              to="/dashboard"
              className="flex items-center gap-3 rounded-xl bg-white/15 px-4 py-3 font-semibold text-white"
            >
              <span>▦</span>
              Dashboard
            </Link>

            <Link
              to="/properties"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-[#D4E2D5] transition hover:bg-white/10 hover:text-white"
            >
              <span>⌂</span>
              Properties
            </Link>

            <Link
              to="/"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-[#D4E2D5] transition hover:bg-white/10 hover:text-white"
            >
              <span>⌕</span>
              Back to Home
            </Link>
          </nav>
        </div>

        <div className="mt-10 border-t border-white/20 pt-6">
          <p className="text-sm text-[#D4E2D5]">Signed in as</p>
          <p className="mt-1 font-semibold">{user.name}</p>

          <button
            onClick={logout}
            className="mt-5 w-full rounded-xl border border-white/30 px-4 py-3 text-sm font-semibold transition hover:bg-white hover:text-[#173F35]"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <header className="mb-10">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#557665]">
              Your Overview
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-[#173F35] sm:text-4xl">
                  Welcome, {user.name}!
                </h1>
                <p className="mt-2 text-[#66756B]">
                  Manage your Smart Rent account from one place.
                </p>
              </div>

              <span className="rounded-full bg-[#E5EBDD] px-5 py-2 text-sm font-semibold capitalize text-[#315E4B]">
                {user.role} account
              </span>
            </div>
          </header>

          {/* Welcome Banner */}
          <section className="mb-8 overflow-hidden rounded-3xl bg-[#173F35] p-7 text-white shadow-sm sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#C6D9C8]">
              Smart Rent Dashboard
            </p>

            <h2 className="mt-4 max-w-2xl text-2xl font-bold sm:text-3xl">
              Find your place. Manage your space.
            </h2>

            <p className="mt-3 max-w-xl leading-7 text-[#E0E9DF]">
              Welcome to your personal dashboard. Explore available
              properties and keep your account information organized.
            </p>

            <Link
              to="/properties"
              className="mt-7 inline-flex rounded-xl bg-[#E5EBDD] px-6 py-3 font-semibold text-[#173F35] transition hover:bg-white"
            >
              Explore Properties
            </Link>
          </section>

          {/* Account Information */}
          <section>
            <div className="mb-5">
              <h2 className="text-xl font-bold text-[#173F35]">
                Account Information
              </h2>
              <p className="mt-1 text-sm text-[#748176]">
                Your registered account details.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E4E7DC] bg-white p-7 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5EBDD] text-xl text-[#315E4B]">
                  ♙
                </div>
                <p className="mt-5 text-sm font-medium text-[#7A857B]">
                  Full Name
                </p>
                <h3 className="mt-2 text-xl font-bold text-[#173F35]">
                  {user.name}
                </h3>
              </div>

              <div className="rounded-2xl border border-[#E4E7DC] bg-white p-7 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5EBDD] text-xl text-[#315E4B]">
                  ◈
                </div>
                <p className="mt-5 text-sm font-medium text-[#7A857B]">
                  Account Role
                </p>
                <h3 className="mt-2 text-xl font-bold capitalize text-[#173F35]">
                  {user.role}
                </h3>
              </div>

              <div className="rounded-2xl border border-[#E4E7DC] bg-white p-7 shadow-sm sm:col-span-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5EBDD] text-xl text-[#315E4B]">
                  ◷
                </div>
                <p className="mt-5 text-sm font-medium text-[#7A857B]">
                  Account Created
                </p>
                <h3 className="mt-2 text-lg font-bold text-[#173F35]">
                  {Number.isNaN(createdDate.getTime())
                    ? "Date unavailable"
                    : createdDate.toLocaleString()}
                </h3>
              </div>
            </div>
          </section>

          <footer className="mt-12 border-t border-[#E1E4D9] pt-6 text-center text-sm text-[#879087]">
            © {new Date().getFullYear()} Smart Rent. All rights reserved.
          </footer>
        </div>
      </main>
    </div>
  );
}
