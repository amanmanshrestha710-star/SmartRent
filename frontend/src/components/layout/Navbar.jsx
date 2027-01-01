
import API_URL from "../../api/api";

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const links = [
  { label: "Home", href: "/" },
  { label: "Properties", href: "/properties" },
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" },
];

function BookmarkIcon() {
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
      <path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.75L6 21V4.75Z" />
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  const navigate = useNavigate();
  const location = useLocation();

  const isLoggedIn = Boolean(
    localStorage.getItem("token") ||
    sessionStorage.getItem("token")
  );

  // Get the current user's role
  useEffect(() => {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (!token) {
      setUserRole("");
      setUnreadCount(0);
      return;
    }

    let cancelled = false;

    const fetchUserRole = async () => {
      try {
        const response = await fetch(
          `${API_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to get user role");
        }

        const data = await response.json();

        if (!cancelled) {
          setUserRole(data.user?.role || "");
        }
      } catch (error) {
        if (!cancelled) {
          setUserRole("");
        }
      }
    };

    fetchUserRole();

    return () => {
      cancelled = true;
    };
  }, [location.pathname, isLoggedIn]);

  // Fetch unread message count
  useEffect(() => {
    if (
      !isLoggedIn ||
      !["tenant", "landlord"].includes(userRole)
    ) {
      setUnreadCount(0);
      return;
    }

    let cancelled = false;

    const fetchUnreadMessages = async () => {
      try {
        const token =
          localStorage.getItem("token") ||
          sessionStorage.getItem("token");

        if (!token) {
          setUnreadCount(0);
          return;
        }

        const response = await fetch(
          `${API_URL}/messages`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch unread messages.");
        }

        const data = await response.json();

        const conversations =
          data.data || data.conversations || [];

        const totalUnread = conversations.reduce(
          (total, conversation) =>
            total + Number(conversation.unread_count || 0),
          0
        );

        if (!cancelled) {
          setUnreadCount(totalUnread);
        }
      } catch (error) {
        console.error(
          "Unable to fetch unread message count:",
          error
        );
      }
    };

    fetchUnreadMessages();

    // Check for new messages every 10 seconds
    const interval = setInterval(fetchUnreadMessages, 10000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isLoggedIn, userRole, location.pathname]);

  // Scroll to page sections
  useEffect(() => {
    if (location.hash) {
      const sectionId = location.hash.substring(1);

      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [location.pathname, location.hash]);

  // Redirect users according to their role
  const dashboardLink =
    userRole === "admin" ? "/admin" : "/dashboard";

  const closeMenu = () => setOpen(false);

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    setUserRole("");
    setUnreadCount(0);
    setOpen(false);
    navigate("/login", { replace: true });
  };

  const linkClass =
    "text-sm font-medium text-[#315E4B] transition hover:text-[#173F35]";

  const loginClass =
    "rounded-xl px-5 py-2.5 text-sm font-semibold text-[#315E4B] transition hover:bg-[#E5EBDD]";

  const registerClass =
    "rounded-xl bg-[#173F35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315E4B]";

  // Messages link with unread badge
  const MessagesLink = ({ mobile = false }) => (
    <Link
      to="/messages"
      onClick={mobile ? closeMenu : undefined}
      className={`${linkClass} flex items-center gap-2`}
    >
      Messages

      {unreadCount > 0 && (
        <span className="flex min-w-5 h-5 items-center justify-center rounded-full bg-[#173F35] px-1.5 text-xs font-bold text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[#E4E7DC] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">

        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-3 text-xl font-bold text-[#173F35]"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#173F35] text-sm text-white">
            SR
          </span>
          Smart Rent
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={linkClass}
            >
              {link.label}
            </Link>
          ))}

          {isLoggedIn && (
            <Link
              to="/favourites"
              className={`${linkClass} flex items-center gap-2`}
            >
              <BookmarkIcon />
              My Favourites
            </Link>
          )}

          {isLoggedIn &&
            ["tenant", "landlord"].includes(userRole) && (
              <MessagesLink />
            )}
        </nav>

        {/* Desktop account buttons */}
        <div className="hidden items-center gap-3 lg:flex">
          {isLoggedIn ? (
            <>
              <Link to={dashboardLink} className={loginClass}>
                Dashboard
              </Link>

              <Link to="/profile" className={loginClass}>
                My Profile
              </Link>

              <button onClick={logout} className={registerClass}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={loginClass}>
                Log in
              </Link>

              <Link to="/register" className={registerClass}>
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="rounded-lg border border-[#DDE3D8] px-4 py-2 text-sm font-semibold text-[#173F35] lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile navigation */}
      {open && (
        <div className="border-t border-[#E4E7DC] bg-white px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={closeMenu}
                className={linkClass}
              >
                {link.label}
              </Link>
            ))}

            {isLoggedIn && (
              <Link
                to="/favourites"
                onClick={closeMenu}
                className={`${linkClass} flex items-center gap-2`}
              >
                <BookmarkIcon />
                My Favourites
              </Link>
            )}

            {isLoggedIn &&
              ["tenant", "landlord"].includes(userRole) && (
                <MessagesLink mobile />
              )}

            <div className="flex flex-wrap gap-3 border-t border-[#E4E7DC] pt-4">
              {isLoggedIn ? (
                <>
                  <Link
                    to={dashboardLink}
                    onClick={closeMenu}
                    className={loginClass}
                  >
                    Dashboard
                  </Link>

                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className={loginClass}
                  >
                    My Profile
                  </Link>

                  <button onClick={logout} className={registerClass}>
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className={loginClass}
                  >
                    Log in
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className={registerClass}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
