import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, coverSrc } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { btnDanger, btnOutline, btnPrimary, cardClass, errorBox, successBox } from "../styles";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setBook(data?.data ?? data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id]);

  async function handleBorrow() {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(id),
          tanggal_pinjam: new Date().toISOString().slice(0, 10),
          tanggal_kembali: null,
          status: "Dipinjam",
        }),
      });
      setMessage("Buku berhasil dipinjam. Lihat di halaman Peminjaman Saya.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Hapus buku ini beserta sampulnya?")) return;
    setError("");
    setBusy(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="py-16 text-center text-gray-500">Memuat buku...</p>;
  }

  if (!book) {
    return (
      <div className={`${cardClass} max-w-2xl mx-auto my-12 p-8 text-center`}>
        <div className={errorBox}>{error || "Buku tidak ditemukan"}</div>
        <Link to="/" className="text-primary-600 hover:underline font-medium">
          ← Kembali ke daftar buku
        </Link>
      </div>
    );
  }

  return (
    <section className={`${cardClass} max-w-4xl mx-auto p-6 sm:p-8`}>
      <Link to="/" className="text-sm text-gray-500 hover:text-primary-600">
        ← Kembali ke Semua Buku
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1 bg-gray-100 rounded-lg overflow-hidden min-h-48 flex items-center justify-center">
          {book.cover_url ? (
            <img
              src={coverSrc(book)}
              alt={`Sampul ${book.judul}`}
              className="w-full object-cover"
            />
          ) : (
            <span className="text-sm text-gray-400">Tanpa sampul</span>
          )}
        </div>

        <div className="md:col-span-2">
          <h1 className="text-3xl font-extrabold text-gray-900">{book.judul}</h1>
          <dl className="mt-4 space-y-1 text-gray-700">
            <div><dt className="inline font-semibold">Penulis: </dt><dd className="inline">{book.penulis}</dd></div>
            <div><dt className="inline font-semibold">Penerbit: </dt><dd className="inline">{book.penerbit}</dd></div>
            <div><dt className="inline font-semibold">Tahun terbit: </dt><dd className="inline">{book.tahun_terbit}</dd></div>
            <div><dt className="inline font-semibold">Stok: </dt><dd className="inline">{book.stok}</dd></div>
          </dl>

          {error && <div className={`${errorBox} mt-4`}>{error}</div>}
          {message && <div className={`${successBox} mt-4`}>{message}</div>}

          {token && (
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={handleBorrow} disabled={busy} className={btnPrimary}>
                Pinjam Buku
              </button>
              <Link to={`/books/${id}/edit`} className={btnOutline}>
                Edit Buku
              </Link>
              <button onClick={handleDelete} disabled={busy} className={btnDanger}>
                Hapus Buku
              </button>
            </div>
          )}
          {!token && (
            <p className="mt-6 text-sm text-gray-500">
              <Link to="/login" className="text-primary-600 hover:underline">Login</Link>{" "}
              untuk meminjam atau mengelola buku.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
