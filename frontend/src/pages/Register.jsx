
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { validateRegister } from "../utils/validators";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    terms: false
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    const { name, value, checked, type } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const submit = async (event) => {
    event.preventDefault();

    const validation = validateRegister(form);
    setErrors(validation);
    setMessage("");

    if (Object.keys(validation).length > 0) {
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            phone: form.phone,
            password: form.password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessageType("success");
      setMessage("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join Smart Rent and start managing your rental journey."
      footer={
        <>
          <Link
            to="/"
            className="font-semibold text-brand-800 hover:underline"
          >
            Back to home
          </Link>
          {" · "}Already registered?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-800 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      {message && (
        <div className="mb-4">
          <Alert type={messageType}>{message}</Alert>
        </div>
      )}

      <form onSubmit={submit} noValidate className="space-y-4">
        <Input
          label="Full name"
          id="name"
          name="name"
          value={form.name}
          onChange={update}
          placeholder="Your full name"
          error={errors.name}
        />

        <Input
          label="Email"
          id="register-email"
          name="email"
          type="email"
          value={form.email}
          onChange={update}
          placeholder="you@example.com"
          error={errors.email}
        />

        <Input
          label="Phone number"
          id="phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={update}
          placeholder="+977 9800000000"
          error={errors.phone}
        />

        <PasswordInput
          label="Password"
          id="register-password"
          name="password"
          value={form.password}
          onChange={update}
          placeholder="At least 8 characters"
          error={errors.password}
        />

        <PasswordInput
          label="Confirm password"
          id="confirmPassword"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={update}
          placeholder="Repeat your password"
          error={errors.confirmPassword}
        />

        <div>
          <label className="flex items-start gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              name="terms"
              checked={form.terms}
              onChange={update}
              className="mt-0.5 h-4 w-4 accent-brand-700"
            />
            <span>
              I agree to the{" "}
              <Link
                to="/terms"
                className="font-semibold text-brand-800 hover:underline"
              >
                Terms and Conditions
              </Link>.
            </span>
          </label>

          {errors.terms && (
            <p className="mt-1 text-sm text-red-600">
              {errors.terms}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full">
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
