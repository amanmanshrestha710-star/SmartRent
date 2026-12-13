import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <section className="overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 text-white">
      <Container className="grid items-center gap-10 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-brand-100">Rental management made simple</p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Find your next home with confidence.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-brand-50">
            Discover quality rental properties, compare locations and prices, and manage your rental journey in one organized place.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button as={Link} to="/register" variant="light">Find a rental</Button>
            <Button as="a" href="#properties" variant="outline" className="border-white text-white hover:bg-white/10">Explore properties</Button>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 rounded-[2rem] bg-white/10 blur-xl" />
          <img
            className="relative h-[320px] w-full rounded-[1.5rem] object-cover shadow-2xl sm:h-[420px]"
            src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=85"
            alt="Modern rental apartment living room"
          />
        </div>
      </Container>
    </section>
  );
}
