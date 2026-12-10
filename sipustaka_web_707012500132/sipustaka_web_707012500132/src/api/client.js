const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export { API_URL };

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("access_token");
  const isFormData = options.body instanceof FormData;
  const headers = {
    // Accept wajib agar Laravel selalu membalas dalam format JSON
    Accept: "application/json",
    // FormData (upload sampul) tidak boleh diberi Content-Type manual
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend Laravel (php artisan serve) sedang berjalan.",
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Token Sanctum tidak berlaku lagi (sudah logout atau dihapus)
    if (response.status === 401 && token) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
    }

    // Error validasi 422 Laravel: { message, errors: { field: [pesan] } }
    const validationMessage = data?.errors
      ? Object.values(data.errors).flat().join(" ")
      : "";

    const message =
      validationMessage ||
      data?.message ||
      `Request gagal dengan status ${response.status}`;

    const error = new Error(message);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
}

// Alamat sampul selalu sama, jadi updated_at ditambahkan agar browser
// memuat ulang gambar setelah sampul diganti
export function coverSrc(book) {
  if (!book?.cover_url) return "";
  return `${book.cover_url}?v=${encodeURIComponent(book.updated_at ?? "")}`;
}

// Laravel bisa membalas array langsung atau dibungkus { data: [...] }
export function toList(data) {
  if (Array.isArray(data)) return data;
  return data?.data ?? [];
}
