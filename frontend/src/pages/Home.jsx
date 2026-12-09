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
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=85"
  },
  {
    title: "Modern Family Villa",
    location: "Pokhara, Nepal",
    price: "Rs. 48,000 / month",
    details: "3 beds · 3 baths",
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85"
  },
  {
    title: "City Centre Studio",
    location: "Lalitpur, Nepal",
    price: "Rs. 24,500 / month",
    details: "1 bed · 1 bath",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=85"
  }
];

export default function Home() {
  return (
    <>
      <Hero />

      <section id="properties" className="border-b border-slate-200 bg-white py-8">
        <Container>
          <form className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[1fr_1fr_1fr_auto]" onSubmit={(event) => event.preventDefault()}>
            <input className="min-h-11 rounded-lg border border-slate-300 bg-white px-4" placeholder="Location" aria-label="Location" />
            <select className="min-h-11 rounded-lg border border-slate-300 bg-white px-4" aria-label="Property type">
              <option>Property type</option>
              <option>Apartment</option>
              <option>House</option>
              <option>Studio</option>
            </select>
            <select className="min-h-11 rounded-lg border border-slate-300 bg-white px-4" aria-label="Price range">
              <option>Price range</option>
              <option>Under Rs. 25,000</option>
              <option>Rs. 25,000 - 40,000</option>
              <option>Above Rs. 40,000</option>
            </select>
            <Button type="button">Search</Button>
          </form>
        </Container>
      </section>

      <section className="py-16 md:py-20">
        <Container className="grid items-center gap-10 md:grid-cols-2">
          <img
            className="h-[360px] w-full rounded-3xl object-cover"
            src="https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=1000&q=85"
            alt="Comfortable furnished rental home"
          />
          <div>
            <p className="font-bold uppercase tracking-widest text-brand-700">About Smart Rent</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">A clearer way to manage rental properties</h2>
            <p className="mt-5 leading-8 text-slate-600">
              Smart Rent brings property discovery and rental management together. It helps tenants understand
              available listings while giving owners a focused system for keeping property information accurate.
            </p>
            <Button as={Link} to="/register" className="mt-6">Get started</Button>
          </div>
        </Container>
      </section>

      <Features />
      <HowItWorks />

      <section className="py-16 md:py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-bold uppercase tracking-widest text-brand-700">Featured rentals</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Popular properties</h2>
            </div>
            <span className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-800">Sample listings</span>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {properties.map((property) => (
              <Card key={property.title} className="overflow-hidden">
                <img src={property.image} alt={property.title} className="h-56 w-full object-cover" />
                <div className="p-5">
                  <p className="text-sm text-slate-500">{property.location}</p>
                  <h3 className="mt-1 text-xl font-bold">{property.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{property.details}</p>
                  <p className="mt-4 font-bold text-brand-800">{property.price}</p>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <CallToAction />
    </>
  );
}
