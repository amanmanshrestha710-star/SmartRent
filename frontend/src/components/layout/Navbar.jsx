
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";

const links = [
  { label: "Home", href: "/" },
  { label: "Properties", href: "/properties" },
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Scroll to the requested homepage section after navigation.
  useEffect(() => {
  if (location.hash) {
    const sectionId = location.hash.substring(1);

    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  } else {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }
}, [location.pathname, location.hash]);

  const isLoggedIn = Boolean(
    localStorage.getItem("token") ||
    sessionStorage.getItem("token")
  );

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    setOpen(false);
    navigate("/login", { replace: true });
  };

  const handleNavigation = () => {
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          onClick={handleNavigation}
          className="flex items-center gap-2 text-xl font-bold text-brand-800"
        >
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-700 text-sm text-white">
            SR
          </span>
          Smart Rent
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="text-slate-600 transition-colors hover:text-brand-800"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          {isLoggedIn ? (
            <>
              <Button as={Link} to="/dashboard" variant="ghost">
                Dashboard
              </Button>

              <Button onClick={logout} variant="outline">
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                Log in
              </Button>

              <Button as={Link} to="/register">
                Register
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="min-h-11 rounded-lg px-4 font-semibold text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {/* Mobile Navigation */}
      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={handleNavigation}
                className="rounded-lg px-3 py-3 text-slate-700 hover:bg-slate-100"
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-2 flex flex-col gap-2">
              {isLoggedIn ? (
                <>
                  <Button
                    as={Link}
                    to="/dashboard"
                    onClick={handleNavigation}
                    variant="outline"
                  >
                    Dashboard
                  </Button>

                  <Button onClick={logout}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={handleNavigation}
                  >
                    Log in
                  </Button>

                  <Button
                    as={Link}
                    to="/register"
                    onClick={handleNavigation}
                  >
                    Register
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
