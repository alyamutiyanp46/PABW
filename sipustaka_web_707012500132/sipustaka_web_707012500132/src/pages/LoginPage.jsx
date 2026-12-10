import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { btnPrimary, cardClass, errorBox, inputClass, labelClass, successBox } from "../styles";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      login(data.access_token, data.user);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`${cardClass} max-w-md mx-auto my-10 p-6 sm:p-8`}>
      <h1 className="text-2xl font-bold text-center text-gray-900 mb-6">
        Login ke Akun Anda
      </h1>

      {location.state?.message && (
        <div className={successBox}>{location.state.message}</div>
      )}
      {error && (
        <div className={errorBox}>
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className={labelClass}>Alamat Email</label>
          <input id="email" name="email" type="email" value={form.email}
            onChange={handleChange} className={inputClass} required />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Kata Sandi</label>
          <input id="password" name="password" type="password" minLength={8}
            value={form.password} onChange={handleChange} className={inputClass} required />
        </div>
        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
          {submitting ? "Memeriksa kredensial..." : "Masuk sekarang"}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-gray-500">
        Belum memiliki akun?{" "}
        <Link to="/register" className="font-medium text-primary-600 hover:underline">
          Daftar di sini
        </Link>
      </p>
    </section>
  );
}
