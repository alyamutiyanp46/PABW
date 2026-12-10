import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { btnOutline, btnPrimary } from "../styles";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <nav className="flex flex-wrap justify-between items-center mx-auto max-w-screen-xl px-4 py-3 gap-2">
        <Link to="/" className="text-2xl font-bold tracking-tight text-gray-900">
          Si<span className="text-primary-600">Pustaka</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {token ? (
            <>
              {user?.name && (
                <span className="hidden md:inline text-sm text-gray-700">
                  Halo, <span className="font-semibold">{user.name}</span>
                </span>
              )}
              <Link to="/loans" className={btnOutline}>
                Peminjaman Saya
              </Link>
              <Link to="/books/new" className={btnPrimary}>
                + Tambah Buku
              </Link>
              <button onClick={handleLogout} className={btnOutline}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={btnOutline}>
                Log in
              </Link>
              <Link to="/register" className={btnPrimary}>
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
