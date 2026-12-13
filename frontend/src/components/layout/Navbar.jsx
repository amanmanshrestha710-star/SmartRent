import { useState } from "react";
import { Link } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";

const links = [
  { label: "Properties", href: "/#properties" },
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-brand-800">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-700 text-sm text-white">SR</span>
          Smart Rent
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="text-slate-600 hover:text-brand-800">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Button as={Link} to="/login" variant="ghost">Log in</Button>
          <Button as={Link} to="/register">Register</Button>
        </div>
        <button
          type="button"
          className="min-h-11 rounded-lg px-4 font-semibold text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>
      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-slate-700 hover:bg-slate-100">
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              <Button as={Link} to="/login" variant="outline">Log in</Button>
              <Button as={Link} to="/register">Register</Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
