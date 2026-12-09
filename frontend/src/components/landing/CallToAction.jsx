import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="py-12 md:py-16">
      <Container>
        <div className="rounded-3xl bg-brand-800 px-6 py-10 text-center text-white sm:px-10">
          <h2 className="text-3xl font-bold">Ready to find a better rental?</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">Create an account to begin building your rental search.</p>
          <div className="mt-7 flex justify-center gap-3">
            <Button as={Link} to="/register" variant="light">Create account</Button>
            <Button as={Link} to="/login" variant="outline" className="border-white text-white hover:bg-white/10">Login</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
