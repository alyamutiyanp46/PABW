import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { btnPrimary, cardClass, errorBox, inputClass, labelClass } from "../styles";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      navigate("/login", {
        state: { message: "Registrasi berhasil. Silakan login dengan akun Anda." },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`${cardClass} max-w-md mx-auto my-10 p-6 sm:p-8`}>
      <h1 className="text-2xl font-bold text-center text-gray-900 mb-6">
        Buat Akun Baru
      </h1>

      {error && (
        <div className={errorBox}>
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelClass}>Nama Lengkap</label>
          <input id="name" name="name" type="text" value={form.name}
            onChange={handleChange} className={inputClass} required />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Alamat Email</label>
          <input id="email" name="email" type="email" value={form.email}
            onChange={handleChange} className={inputClass} required />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Kata Sandi (Min. 8 Karakter)</label>
          <input id="password" name="password" type="password" minLength={8}
            value={form.password} onChange={handleChange} className={inputClass} required />
        </div>
        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
          {submitting ? "Mendaftarkan akun..." : "Daftar sekarang"}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-gray-500">
        Sudah memiliki akun?{" "}
        <Link to="/login" className="font-medium text-primary-600 hover:underline">
          Login di sini
        </Link>
      </p>
    </section>
  );
}
