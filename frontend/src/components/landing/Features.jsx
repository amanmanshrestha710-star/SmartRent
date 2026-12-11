import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  { icon: "⌂", title: "Property discovery", description: "Browse available homes by location, price and bedroom count." },
  { icon: "✓", title: "Verified details", description: "Review clear listing information before arranging a visit." },
  { icon: "◎", title: "Simple management", description: "Keep property information and availability organized." },
  { icon: "↗", title: "Easy communication", description: "Move from discovering a property to making an enquiry quickly." }
];

export default function Features() {
  return (
    <section id="features" className="py-16 md:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-bold uppercase tracking-widest text-brand-700">Smart Rent features</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Everything needed for a smoother rental search</h2>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
        </div>
      </Container>
    </section>
  );
}
