import Container from "../layout/Container";

const steps = [
  ["1", "Search properties", "Explore rentals and choose the location and features that fit your needs."],
  ["2", "Review details", "Compare prices, bedrooms and property descriptions."],
  ["3", "Arrange the next step", "Contact the property manager and plan a viewing."]
];

export default function HowItWorks() {
  return (
    <section id="how" className="bg-slate-50 py-16 md:py-20">
      <Container>
        <div className="text-center">
          <p className="font-bold uppercase tracking-widest text-brand-700">How it works</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Three simple steps</h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map(([number, title, description]) => (
            <article key={number} className="relative rounded-2xl bg-white p-6 ring-1 ring-slate-200">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-brand-700 text-lg font-bold text-white">{number}</div>
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
