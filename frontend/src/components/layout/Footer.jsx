import { Link } from "react-router-dom";
import Container from "./Container";

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <Container className="grid gap-8 py-10 md:grid-cols-3">
        <div>
          <div className="text-xl font-bold text-white">Smart Rent</div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
            A simple rental property management system for finding homes and managing listings.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-white">Explore</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link to="/" className="hover:text-white">Home</Link>
            <Link to="/login" className="hover:text-white">Login</Link>
            <Link to="/register" className="hover:text-white">Register</Link>
          </div>
        </div>
        <div>
          <h2 className="font-semibold text-white">Information</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link to="/terms" className="hover:text-white">Terms and Conditions</Link>
            <a href="mailto:contact@smartrent.example" className="hover:text-white">contact@smartrent.example</a>
          </div>
        </div>
        <p className="border-t border-slate-800 pt-6 text-sm md:col-span-3">
          © {new Date().getFullYear()} Smart Rent. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
