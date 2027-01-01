
import API_URL from "../api/api";

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const propertyImages = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200",
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200",
];

export default function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [userRole, setUserRole] = useState("");
  const [contacting, setContacting] = useState(false);
  const [contactError, setContactError] = useState("");

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [userId, setUserId] = useState(null);
  const [isFavourite, setIsFavourite] = useState(false);
  const [favouriteReady, setFavouriteReady] = useState(false);

  // Fetch property details
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/properties/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load property details."
          );
        }

        const result = data.data || data.property || data;
        setProperty(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id, token]);

  // Fetch logged-in user and their saved favourites
  useEffect(() => {
    const fetchUserFavourites = async () => {
      try {
        setFavouriteReady(false);

        const response = await fetch(
          `${API_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const userData = await response.json();

        if (!response.ok || !userData.user) {
          throw new Error("Unable to load user information.");
        }

        const currentUserId = userData.user.id;

        setUserId(currentUserId);
        setUserRole(userData.user.role);

        const savedFavourites = JSON.parse(
          localStorage.getItem(
            `smartRentFavorites_${currentUserId}`
          ) || "[]"
        );

        const normalisedFavourites = savedFavourites.map(
          (favoriteId) => String(favoriteId)
        );

        setIsFavourite(
          normalisedFavourites.includes(String(id))
        );
      } catch (err) {
        console.error("Unable to load favourites:", err);
      } finally {
        setFavouriteReady(true);
      }
    };

    fetchUserFavourites();
  }, [id, token]);

  // Add or remove this property from favourites
  const toggleFavourite = () => {
    if (!userId || !favouriteReady) return;

    const storageKey = `smartRentFavorites_${userId}`;

    const savedFavourites = JSON.parse(
      localStorage.getItem(storageKey) || "[]"
    ).map((favoriteId) => String(favoriteId));

    const propertyId = String(id);

    const updatedFavourites = savedFavourites.includes(propertyId)
      ? savedFavourites.filter(
          (favoriteId) => favoriteId !== propertyId
        )
      : [...savedFavourites, propertyId];

    localStorage.setItem(
      storageKey,
      JSON.stringify(updatedFavourites)
    );

    setIsFavourite(updatedFavourites.includes(propertyId));
  };

  // Contact the landlord about this property
  const contactLandlord = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setContacting(true);
      setContactError("");

      const response = await fetch(
        `${API_URL}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            property_id: property.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to contact the landlord."
        );
      }

      navigate("/messages");
    } catch (err) {
      setContactError(err.message);
    } finally {
      setContacting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F5ED]">
        <p className="font-semibold text-[#315E4B]">
          Loading property details...
        </p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <section className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F7F5ED] px-5 text-center">
        <h2 className="text-2xl font-bold text-[#173F35]">
          Property not found
        </h2>

        <p className="mt-3 text-[#748176]">
          {error || "This property may no longer be available."}
        </p>

        <Link
          to="/properties"
          className="mt-6 rounded-xl bg-[#173F35] px-6 py-3 font-semibold text-white hover:bg-[#315E4B]"
        >
          Back to Properties
        </Link>
      </section>
    );
  }

  const image = property.image_url
    ? property.image_url.startsWith("http")
      ? property.image_url
      : `${API_URL.replace(/\/api$/, "")}${property.image_url}`
    : propertyImages[
        (Number(property.id) - 1) % propertyImages.length
      ];

  const canContactLandlord =
    userRole === "tenant" &&
    Number(property.owner_id) !== Number(userId) &&
    property.available !== false &&
    property.available !== "false";

  return (
    <section className="min-h-screen bg-[#F7F5ED] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/properties"
          className="font-semibold text-[#557665] transition hover:text-[#173F35]"
        >
          â† Back to Properties
        </Link>

        <div className="mt-7 overflow-hidden rounded-3xl border border-[#E4E7DC] bg-white shadow-sm">
          <div className="h-72 overflow-hidden sm:h-[430px]">
            <img
              src={image}
              alt={property.title}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10">
            <span className="rounded-full bg-[#E5EBDD] px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#315E4B]">
              Rental Property
            </span>

            {/* Property title and favourite button */}
            <div className="mt-5 flex items-center justify-between gap-4">
              <h1 className="text-3xl font-bold text-[#173F35] sm:text-4xl">
                {property.title}
              </h1>

              <button
                type="button"
                onClick={toggleFavourite}
                disabled={!favouriteReady}
                aria-label={
                  isFavourite
                    ? "Remove from favourites"
                    : "Add to favourites"
                }
                title={
                  isFavourite
                    ? "Remove from favourites"
                    : "Add to favourites"
                }
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition ${
                  isFavourite
                    ? "border-[#173F35] bg-[#173F35] text-white"
                    : "border-[#DCE4D8] bg-[#F7F5ED] text-[#315E4B] hover:border-[#173F35] hover:bg-[#E5EBDD]"
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill={isFavourite ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-6 w-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.75L6 21V4.75Z"
                  />
                </svg>
              </button>
            </div>

            <p className="mt-3 flex items-center gap-2 text-[#748176]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5 shrink-0"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"
                />
                <circle cx="12" cy="10" r="2.3" />
              </svg>

              {property.location}
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#F1F3EC] p-6">
                <p className="text-sm text-[#748176]">
                  Monthly Rent
                </p>

                <p className="mt-2 text-2xl font-bold text-[#315E4B]">
                  Rs. {Number(property.price).toLocaleString()}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F1F3EC] p-6">
                <p className="text-sm text-[#748176]">
                  Bedrooms
                </p>

                <p className="mt-2 text-2xl font-bold text-[#173F35]">
                  {property.bedrooms}
                </p>
              </div>
            </div>

            <div className="mt-9 border-t border-[#EDF0E9] pt-8">
              <h2 className="text-2xl font-bold text-[#173F35]">
                About This Property
              </h2>

              <p className="mt-4 whitespace-pre-line leading-8 text-[#748176]">
                {property.description ||
                  "No description has been provided for this property."}
              </p>
            </div>

            {/* Contact Landlord button */}
            {canContactLandlord && (
              <div className="mt-8 border-t border-[#EDF0E9] pt-8">
                <h2 className="text-xl font-bold text-[#173F35]">
                  Interested in this property?
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#748176]">
                  Contact the landlord to ask questions or arrange a property viewing.
                </p>

                <button
                  type="button"
                  onClick={contactLandlord}
                  disabled={contacting}
                  className="mt-5 rounded-xl bg-[#173F35] px-7 py-3 font-semibold text-white transition hover:bg-[#315E4B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {contacting
                    ? "Opening conversation..."
                    : "Contact Landlord"}
                </button>

                {contactError && (
                  <p className="mt-3 text-sm font-medium text-red-600">
                    {contactError}
                  </p>
                )}
              </div>
            )}

            <div className="mt-9">
              <Link
                to="/properties"
                className="inline-block rounded-xl bg-[#173F35] px-7 py-3 font-semibold text-white transition hover:bg-[#315E4B]"
              >
                Explore More Properties
              </Link>
            </div>
          </div>
        </div>

        <footer className="mt-12 border-t border-[#E1E4D9] pt-6 text-center text-sm text-[#879087]">
          Â© {new Date().getFullYear()} Smart Rent. All rights reserved.
        </footer>
      </div>
    </section>
  );
}
