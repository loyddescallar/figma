import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { User, Lock, Eye, EyeOff, Satellite, ShieldCheck } from "lucide-react";

const ADMIN_USERNAME = "Loyd Descallar";
const ADMIN_PASSWORD = "0824";

export function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.username.trim()) errs.username = "Username is required.";
    if (!form.password.trim()) errs.password = "Password is required.";
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (
        form.username.trim() === ADMIN_USERNAME &&
        form.password === ADMIN_PASSWORD
      ) {
        localStorage.setItem("adminLoggedIn", "true");
        localStorage.setItem("adminUsername", form.username.trim());
        setShowSuccess(true);
        setTimeout(() => {
          navigate("/");
        }, 900);
      } else {
        setServerError("Invalid username or password. Please try again.");
      }
    }, 800);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-slate-950">

      {/* ── YouTube Video Background ── */}
      <div className="absolute inset-0 overflow-hidden">
        <iframe
          src="https://www.youtube.com/embed/VfZT4ZvVW8Y?autoplay=1&mute=1&loop=1&controls=0&showinfo=0&rel=0&playlist=VfZT4ZvVW8Y&modestbranding=1&iv_load_policy=3&disablekb=1"
          allow="autoplay; encrypted-media"
          allowFullScreen
          title="bg-video"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "max(100vw, 177.78vh)",
            height: "max(100vh, 56.25vw)",
            pointerEvents: "none",
            border: "none",
          }}
        />
      </div>

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/20" />
      {/* Red tint overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#cc0000]/15 via-transparent to-slate-950/50" />

      {/* ── Success Flash ── */}
      {showSuccess && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-white/90">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto text-white text-4xl mb-3">
              ✓
            </div>
            <p className="text-xl font-bold text-slate-800">Login Successful!</p>
            <p className="text-slate-500 mt-1">Redirecting to Admin Dashboard...</p>
          </div>
        </div>
      )}

      {/* ── Centered Login Card ── */}
      <div className="relative z-10 w-full max-w-md mx-auto px-4 py-10">
        <div className="bg-white/5 backdrop-blur-2xl border border-white/20 shadow-[0_24px_64px_rgba(0,0,0,0.7)] rounded-3xl px-8 py-10">

          {/* Logo + Branding */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#cc0000] flex items-center justify-center shadow-[0_8px_24px_rgba(204,0,0,0.45)] mb-4">
              <Satellite className="text-white" size={30} />
            </div>
            <h1 className="text-white text-2xl font-extrabold tracking-tight">CignalCare+</h1>
            <p className="text-slate-300 text-sm mt-0.5">Descallar Satellite Services</p>
            <div className="flex items-center gap-1.5 mt-3 bg-[#cc0000]/20 border border-[#cc0000]/50 rounded-full px-3 py-1">
              <ShieldCheck size={12} className="text-red-400" />
              <span className="text-red-300 text-xs font-semibold tracking-wide">Admin Portal · Authorized Access Only</span>
            </div>
          </div>

          {/* Server Error */}
          {serverError && (
            <div className="mb-5 bg-red-500/20 border border-red-500/40 rounded-xl px-4 py-3 text-sm text-red-200 text-center">
              {serverError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-widest">
                Username
              </label>
              <div className="relative mt-1.5">
                <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  autoFocus
                  autoComplete="username"
                  placeholder="Enter your username"
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-slate-500 rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#cc0000] focus:border-[#cc0000] transition"
                />
              </div>
              {errors.username && (
                <p className="text-xs text-red-400 mt-1">{errors.username}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-widest">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-slate-500 rounded-xl pl-10 pr-11 py-3 text-sm outline-none focus:ring-2 focus:ring-[#cc0000] focus:border-[#cc0000] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-white transition"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-400 mt-1">{errors.password}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#cc0000] to-red-700 text-white py-3 rounded-xl font-semibold shadow-[0_8px_24px_rgba(204,0,0,0.35)] hover:from-red-600 hover:to-red-800 hover:scale-[1.01] transition-all disabled:opacity-60 mt-1"
            >
              {loading ? "Logging in..." : "Login to Admin Portal"}
            </button>
          </form>

          {/* Switch to User */}
          <div className="text-center mt-5">
            <Link
              to="/login"
              className="text-slate-400 hover:text-white text-sm transition underline underline-offset-2"
            >
              Switch to User Login
            </Link>
          </div>

          {/* Demo Credentials */}
          <div className="mt-5 bg-white/5 border border-white/10 rounded-xl p-3">
            <p className="text-xs text-slate-400 font-semibold mb-1">Demo Credentials</p>
            <p className="text-xs text-slate-300">
              Username: <span className="font-mono font-semibold text-white">Loyd Descallar</span>
            </p>
            <p className="text-xs text-slate-300">
              Password: <span className="font-mono font-semibold text-white">0824</span>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-500 text-xs mt-5">
          © 2026 Descallar Satellite Services · Balayan, Batangas
        </p>
      </div>
    </div>
  );
}
