
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
import HowItWorks from "../components/landing/HowItWorks";
import CallToAction from "../components/landing/CallToAction";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const properties = [
  {
    title: "Lakeview Apartment",
    location: "Kathmandu, Nepal",
    price: "Rs. 32,000 / month",
    details: "2 beds · 2 baths",
    image:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=85"
  },
  {
    title: "Modern Family Villa",
    location: "Pokhara, Nepal",
    price: "Rs. 48,000 / month",
    details: "3 beds · 3 baths",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85"
  },
  {
    title: "City Centre Studio",
    location: "Lalitpur, Nepal",
    price: "Rs. 24,500 / month",
    details: "1 bed · 1 bath",
    image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=85"
  }
];

export default function Home() {
  return (
    <main className="bg-[#F7F5ED] text-[#243B32]">

      {/* Hero section */}
      <Hero />

      {/* Property search */}
      <section
        id="properties"
        className="border-b border-[#E3E8DE] bg-[#F7F5ED] py-10"
      >
        <Container>
          <div className="mb-5 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#557665]">
              Find your next home
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#173F35]">
              Search rental properties
            </h2>
          </div>

          <form
            className="grid gap-3 rounded-2xl border border-[#E0E6DB] bg-white p-5 shadow-sm md:grid-cols-[1fr_1fr_1fr_auto]"
            onSubmit={(event) => event.preventDefault()}
          >
            <input
              className="min-h-12 rounded-xl border border-[#DCE4D9] bg-[#FAFAF6] px-4 text-[#243B32] outline-none transition focus:border-[#315E4B] focus:ring-2 focus:ring-[#315E4B]/10"
              placeholder="Enter location"
              aria-label="Location"
            />

            <select
              className="min-h-12 rounded-xl border border-[#DCE4D9] bg-[#FAFAF6] px-4 text-[#243B32] outline-none focus:border-[#315E4B]"
              aria-label="Property type"
            >
              <option>Property type</option>
              <option>Apartment</option>
              <option>House</option>
              <option>Studio</option>
            </select>

            <select
              className="min-h-12 rounded-xl border border-[#DCE4D9] bg-[#FAFAF6] px-4 text-[#243B32] outline-none focus:border-[#315E4B]"
              aria-label="Price range"
            >
              <option>Price range</option>
              <option>Under Rs. 25,000</option>
              <option>Rs. 25,000 - 40,000</option>
              <option>Above Rs. 40,000</option>
            </select>

            <Button type="button" className="!rounded-xl !bg-[#173F35] !text-white hover:!bg-[#245544]">
              Search
            </Button>
          </form>
        </Container>
      </section>

      {/* About Smart Rent */}
      <section className="bg-[#F7F5ED] py-16 md:py-24">
        <Container className="grid items-center gap-12 md:grid-cols-2">

          <div className="relative">
            <img
              className="h-[360px] w-full rounded-[2rem] object-cover shadow-lg md:h-[430px]"
              src="https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=1000&q=85"
              alt="Comfortable furnished rental home"
            />

            <div className="absolute bottom-5 left-5 rounded-2xl bg-[#173F35] px-5 py-4 text-white shadow-lg">
              <p className="text-sm text-[#DCE8D9]">
                Your home search
              </p>
              <p className="text-lg font-bold">
                Made simpler.
              </p>
            </div>
          </div>

          <div>
            <p className="font-bold uppercase tracking-[0.2em] text-[#557665]">
              About Smart Rent
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-[#173F35] sm:text-4xl">
              A clearer way to manage rental properties
            </h2>

            <p className="mt-6 leading-8 text-[#65736A]">
              Smart Rent brings property discovery and rental management
              together. It helps tenants understand available listings while
              giving owners a focused system for keeping property information
              accurate.
            </p>

            <Button
              as={Link}
              to="/register"
              className="mt-7 !rounded-xl !bg-[#173F35] !px-7 !py-3 !text-white hover:!bg-[#245544]"
            >
              Get started
            </Button>
          </div>

        </Container>
      </section>

      {/* Features */}
      <div className="bg-white">
        <Features />
      </div>

      {/* How it works */}
      <div className="bg-[#EAF0E7]">
        <HowItWorks />
      </div>

      {/* Featured properties */}
      <section className="bg-[#F7F5ED] py-16 md:py-24">
        <Container>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-bold uppercase tracking-[0.2em] text-[#557665]">
                Featured rentals
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#173F35] sm:text-4xl">
                Find a place to call home
              </h2>

              <p className="mt-3 max-w-xl text-[#65736A]">
                Explore some of our featured rental properties.
              </p>
            </div>

            <span className="rounded-full bg-[#E5EBDD] px-5 py-2 text-sm font-semibold text-[#315E4B]">
              Sample listings
            </span>
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-3">
            {properties.map((property) => (
              <Card
                key={property.title}
                className="group overflow-hidden !rounded-2xl !border !border-[#E4E8DF] !bg-white !shadow-sm transition duration-300 hover:-translate-y-1 hover:!shadow-xl"
              >
                <div className="overflow-hidden">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="h-60 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-6">
                  <p className="text-sm font-medium text-[#718076]">
                    {property.location}
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-[#173F35]">
                    {property.title}
                  </h3>

                  <p className="mt-3 text-sm text-[#65736A]">
                    {property.details}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E8ECE5] pt-4">
                    <p className="font-bold text-[#315E4B]">
                      {property.price}
                    </p>

                    <span className="text-sm font-semibold text-[#557665]">
                      For rent
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>

        </Container>
      </section>

      {/* Final call to action */}
      <div className="bg-[#173F35]">
        <CallToAction />
      </div>

    </main>
  );
}
