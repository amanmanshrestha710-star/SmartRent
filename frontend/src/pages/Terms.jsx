import { Link } from "react-router-dom";
import Container from "../components/layout/Container";

const sections = [
  ["Introduction", "These Terms and Conditions explain the rules for using Smart Rent. By accessing the platform, you agree to follow these terms."],
  ["Acceptance of Terms", "You accept these terms when you create an account or use the Smart Rent website."],
  ["User Responsibilities", "Users must provide accurate information, protect account credentials and use the platform responsibly."],
  ["Account Registration", "Registration information must be complete and correct. You are responsible for activity performed through your account."],
  ["Property Listings", "Property owners must have authority to publish listings and must describe available properties honestly."],
  ["Accuracy of Information", "Listing details may change. Users should verify prices, availability and property conditions before making decisions."],
  ["Privacy and Data Protection", "Personal information should be used only to provide and improve platform services. Do not share another user's private information."],
  ["Prohibited Activities", "Fraud, misuse, unauthorized access, misleading listings, harassment and attempts to damage the platform are prohibited."],
  ["Limitation of Liability", "Smart Rent provides listing tools and is not responsible for decisions or agreements made between users outside the service."],
  ["Changes to Terms", "These terms may be updated as the platform develops. Continued use after an update means acceptance of the revised terms."],
  ["Contact Information", "For questions, contact the Smart Rent team at contact@smartrent.example."]
];

export default function Terms() {
  return (
    <section className="bg-slate-50 py-10 md:py-14">
      <Container>
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex flex-wrap gap-3 text-sm">
            <Link to="/" className="font-semibold text-brand-800 hover:underline">Home</Link>
            <Link to="/login" className="font-semibold text-brand-800 hover:underline">Login</Link>
            <Link to="/register" className="font-semibold text-brand-800 hover:underline">Register</Link>
          </div>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <p className="font-bold uppercase tracking-widest text-brand-700">Legal</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">Terms and Conditions</h1>
            <p className="mt-4 text-slate-600">Last updated: December 2026</p>
            <div className="mt-8 space-y-8">
              {sections.map(([title, text], index) => (
                <section key={title}>
                  <h2 className="text-xl font-bold text-slate-900">{index + 1}. {title}</h2>
                  <p className="mt-2 leading-7 text-slate-600">{text}</p>
                </section>
              ))}
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}
