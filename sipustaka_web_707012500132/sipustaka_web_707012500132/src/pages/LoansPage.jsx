import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, toList } from "../api/client";
import { btnDanger, btnOutline, cardClass, errorBox, successBox } from "../styles";

// Nilai status yang dikirim ke Laravel saat buku dikembalikan
const STATUS_RETURNED = "Dikembalikan";

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadLoans() {
    try {
      const data = await apiRequest("/loans");
      setLoans(toList(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLoans();
  }, []);

  async function handleReturn(loanId) {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/loans/${loanId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: STATUS_RETURNED,
          tanggal_kembali: new Date().toISOString().slice(0, 10),
        }),
      });
      setMessage("Status peminjaman diubah menjadi Dikembalikan.");
      await loadLoans();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(loanId) {
    if (!window.confirm("Hapus data peminjaman ini?")) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/loans/${loanId}`, { method: "DELETE" });
      setMessage("Data peminjaman berhasil dihapus.");
      await loadLoans();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className={`${cardClass} max-w-4xl mx-auto p-6 sm:p-8`}>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Peminjaman Saya</h1>

      {error && <div className={errorBox} role="alert">{error}</div>}
      {message && <div className={successBox}>{message}</div>}

      {loading ? (
        <p className="text-gray-500">Memuat data peminjaman...</p>
      ) : loans.length === 0 ? (
        <p className="text-gray-500">
          Belum ada peminjaman.{" "}
          <Link to="/" className="text-primary-600 hover:underline">
            Pinjam buku sekarang
          </Link>
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-700">
            <thead className="bg-gray-50 text-gray-900">
              <tr>
                <th className="px-4 py-3">Buku</th>
                <th className="px-4 py-3">Tgl. Pinjam</th>
                <th className="px-4 py-3">Tgl. Kembali</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => {
                const returned =
                  String(loan.status).toLowerCase() === STATUS_RETURNED.toLowerCase();
                return (
                  <tr key={loan.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                      {loan.book?.judul || `Buku #${loan.book_id}`}
                    </td>
                    <td className="px-4 py-3">{loan.tanggal_pinjam}</td>
                    <td className="px-4 py-3">{loan.tanggal_kembali || "-"}</td>
                    <td className="px-4 py-3">{loan.status}</td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {!returned && (
                        <button onClick={() => handleReturn(loan.id)} className={btnOutline}>
                          Kembalikan
                        </button>
                      )}
                      <button onClick={() => handleDelete(loan.id)} className={btnDanger}>
                        Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
