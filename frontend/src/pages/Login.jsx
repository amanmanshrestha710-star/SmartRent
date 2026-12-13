import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { validateLogin } from "../utils/validators";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "", remember: false });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const update = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const submit = (event) => {
    event.preventDefault();
    const validation = validateLogin(form);
    setErrors(validation);
    if (Object.keys(validation).length === 0) {
      setMessage("Login validation passed. Backend authentication is not connected yet.");
    } else {
      setMessage("");
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your Smart Rent account."
      footer={<><Link to="/" className="font-semibold text-brand-800 hover:underline">Back to home</Link>{" · "}New to Smart Rent? <Link to="/register" className="font-semibold text-brand-800 hover:underline">Create account</Link></>}
    >
      {message && <div className="mb-4"><Alert type="success">{message}</Alert></div>}
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input label="Email" id="email" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" error={errors.email} />
        <PasswordInput label="Password" id="password" name="password" value={form.password} onChange={update} placeholder="Enter your password" error={errors.password} />
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" name="remember" checked={form.remember} onChange={update} className="h-4 w-4 accent-brand-700" />
          Remember me
        </label>
        <Button type="submit" className="w-full">Log in</Button>
      </form>
    </AuthCard>
  );
}
