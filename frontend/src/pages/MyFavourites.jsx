import API_URL from "../api/api";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const propertyImages = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900",
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=900",
];

function BookmarkIcon({ filled = false, size = 22 }) {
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

export default function MyFavourites() {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFavourites = async () => {
    try {
      setLoading(true);
      setError("");

      const userResponse = await fetch(
        `${API_URL}/auth/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const userData = await userResponse.json();

      if (!userResponse.ok) {
        throw new Error(
          userData.message || "Unable to load account"
        );
      }

      const currentUser = userData.user;
      setUser(currentUser);

      const storageKey = `smartRentFavorites_${currentUser.id}`;

      const savedFavorites = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );

      const propertyResponse = await fetch(
        `${API_URL}/properties`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const propertyData = await propertyResponse.json();

      if (!propertyResponse.ok) {
        throw new Error(
          propertyData.message || "Unable to load properties"
        );
      }

      setFavoriteIds(
        Array.isArray(savedFavorites) ? savedFavorites : []
      );

      setProperties(propertyData.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavourites();
  }, []);

  const removeFavorite = (propertyId) => {
    if (!user) return;

    const updatedFavorites = favoriteIds.filter(
      (id) => String(id) !== String(propertyId)
    );

    setFavoriteIds(updatedFavorites);

    localStorage.setItem(
      `smartRentFavorites_${user.id}`,
      JSON.stringify(updatedFavorites)
    );
  };

  const favouriteProperties = properties.filter((property) =>
    favoriteIds.some(
      (id) => String(id) === String(property.id)
    )
  );

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F5ED]">
        <p className="font-medium text-[#315E4B]">
          Loading saved properties...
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

          <div className="mt-3 flex items-center gap-3">
            <h1 className="text-3xl font-bold text-[#173F35] sm:text-4xl">
              My Favourites
            </h1>

            <span className="text-[#315E4B]">
              <BookmarkIcon size={30} />
            </span>
          </div>

          <p className="mt-3 text-[#748176]">
            Welcome, {user?.name}. All your saved properties in one place.
          </p>
        </header>

        <div className="mb-9 rounded-3xl bg-[#173F35] px-7 py-9 text-white shadow-sm sm:px-10">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-[#C6D9C8]">
                Your saved properties
              </p>

              <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                Your Property Collection
              </h2>

              <p className="mt-3 max-w-xl leading-7 text-[#E0E9DF]">
                Keep track of rental properties you are interested in
                and easily access them whenever you need.
              </p>

              <p className="mt-5 text-sm font-semibold text-[#C6D9C8]">
                {favouriteProperties.length} saved properties
              </p>
            </div>

            <div className="hidden rounded-2xl bg-white/10 p-4 text-[#D5E5D5] sm:block">
              <BookmarkIcon size={38} />
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {favouriteProperties.length === 0 ? (
          <div className="rounded-3xl border border-[#E4E7DC] bg-white p-10 text-center shadow-sm">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5EBDD] text-[#315E4B]">
              <BookmarkIcon size={34} />
            </div>

            <h2 className="mt-5 text-2xl font-bold text-[#173F35]">
              No saved properties yet
            </h2>

            <p className="mx-auto mt-3 max-w-xl leading-7 text-[#748176]">
              You haven't saved any properties. Explore available
              properties and use the bookmark button to save the
              properties you are interested in.
            </p>

            <Link
              to="/properties"
              className="mt-6 inline-block rounded-xl bg-[#173F35] px-7 py-3 font-semibold text-white transition hover:bg-[#315E4B]"
            >
              Explore Properties
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {favouriteProperties.map((property, index) => (
              <article
                key={property.id}
                className="overflow-hidden rounded-3xl border border-[#E4E7DC] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <Link
                  to={`/properties/${property.id}`}
                  className="block h-56 overflow-hidden bg-[#E5EBDD]"
                >
                  <img
                    src={
                      property.image_url ||
                      propertyImages[index % propertyImages.length]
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
                      onClick={() => removeFavorite(property.id)}
                      aria-label="Remove saved property"
                      title="Remove saved property"
                      className="rounded-xl bg-[#E5EBDD] p-3 text-[#315E4B] transition hover:bg-[#D5E2D3]"
                    >
                      <BookmarkIcon filled size={21} />
                    </button>
                  </div>

                  <Link
                    to={`/properties/${property.id}`}
                    className="text-xl font-bold text-[#173F35] transition hover:text-[#557665]"
                  >
                    {property.title}
                  </Link>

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

                  <Link
                    to={`/properties/${property.id}`}
                    className="mt-5 block rounded-xl bg-[#173F35] px-5 py-3 text-center font-semibold text-white transition hover:bg-[#315E4B]"
                  >
                    View Property
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-12 border-t border-[#E1E4D9] pt-6 text-center">
          <Link
            to="/properties"
            className="font-semibold text-[#315E4B] transition hover:text-[#173F35] hover:underline"
          >
            Back to Properties
          </Link>
        </div>
      </div>
    </section>
  );
}
