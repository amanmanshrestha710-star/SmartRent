
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000";

export default function Profile() {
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

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        setUser(data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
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
          Loading your profile...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F5ED] px-5">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="mb-5 text-red-600">{error}</p>
          <Link
            to="/login"
            className="rounded-xl bg-[#173F35] px-6 py-3 font-semibold text-white"
          >
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const profileImage = user.profile_picture
    ? user.profile_picture.startsWith("http")
      ? user.profile_picture
      : `${API_URL}/${user.profile_picture.replace(/^\/+/, "")}`
    : null;

  return (
    <div className="min-h-screen bg-[#F7F5ED] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#557665]">
              Account Settings
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#173F35]">
              My Profile
            </h1>
            <p className="mt-2 text-[#66756B]">
              View and manage your personal information.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="rounded-xl border border-[#173F35] px-5 py-3 font-semibold text-[#173F35] transition hover:bg-[#E5EBDD]"
          >
            Back to Dashboard
          </Link>
        </div>

        <section className="overflow-hidden rounded-3xl border border-[#E4E7DC] bg-white shadow-sm">

          <div className="bg-[#173F35] px-7 py-10 text-center text-white">
            <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white/70 bg-[#E5EBDD]">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-4xl font-bold text-[#173F35]">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              {user.name}
            </h2>

            <p className="mt-1 capitalize text-[#D4E2D5]">
              {user.role} Account
            </p>
          </div>

          <div className="p-7 sm:p-10">
            <h3 className="mb-6 text-xl font-bold text-[#173F35]">
              Personal Information
            </h3>

            <div className="grid gap-6 sm:grid-cols-2">

              <div className="rounded-2xl bg-[#F7F5ED] p-5">
                <p className="text-sm text-[#748176]">Full Name</p>
                <p className="mt-2 font-semibold text-[#173F35]">
                  {user.name || "Not available"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F7F5ED] p-5">
                <p className="text-sm text-[#748176]">Email Address</p>
                <p className="mt-2 break-all font-semibold text-[#173F35]">
                  {user.email || "Not available"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F7F5ED] p-5">
                <p className="text-sm text-[#748176]">Phone Number</p>
                <p className="mt-2 font-semibold text-[#173F35]">
                  {user.phone || "Not available"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F7F5ED] p-5">
                <p className="text-sm text-[#748176]">Account Role</p>
                <p className="mt-2 font-semibold capitalize text-[#173F35]">
                  {user.role || "User"}
                </p>
              </div>

            </div>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-[#E4E7DC] pt-7">
              <Link
                to="/dashboard"
                className="rounded-xl bg-[#173F35] px-6 py-3 font-semibold text-white transition hover:bg-[#315E4B]"
              >
                Dashboard
              </Link>

              <button
                onClick={logout}
                className="rounded-xl border border-red-200 px-6 py-3 font-semibold text-red-600 transition hover:bg-red-50"
              >
                Log Out
              </button>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
