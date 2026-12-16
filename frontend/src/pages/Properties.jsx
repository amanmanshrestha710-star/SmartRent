
import { useEffect, useState } from "react";

export default function Properties() {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [bedroomsFilter, setBedroomsFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("default");

  const emptyForm = {
    title: "",
    location: "",
    price: "",
    bedrooms: "",
    description: ""
  };

  const [form, setForm] = useState(emptyForm);

  const isLandlord =
    user?.role === "landlord" || user?.role === "admin";

  // Search and filter properties
  const filteredProperties = properties.filter((property) => {
    const search = searchTerm.trim().toLowerCase();
    const price = Number(property.price);
    const bedrooms = Number(property.bedrooms);

    const matchesSearch =
      !search ||
      property.title?.toLowerCase().includes(search) ||
      property.location?.toLowerCase().includes(search) ||
      property.description?.toLowerCase().includes(search);

    const matchesMinPrice =
      minPrice === "" || price >= Number(minPrice);

    const matchesMaxPrice =
      maxPrice === "" || price <= Number(maxPrice);

    const matchesBedrooms =
      bedroomsFilter === "" ||
      bedrooms === Number(bedroomsFilter);

    return (
      matchesSearch &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesBedrooms
    );
  });

  // Sort filtered properties without changing original data
  const sortedProperties = [...filteredProperties].sort(
    (a, b) => {
      if (sortOrder === "low-to-high") {
        return Number(a.price) - Number(b.price);
      }

      if (sortOrder === "high-to-low") {
        return Number(b.price) - Number(a.price);
      }

      if (sortOrder === "newest") {
        return (
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
        );
      }

      return 0;
    }
  );

  const resetFilters = () => {
    setSearchTerm("");
    setMinPrice("");
    setMaxPrice("");
    setBedroomsFilter("");
    setSortOrder("default");
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [userResponse, propertyResponse] = await Promise.all([
        fetch("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch("http://localhost:5000/api/properties", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const userData = await userResponse.json();
      const propertyData = await propertyResponse.json();

      if (!userResponse.ok) {
        throw new Error(userData.message || "Unable to load user");
      }

      if (!propertyResponse.ok) {
        throw new Error(
          propertyData.message || "Unable to load properties"
        );
      }

      setUser(userData.user);
      setProperties(propertyData.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0 ||
      !Number.isInteger(Number(form.bedrooms)) ||
      Number(form.bedrooms) < 1
    ) {
      setError("Enter a valid rent and bedroom count.");
      return;
    }

    try {
      const url = editingId
        ? `http://localhost:5000/api/properties/${editingId}`
        : "http://localhost:5000/api/properties";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          bedrooms: Number(form.bedrooms)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save property");
      }

      setMessage(data.message);
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (property) => {
    setEditingId(property.id);

    setForm({
      title: property.title,
      location: property.location,
      price: property.price,
      bedrooms: property.bedrooms,
      description: property.description || ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteProperty = async (id) => {
    if (
      !window.confirm("Are you sure you want to delete this property?")
    ) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/properties/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete property");
      }

      setMessage(data.message);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center">
        Loading properties...
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-slate-900">
          Property Management
        </h1>

        <p className="mb-8 text-slate-600">
          Welcome {user?.name}. Your role:{" "}
          <strong className="capitalize">{user?.role}</strong>
        </p>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </div>
        )}

        {isLandlord && (
          <div className="mb-10 rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold">
              {editingId ? "Update Property" : "Add New Property"}
            </h2>

            <form
              onSubmit={handleSubmit}
              className="grid gap-4 md:grid-cols-2"
            >
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Property title"
                required
                className="rounded-lg border p-3"
              />

              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Location"
                required
                className="rounded-lg border p-3"
              />

              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="Monthly rent"
                required
                className="rounded-lg border p-3"
              />

              <input
                name="bedrooms"
                type="number"
                min="1"
                step="1"
                value={form.bedrooms}
                onChange={handleChange}
                placeholder="Number of bedrooms"
                required
                className="rounded-lg border p-3"
              />

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Property description"
                className="rounded-lg border p-3 md:col-span-2"
                rows="3"
              />

              <div className="flex gap-3 md:col-span-2">
                <button
                  type="submit"
                  className="rounded-lg bg-brand-700 px-6 py-3 font-semibold text-white hover:bg-brand-800"
                >
                  {editingId ? "Update Property" : "Add Property"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="rounded-lg border px-6 py-3"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        <div className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-2xl font-bold">
            Find Your Property
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block font-medium text-slate-700">
                Search property
              </label>
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by title, location or description..."
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-slate-700">
                Minimum monthly rent (Rs.)
              </label>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="Minimum price"
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-slate-700">
                Maximum monthly rent (Rs.)
              </label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Maximum price"
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-slate-700">
                Number of bedrooms
              </label>
              <select
                value={bedroomsFilter}
                onChange={(event) =>
                  setBedroomsFilter(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 p-3"
              >
                <option value="">All bedrooms</option>
                <option value="1">1 bedroom</option>
                <option value="2">2 bedrooms</option>
                <option value="3">3 bedrooms</option>
                <option value="4">4 bedrooms</option>
                <option value="5">5 bedrooms</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-medium text-slate-700">
                Sort properties
              </label>
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3"
              >
                <option value="default">Default order</option>
                <option value="low-to-high">Lowest rent first</option>
                <option value="high-to-low">Highest rent first</option>
                <option value="newest">Newest properties first</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={resetFilters}
                className="w-full rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Reset Filters
              </button>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            Showing {sortedProperties.length} of {properties.length} properties
          </p>

          {minPrice !== "" &&
            maxPrice !== "" &&
            Number(minPrice) > Number(maxPrice) && (
              <p className="mt-3 text-sm text-red-600">
                Minimum price cannot be greater than maximum price.
              </p>
            )}
        </div>

        {properties.length === 0 ? (
          <p className="rounded-xl bg-white p-8 text-slate-600">
            No properties found.
          </p>
        ) : sortedProperties.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center">
            <h3 className="mb-2 text-lg font-semibold">
              No matching properties
            </h3>
            <p className="text-slate-600">
              Try changing your search or filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white"
            >
              Show All Properties
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedProperties.map((property) => (
              <div
                key={property.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >
                <h3 className="mb-2 text-xl font-bold">
                  {property.title}
                </h3>

                <p className="mb-2 text-slate-600">
                  Location: {property.location}
                </p>

                <p className="mb-2 font-semibold text-brand-700">
                  Rs. {Number(property.price).toLocaleString()}
                </p>

                <p className="mb-2 text-slate-600">
                  Bedrooms: {property.bedrooms}
                </p>

                <p className="mb-4 text-slate-600">
                  {property.description}
                </p>

                {isLandlord &&
                  (user?.role === "admin" ||
                    Number(property.owner_id) === Number(user?.id)) && (
                    <div className="flex gap-3 border-t pt-4">
                      <button
                        onClick={() => startEdit(property)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteProperty(property.id)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-white"
                      >
                        Delete
                      </button>
                    </div>
                  )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
