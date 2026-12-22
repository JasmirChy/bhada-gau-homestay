import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, KeyRound, User } from "lucide-react";
import api from "../api/client";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/admin/login/", { username, password });
      localStorage.setItem("bhada_admin_access", data.access);
      localStorage.setItem("bhada_admin_refresh", data.refresh);
      navigate("/auth/admin/dashboard", { replace: true });
    } catch {
      setError("Invalid committee credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF5EC] px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-3xl border border-[#14281D]/15 bg-[#FBF8F1] p-7 shadow-sm"
      >
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#B45309] font-serif-editorial text-xl font-bold text-white shadow-xs">
            भ
          </div>
          <h1 className="mt-4 font-serif-editorial text-2xl font-bold text-[#14281D]">Committee Sign In</h1>
          <p className="mt-1 text-xs leading-relaxed text-[#5C5346]">
            Restricted JWT access for Bhada Gau Homestay Management Committee.
          </p>
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 px-3.5 py-2 text-center text-xs font-medium text-red-700">{error}</p>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#14281D]">Committee Username</label>
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5346]" />
            <input
              type="text"
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-[#14281D]/20 bg-white py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#B45309]"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#14281D]">Password</label>
          <div className="relative">
            <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5346]" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#14281D]/20 bg-white py-2.5 pl-10 pr-11 text-sm outline-none focus:border-[#B45309]"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5C5346] hover:text-[#14281D]"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#B45309] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#92400E] disabled:opacity-50"
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>
    </main>
  );
}
