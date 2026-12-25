
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const loadUsers = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load users");
      }

      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        const data = await response.json();

        if (data.user?.role !== "admin") {
          navigate("/dashboard", { replace: true });
          return;
        }

        await loadUsers();
      } catch (err) {
        setError(err.message || "Unable to verify administrator");
        setLoading(false);
      }
    };

    verifyAdmin();
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  const handleEdit = (user) => {
    setError("");
    setSuccess("");

    setEditingUser({
      id: user.id,
      name: user.name || "",
      phone: user.phone || "",
      role: user.role || "tenant",
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!editingUser.name.trim()) {
      setError("Please enter the user's name.");
      return;
    }

    if (!editingUser.phone.trim()) {
      setError("Please enter the user's phone number.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/admin/users/${editingUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editingUser.name.trim(),
            phone: editingUser.phone.trim(),
            role: editingUser.role,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update user");
      }

      setEditingUser(null);
      setSuccess("User updated successfully.");

      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(user.id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/admin/users/${user.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete user");
      }

      setSuccess("User deleted successfully.");
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const tenants = users.filter(
    (user) => user.role === "tenant"
  ).length;

  const landlords = users.filter(
    (user) => user.role === "landlord"
  ).length;

  const admins = users.filter(
    (user) => user.role === "admin"
  ).length;

  const stats = [
    { label: "Total Users", value: users.length },
    { label: "Tenants", value: tenants },
    { label: "Landlords", value: landlords },
    { label: "Administrators", value: admins },
  ];

  return (
    <main className="min-h-screen bg-[#F7F5ED] px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#557665]">
              Smart Rent Administration
            </p>

            <h1 className="text-3xl font-bold text-[#173F35] sm:text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-slate-600">
              Manage users and monitor your rental platform.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-[#173F35] px-5 py-2.5 font-semibold text-[#173F35] transition hover:bg-[#173F35] hover:text-white"
          >
            Log out
          </button>
        </header>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800">
            {success}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-slate-600">
            Loading dashboard...
          </div>
        ) : (
          <>
            {/* Statistics */}
            <section className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#E5EBDD] bg-white p-6 shadow-sm"
                >
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>

                  <p className="mt-3 text-4xl font-bold text-[#173F35]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </section>

            {/* User Management */}
            <section className="rounded-2xl border border-[#E5EBDD] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#173F35]">
                    User Management
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    View, edit and manage registered user accounts.
                  </p>
                </div>

                <span className="rounded-full bg-[#E5EBDD] px-4 py-2 text-sm font-semibold text-[#173F35]">
                  {users.length} users
                </span>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="px-4 py-4">User</th>
                      <th className="px-4 py-4">Email</th>
                      <th className="px-4 py-4">Phone</th>
                      <th className="px-4 py-4">Role</th>
                      <th className="px-4 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-slate-100 last:border-0"
                      >
                        <td className="px-4 py-4 font-semibold text-[#173F35]">
                          {user.name}
                        </td>

                        <td className="px-4 py-4 text-slate-600">
                          {user.email}
                        </td>

                        <td className="px-4 py-4 text-slate-600">
                          {user.phone || "Not provided"}
                        </td>

                        <td className="px-4 py-4">
                          <span className="rounded-full bg-[#E5EBDD] px-3 py-1 text-xs font-semibold capitalize text-[#173F35]">
                            {user.role}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(user)}
                              className="rounded-lg border border-[#557665] px-3 py-2 text-xs font-semibold text-[#315E4B] transition hover:bg-[#E5EBDD]"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(user)}
                              disabled={deletingId === user.id}
                              className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              {deletingId === user.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {users.length === 0 && (
                      <tr>
                        <td
                          colSpan="5"
                          className="px-4 py-10 text-center text-slate-500"
                        >
                          No users found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#173F35]">
                Edit User
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Update user account information.
              </p>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <input
                  type="text"
                  value={editingUser.name}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-[#557665] focus:ring-2 focus:ring-[#E5EBDD]"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>

                <input
                  type="text"
                  value={editingUser.phone}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      phone: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-[#557665] focus:ring-2 focus:ring-[#E5EBDD]"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  User Role
                </label>

                <select
                  value={editingUser.role}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      role: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-[#557665] focus:ring-2 focus:ring-[#E5EBDD]"
                >
                  <option value="tenant">Tenant</option>
                  <option value="landlord">Landlord</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#173F35] px-5 py-2.5 font-semibold text-white transition hover:bg-[#315E4B] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
