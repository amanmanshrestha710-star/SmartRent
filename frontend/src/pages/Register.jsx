import API_URL from "../api/api";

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

  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState("");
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

  const handlePictureChange = (event) => {
    const file = event.target.files?.[0];

    setProfilePicture(null);
    setPreview("");
    setErrors((current) => ({ ...current, profilePicture: "" }));

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setErrors((current) => ({
        ...current,
        profilePicture: "Choose a JPG, PNG or WEBP image."
      }));
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((current) => ({
        ...current,
        profilePicture: "Image must not exceed 5 MB."
      }));
      event.target.value = "";
      return;
    }

    setProfilePicture(file);
    setPreview(URL.createObjectURL(file));
  };

  const submit = async (event) => {
    event.preventDefault();

    const validation = validateRegister(form);

    if (!profilePicture) {
      validation.profilePicture = "Profile picture is required.";
    }

    setErrors(validation);
    setMessage("");

    if (Object.keys(validation).length > 0) return;

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("phone", form.phone);
      formData.append("password", form.password);
      formData.append("profilePicture", profilePicture);

      const response = await fetch(
        `${API_URL}/auth/register`,
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessageType("success");
      setMessage("Registration successful! Redirecting to login...");

      setTimeout(() => navigate("/login"), 1500);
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
          <Link to="/" className="font-semibold text-brand-800 hover:underline">
            Back to home
          </Link>
          {" · "}Already registered?{" "}
          <Link to="/login" className="font-semibold text-brand-800 hover:underline">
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

        <div className="space-y-2">
          <label htmlFor="profilePicture" className="text-sm font-medium text-slate-700">
            Profile picture <span className="text-red-600">*</span>
          </label>

          <input
            id="profilePicture"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePictureChange}
            className="block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#E5EBDD] file:px-3 file:py-2 file:font-medium file:text-[#173F35]"
          />

          <p className="text-xs text-slate-500">
            JPG, PNG or WEBP. Maximum size: 5 MB.
          </p>

          {errors.profilePicture && (
            <p className="text-sm text-red-600">{errors.profilePicture}</p>
          )}

          {preview && (
            <div className="flex items-center gap-3 rounded-lg bg-[#F7F5ED] p-3">
              <img
                src={preview}
                alt="Selected profile preview"
                className="h-16 w-16 rounded-full border border-[#E5EBDD] object-cover"
              />
              <span className="text-sm text-[#173F35]">
                Profile picture selected
              </span>
            </div>
          )}
        </div>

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
              <Link to="/terms" className="font-semibold text-brand-800 hover:underline">
                Terms and Conditions
              </Link>.
            </span>
          </label>

          {errors.terms && (
            <p className="mt-1 text-sm text-red-600">{errors.terms}</p>
          )}
        </div>

        <Button type="submit" className="w-full">
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
