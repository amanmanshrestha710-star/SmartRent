import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="text-7xl font-bold text-brand-700">404</p>
        <h1 className="mt-4 text-3xl font-bold">Page not found</h1>
        <p className="mt-3 text-slate-600">The page you requested does not exist on Smart Rent.</p>
        <Button as={Link} to="/" className="mt-6">Return home</Button>
      </div>
    </Container>
  );
}
