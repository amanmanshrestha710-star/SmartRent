
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const propertyImages = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900",
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=900",
];

function BookmarkIcon({ filled = false, size = 21 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.75L6 21V4.75Z" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export default function Properties() {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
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
    description: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [propertyImage, setPropertyImage] = useState(null);

  const isLandlord =
    user?.role === "landlord" || user?.role === "admin";

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [userResponse, propertyResponse] = await Promise.all([
        fetch("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:5000/api/properties", {
          headers: { Authorization: `Bearer ${token}` },
        }),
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

      const storageKey = `smartRentFavorites_${userData.user.id}`;

      const savedFavorites = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );

      setFavoriteIds(
        Array.isArray(savedFavorites) ? savedFavorites : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleFavorite = (propertyId) => {
    if (!user) return;

    const updatedFavorites = favoriteIds.some(
      (id) => String(id) === String(propertyId)
    )
      ? favoriteIds.filter(
          (id) => String(id) !== String(propertyId)
        )
      : [...favoriteIds, propertyId];

    setFavoriteIds(updatedFavorites);

    localStorage.setItem(
      `smartRentFavorites_${user.id}`,
      JSON.stringify(updatedFavorites)
    );
  };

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

  const sortedProperties = [...filteredProperties].sort((a, b) => {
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
  });

  const resetFilters = () => {
    setSearchTerm("");
    setMinPrice("");
    setMaxPrice("");
    setBedroomsFilter("");
    setSortOrder("default");
  };

const handleChange = (event) => {
  setForm({
    ...form,
    [event.target.name]: event.target.value,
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

    const formData = new FormData();

    formData.append("title", form.title);
    formData.append("location", form.location);
    formData.append("price", Number(form.price));
    formData.append("bedrooms", Number(form.bedrooms));
    formData.append("description", form.description);

    if (propertyImage) {
      formData.append("propertyImage", propertyImage);
    }

    const response = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save property");
    }

    setMessage(data.message);
    setForm(emptyForm);
    setPropertyImage(null);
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
      description: property.description || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteProperty = async (id) => {
    if (!window.confirm("Are you sure you want to delete this property?")) {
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
            Authorization: `Bearer ${token}`,
          },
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

  const inputClass =
    "w-full rounded-xl border border-[#DDE3D8] bg-white px-4 py-3 text-sm text-[#173F35] outline-none transition placeholder:text-[#9AA69B] focus:border-[#557665] focus:ring-2 focus:ring-[#E5EBDD]";

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F5ED]">
        <p className="font-medium text-[#315E4B]">
          Loading properties...
        </p>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#F7F5ED] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">

        <header className="mb-9">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#557665]">
            Smart Rent
          </p>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-[#173F35] sm:text-4xl">
                Explore Properties
              </h1>

              <p className="mt-2 text-[#748176]">
                Welcome, {user?.name}. Find a property that feels like home.
              </p>
            </div>

            <span className="rounded-full bg-[#E5EBDD] px-5 py-2 text-sm font-semibold capitalize text-[#315E4B]">
              {user?.role} account
            </span>
          </div>
        </header>

        <div className="mb-9 rounded-3xl bg-[#173F35] px-7 py-9 text-white shadow-sm sm:px-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#C6D9C8]">
            Find your next home
          </p>

          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
            A better place to call home.
          </h2>

          <p className="mt-3 max-w-2xl leading-7 text-[#E0E9DF]">
            Browse available rental properties, compare monthly rents,
            and discover a space that suits your needs.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-6 rounded-xl border border-[#C9DCCB] bg-[#EAF2E8] p-4 text-sm font-medium text-[#315E4B]">
            {message}
          </div>
        )}

        {isLandlord && (
          <div className="mb-9 rounded-3xl border border-[#E4E7DC] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <p className="text-sm font-bold uppercase tracking-wider text-[#557665]">
                Property Management
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#173F35]">
                {editingId ? "Update Property" : "Add New Property"}
              </h2>

              <p className="mt-2 text-sm text-[#748176]">
                {editingId
                  ? "Update the information for your property."
                  : "Share a property with people looking for their next home."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                  Property Title
                </label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Modern Family Apartment"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                  Location
                </label>

                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Enter property location"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                  Monthly Rent (Rs.)
                </label>

                <input
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Enter monthly rent"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                  Number of Bedrooms
                </label>

                <input
                  name="bedrooms"
                  type="number"
                  min="1"
                  step="1"
                  value={form.bedrooms}
                  onChange={handleChange}
                  placeholder="Enter bedroom count"
                  required
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                  Property Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the property..."
                  className={inputClass}
                  rows="4"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                Property Image
                </label>

                <input
                type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={(event) =>
      setPropertyImage(event.target.files[0] || null)
    }
    className="block w-full rounded-xl border border-[#DDE3D8] bg-[#F7F5ED] p-3 text-sm text-[#315E4B] file:mr-4 file:rounded-lg file:border-0 file:bg-[#173F35] file:px-4 file:py-2 file:font-semibold file:text-white"
  />

  <p className="mt-2 text-xs text-[#748176]">
    Upload JPG, PNG or WEBP. Maximum file size: 5 MB.
  </p>

  {propertyImage && (
    <p className="mt-2 text-sm text-[#557665]">
      Selected: {propertyImage.name}
    </p>
  )}
</div>

              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-[#173F35] px-7 py-3 font-semibold text-white transition hover:bg-[#315E4B]"
                >
                  {editingId ? "Save Changes" : "Add Property"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="rounded-xl border border-[#DDE3D8] px-7 py-3 font-semibold text-[#315E4B] transition hover:bg-[#F7F5ED]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        <div className="mb-9 rounded-3xl border border-[#E4E7DC] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <p className="text-sm font-bold uppercase tracking-wider text-[#557665]">
              Find your match
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#173F35]">
              Search Properties
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div className="md:col-span-2 lg:col-span-4">
              <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                Search by title, location or description
              </label>

              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="What kind of property are you looking for?"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                Minimum Rent (Rs.)
              </label>

              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="Minimum price"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                Maximum Rent (Rs.)
              </label>

              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Maximum price"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                Bedrooms
              </label>

              <select
                value={bedroomsFilter}
                onChange={(event) => setBedroomsFilter(event.target.value)}
                className={inputClass}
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
              <label className="mb-2 block text-sm font-semibold text-[#315E4B]">
                Sort Properties
              </label>

              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className={inputClass}
              >
                <option value="default">Default order</option>
                <option value="low-to-high">Lowest rent first</option>
                <option value="high-to-low">Highest rent first</option>
                <option value="newest">Newest properties first</option>
              </select>
            </div>

            <div className="flex items-end lg:col-span-4">
              <button
                type="button"
                onClick={resetFilters}
                className="w-full rounded-xl border border-[#DDE3D8] px-5 py-3 font-semibold text-[#315E4B] transition hover:bg-[#E5EBDD]"
              >
                Reset Filters
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF0E9] pt-5">
            <p className="text-sm text-[#748176]">
              Showing{" "}
              <strong className="text-[#173F35]">
                {sortedProperties.length}
              </strong>{" "}
              of {properties.length} properties
            </p>

            {minPrice !== "" &&
              maxPrice !== "" &&
              Number(minPrice) > Number(maxPrice) && (
                <p className="text-sm text-red-600">
                  Minimum rent cannot be greater than maximum rent.
                </p>
              )}
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#557665]">
              Discover
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#173F35]">
              Available Properties
            </h2>
          </div>

          <Link
            to="/favourites"
            className="flex items-center gap-2 rounded-xl bg-[#E5EBDD] px-5 py-3 text-sm font-semibold text-[#315E4B] transition hover:bg-[#D5E2D3]"
          >
            <BookmarkIcon size={19} />
            My Favourites ({favoriteIds.length})
          </Link>
        </div>

        {properties.length === 0 ? (
          <div className="rounded-3xl border border-[#E4E7DC] bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-bold text-[#173F35]">
              No properties available yet
            </h3>

            <p className="mt-2 text-[#748176]">
              New property listings will appear here.
            </p>
          </div>
        ) : sortedProperties.length === 0 ? (
          <div className="rounded-3xl border border-[#E4E7DC] bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-bold text-[#173F35]">
              No matching properties
            </h3>

            <p className="mt-2 text-[#748176]">
              Try changing your search or filters.
            </p>

            <button
              onClick={resetFilters}
              className="mt-5 rounded-xl bg-[#173F35] px-6 py-3 font-semibold text-white transition hover:bg-[#315E4B]"
            >
              Show All Properties
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedProperties.map((property, index) => {
              const isFavorite = favoriteIds.some(
                (id) => String(id) === String(property.id)
              );

              return (
                <article
                  key={property.id}
                  className="group overflow-hidden rounded-3xl border border-[#E4E7DC] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <Link
                    to={`/properties/${property.id}`}
                    className="block h-56 overflow-hidden bg-[#E5EBDD]"
                  >
                    <img
                      src={
                        property.image_url
                          ? property.image_url.startsWith("http")
                            ? property.image_url
                            : `http://localhost:5000${property.image_url}`
                          : propertyImages[index % propertyImages.length]
                    }
                      alt={property.title}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      loading="lazy"
                    />
                  </Link>

                  <div className="p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="rounded-full bg-[#E5EBDD] px-3 py-1 text-xs font-semibold text-[#315E4B]">
                        Rental Property
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleFavorite(property.id)}
                        aria-label={
                          isFavorite
                            ? "Remove saved property"
                            : "Save property"
                        }
                        title={
                          isFavorite
                            ? "Remove saved property"
                            : "Save property"
                        }
                        className={`rounded-xl p-3 transition ${
                          isFavorite
                            ? "bg-[#D5E2D3] text-[#173F35]"
                            : "bg-[#F1F3EC] text-[#748176] hover:bg-[#E5EBDD] hover:text-[#315E4B]"
                        }`}
                      >
                        <BookmarkIcon filled={isFavorite} />
                      </button>
                    </div>

                    <h3 className="text-xl font-bold text-[#173F35]">
                      {property.title}
                    </h3>

                    <p className="mt-2 flex items-center gap-2 text-sm text-[#748176]">
                      <LocationIcon />
                      {property.location}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-[#EDF0E9] pt-5">
                      <div>
                        <p className="text-xs text-[#879087]">
                          Monthly Rent
                        </p>

                        <p className="mt-1 text-xl font-bold text-[#315E4B]">
                          Rs. {Number(property.price).toLocaleString()}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#F1F3EC] px-4 py-3 text-center">
                        <p className="text-lg font-bold text-[#173F35]">
                          {property.bedrooms}
                        </p>

                        <p className="text-xs text-[#748176]">
                          Bedrooms
                        </p>
                      </div>
                    </div>

                    <p className="mt-5 min-h-12 text-sm leading-6 text-[#748176]">
                      {property.description || "No description provided."}
                    </p>

                    {isLandlord &&
                      (user?.role === "admin" ||
                        Number(property.owner_id) === Number(user?.id)) && (
                        <div className="mt-5 flex gap-3 border-t border-[#EDF0E9] pt-5">
                          <button
                            onClick={() => startEdit(property)}
                            className="flex-1 rounded-xl bg-[#E5EBDD] px-4 py-2.5 text-sm font-semibold text-[#315E4B] transition hover:bg-[#D5E2D3]"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteProperty(property.id)}
                            className="flex-1 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <footer className="mt-14 border-t border-[#E1E4D9] pt-6 text-center text-sm text-[#879087]">
          © {new Date().getFullYear()} Smart Rent. All rights reserved.
        </footer>
      </div>
    </section>
  );
}