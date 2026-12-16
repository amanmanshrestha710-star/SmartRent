
import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <section className="overflow-hidden bg-[#173F35] text-[#F7F5ED]">
      <Container className="grid items-center gap-12 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
        <div className="relative z-10">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-[#C5D6C8]">
            Rental management made simple
          </p>

          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Find your next home with confidence.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-[#E5EBDD]">
            Discover quality rental properties, compare locations and prices,
            and manage your rental journey in one organized place.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Button
              as={Link}
              to="/register"
              variant="light"
              className="!bg-[#F7F5ED] !text-[#173F35] hover:!bg-[#E5EBDD]"
            >
              Find a rental
            </Button>

            <Button
              as="a"
              href="#properties"
              variant="outline"
              className="!border-[#E5EBDD] !text-[#F7F5ED] hover:!bg-white/10"
            >
              Explore properties
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap gap-8 border-t border-white/20 pt-6">
            <div>
              <p className="text-2xl font-bold text-white">Easy</p>
              <p className="mt-1 text-sm text-[#C5D6C8]">Property discovery</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-white">Simple</p>
              <p className="mt-1 text-sm text-[#C5D6C8]">Rental management</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-white">Secure</p>
              <p className="mt-1 text-sm text-[#C5D6C8]">User accounts</p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-5 rounded-[2rem] bg-[#A8BDAA]/20 blur-2xl" />

          <div className="relative rounded-[2rem] border border-white/20 bg-white/10 p-3 shadow-2xl">
            <img
              className="h-[320px] w-full rounded-[1.5rem] object-cover sm:h-[440px]"
              src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=85"
              alt="Modern rental apartment living room"
            />

            <div className="absolute bottom-7 left-7 right-7 rounded-2xl bg-[#F7F5ED]/95 p-4 text-[#173F35] shadow-lg sm:left-8 sm:right-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#557665]">
                Your next chapter starts here
              </p>
              <p className="mt-1 text-lg font-bold">
                Find a place to call home.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
