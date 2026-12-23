import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, KeyRound, MailCheck, ShieldCheck, User } from "lucide-react";
import api from "../api/client";

export default function AdminLoginPage() {
  const navigate = useNavigate();

  // Mode: "login" | "request-otp" | "reset-password"
  const [mode, setMode] = useState("login");

  // Sign-in state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // OTP reset state
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Status feedback
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const switchMode = (nextMode) => {
    setError("");
    setNotice("");
    setMode(nextMode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/admin/login/", {
        username: username.trim(),
        password,
      });
      localStorage.setItem("bhada_admin_access", data.access);
      localStorage.setItem("bhada_admin_refresh", data.refresh);
      navigate("/auth/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid committee credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const trimmed = identifier.trim();
    if (!trimmed) {
      setError("Enter your committee username or email.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/auth/admin/forgot-password/", {
        identifier: trimmed,
      });
      setIdentifier(trimmed);
      setNotice(data.detail || "If a matching staff account has an email, a 6-digit OTP was sent.");
      setMode("reset-password");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not send OTP right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (otp.trim().length !== 6) {
      setError("Enter the 6-digit OTP sent to your email.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/auth/admin/reset-password/", {
        identifier: identifier.trim(),
        otp: otp.trim(),
        new_password: newPassword,
      });
      localStorage.removeItem("bhada_admin_access");
      localStorage.removeItem("bhada_admin_refresh");
      setUsername(identifier.trim());
      setPassword("");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setMode("login");
      setNotice(data.detail || "Password updated. Sign in with your new password.");
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF5EC] px-4 py-10">
      <div className="w-full max-w-md space-y-5 rounded-3xl border border-[#14281D]/15 bg-[#FBF8F1] p-7 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#B45309] font-serif-editorial text-xl font-bold text-white shadow-xs">
            भ
          </div>
          <h1 className="mt-4 font-serif-editorial text-2xl font-bold text-[#14281D]">
            {mode === "login" && "Committee Sign In"}
            {mode === "request-otp" && "Reset Password"}
            {mode === "reset-password" && "Verify OTP"}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[#5C5346]">
            {mode === "login" && "Restricted JWT access for Bhada Gau Homestay Management Committee."}
            {mode === "request-otp" && "Enter your staff username or email to receive a 10-minute OTP."}
            {mode === "reset-password" && `Enter the 6-digit code sent for "${identifier}".`}
          </p>
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 px-3.5 py-2 text-center text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        {notice && (
          <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-center text-xs font-medium text-emerald-800">
            {notice}
          </p>
        )}

        {mode === "login" && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#14281D]">Committee Username</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5346]" />
                <input
                  type="text"
                  placeholder="jasmir"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-[#14281D]/20 bg-white py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#B45309]"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#14281D]">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier(username);
                    switchMode("request-otp");
                  }}
                  className="text-xs font-semibold text-[#B45309] hover:text-[#92400E] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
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
        )}

        {mode === "request-otp" && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#14281D]">Username or Email</label>
              <div className="relative">
                <MailCheck size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5346]" />
                <input
                  type="text"
                  placeholder="jasmir or committee@example.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full rounded-xl border border-[#14281D]/20 bg-white py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#B45309]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#B45309] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#92400E] disabled:opacity-50"
            >
              {loading ? "Sending OTP..." : "Send 6-Digit OTP"}
            </button>

            <button
              type="button"
              onClick={() => switchMode("login")}
              className="flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#5C5346] hover:text-[#14281D]"
            >
              <ArrowLeft size={14} />
              Back to Sign In
            </button>
          </form>
        )}

        {mode === "reset-password" && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#14281D]">6-Digit OTP</label>
              <div className="relative">
                <ShieldCheck size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5346]" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full rounded-xl border border-[#14281D]/20 bg-white py-2.5 pl-10 pr-3.5 font-mono text-sm tracking-[0.35em] outline-none focus:border-[#B45309]"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#14281D]">New Password</label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5346]" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  minLength={8}
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#14281D]/20 bg-white py-2.5 pl-10 pr-11 text-sm outline-none focus:border-[#B45309]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5C5346] hover:text-[#14281D]"
                  aria-label="Toggle new password visibility"
                >
                  {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#14281D]">Confirm New Password</label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5346]" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  minLength={8}
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#14281D]/20 bg-white py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#B45309]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#B45309] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#92400E] disabled:opacity-50"
            >
              {loading ? "Updating Password..." : "Reset Password"}
            </button>

            <div className="flex items-center justify-between text-xs font-semibold">
              <button
                type="button"
                disabled={loading}
                onClick={handleRequestOtp}
                className="text-[#B45309] hover:underline disabled:opacity-50"
              >
                Resend OTP
              </button>
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="inline-flex items-center gap-1 text-[#5C5346] hover:text-[#14281D]"
              >
                <ArrowLeft size={13} />
                Back to Sign In
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
