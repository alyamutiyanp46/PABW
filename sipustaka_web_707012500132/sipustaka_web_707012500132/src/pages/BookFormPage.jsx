import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, coverSrc } from "../api/client";
import { btnPrimary, cardClass, errorBox, inputClass, labelClass } from "../styles";

// Sama dengan aturan mimes:jpg,jpeg,png dan max:2048 pada Form Request Laravel
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];
const MAX_COVER_SIZE = 2 * 1024 * 1024;

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "",
  });
  const [cover, setCover] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    async function loadBook() {
      try {
        const res = await apiRequest(`/books/${id}`);
        const data = res?.data ?? res;
        setForm({
          judul: data.judul ?? "",
          penulis: data.penulis ?? "",
          penerbit: data.penerbit ?? "",
          tahun_terbit: data.tahun_terbit ?? "",
          stok: data.stok ?? "",
        });
        // Sampul lama ditampilkan dari endpoint GET /books/{id}/cover
        if (data.cover_url) setPreview(coverSrc(data));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id, isEdit]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleCoverChange(event) {
    const selected = event.target.files[0] || null;
    setError("");

    if (selected) {
      if (!ACCEPTED_TYPES.includes(selected.type)) {
        setError("Format sampul harus jpg, jpeg, atau png.");
        event.target.value = "";
        setCover(null);
        return;
      }
      if (selected.size > MAX_COVER_SIZE) {
        setError("Ukuran sampul maksimal 2 MB.");
        event.target.value = "";
        setCover(null);
        return;
      }
      setPreview(URL.createObjectURL(selected));
    }
    setCover(selected);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    // Data dikirim sebagai multipart/form-data agar dapat membawa sampul
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== "") formData.append(key, value);
    });
    if (cover) formData.append("cover", cover);
    // Method spoofing: PHP hanya membaca file pada request POST
    if (isEdit) formData.append("_method", "PATCH");

    try {
      const res = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      const saved = res?.data ?? res;
      navigate(`/books/${saved?.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="py-16 text-center text-gray-500">Memuat form...</p>;
  }

  return (
    <section className={`${cardClass} max-w-2xl mx-auto my-6 p-6 sm:p-8`}>
      <Link
        to={isEdit ? `/books/${id}` : "/"}
        className="text-sm text-gray-500 hover:text-primary-600"
      >
        ← Batal & Kembali
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold text-gray-900">
        {isEdit ? "Edit Buku" : "Tambah Buku Baru"}
      </h1>

      {error && (
        <div className={errorBox}>
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="judul" className={labelClass}>Judul Buku</label>
          <input id="judul" name="judul" value={form.judul} onChange={handleChange}
            className={inputClass} required />
        </div>
        <div>
          <label htmlFor="penulis" className={labelClass}>Penulis</label>
          <input id="penulis" name="penulis" value={form.penulis} onChange={handleChange}
            className={inputClass} required />
        </div>
        <div>
          <label htmlFor="penerbit" className={labelClass}>Penerbit</label>
          <input id="penerbit" name="penerbit" value={form.penerbit}
            onChange={handleChange} className={inputClass} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="tahun_terbit" className={labelClass}>Tahun Terbit</label>
            <input id="tahun_terbit" name="tahun_terbit" type="number" value={form.tahun_terbit}
              onChange={handleChange} className={inputClass} required />
          </div>
          <div>
            <label htmlFor="stok" className={labelClass}>Stok</label>
            <input id="stok" name="stok" type="number" min="0" value={form.stok}
              onChange={handleChange} className={inputClass} required />
          </div>
        </div>
        <div>
          <label htmlFor="cover" className={labelClass}>
            Sampul (opsional, jpg/jpeg/png, maks. 2 MB)
          </label>
          <input id="cover" name="cover" type="file" accept=".jpg,.jpeg,.png"
            onChange={handleCoverChange} className={inputClass} />
          {preview && (
            <img
              src={preview}
              alt="Pratinjau sampul"
              className="mt-3 max-h-60 rounded-lg border border-gray-200"
            />
          )}
        </div>
        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full py-3`}>
          {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Buku"}
        </button>
      </form>
    </section>
  );
}
