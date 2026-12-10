import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, coverSrc, toList } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { btnPrimary, errorBox } from "../styles";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const data = await apiRequest("/books");
        setBooks(toList(data));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  return (
    <section className="bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-16 lg:px-6">
        <div className="mx-auto max-w-screen-sm text-center lg:mb-16 mb-8">
          <h2 className="mb-4 text-3xl lg:text-4xl tracking-tight font-extrabold text-gray-900">
            Koleksi Buku
          </h2>
          <p className="font-light text-gray-500 sm:text-xl">
            Jelajahi buku perpustakaan yang dikelola langsung melalui REST API
            Laravel dan antarmuka modern ReactJS.
          </p>
          {token && (
            <div className="mt-6 flex justify-center">
              <Link to="/books/new" className={btnPrimary}>
                + Tambah Buku Baru
              </Link>
            </div>
          )}
        </div>

        {error && (
          <div className={errorBox} role="alert">
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-500">Memuat daftar buku...</p>
        ) : books.length === 0 && !error ? (
          <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <h3 className="text-lg font-medium text-gray-900">Belum ada buku</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tambahkan buku pertama setelah login.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {books.map((book) => (
              <article
                key={book.id}
                className="p-6 bg-white rounded-lg border border-gray-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center mb-5 text-gray-500">
                    <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2.5 py-0.5 rounded-sm">
                      {book.cover_url ? "Ada Sampul" : "Buku"}
                    </span>
                    <span className="text-sm">Stok: {book.stok ?? "-"}</span>
                  </div>
                  <div className="flex gap-4">
                    {book.cover_url && (
                      <img
                        src={coverSrc(book)}
                        alt={`Sampul ${book.judul}`}
                        className="w-20 h-28 object-cover rounded-md border border-gray-200 shrink-0"
                      />
                    )}
                    <div>
                      <h2 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 hover:text-primary-600 transition-colors">
                        <Link to={`/books/${book.id}`}>{book.judul}</Link>
                      </h2>
                      <p className="mb-5 font-light text-gray-500">
                        {book.penulis} · {book.penerbit}, {book.tahun_terbit}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end items-center pt-4 border-t border-gray-100">
                  <Link
                    to={`/books/${book.id}`}
                    className="inline-flex items-center font-medium text-primary-600 hover:underline text-sm"
                  >
                    Lihat detail →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
