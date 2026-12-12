import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/formatters";

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(
        user.role === "admin" ? "/admin/dashboard" : "/instructor/dashboard",
        { replace: true }
      );
    }
  }, [isAuthenticated, user, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${loggedInUser.name}`);
      navigate(
        loggedInUser.role === "admin"
          ? "/admin/dashboard"
          : "/instructor/dashboard",
        { replace: true }
      );
    } catch (err) {
      const msg = getErrorMessage(err, "Invalid email or password.");
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F2EC] px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] md:grid-cols-12">
        <div className="flex flex-col justify-between bg-[#334E41] p-8 text-[#F4F2EC] md:col-span-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#A4B18B]">
              Academic Scheduling
            </p>
            <h1 className="mt-3 text-2xl font-semibold leading-snug text-white">
              Chorons Lecture System
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#DBD8CD]">
              Coordinate courses, cohorts, and faculty teaching schedules with
              conflict-free daily assignments.
            </p>
          </div>

          <div className="mt-8 border-t border-[#3B5B40] pt-4 text-xs text-[#DBD8CD]/85">
            Sign in with your administrator or instructor credentials to access
            your workspace.
          </div>
        </div>

        <div className="p-6 sm:p-10 md:col-span-7">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-[#334E41]">Sign in</h2>
            <p className="mt-1 text-sm text-[#636963]">
              Enter your account email and password below.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-md border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-sm text-[#991B1B]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-medium text-[#2D312E]"
              >
                Email Address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@institution.edu"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-medium text-[#2D312E]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 pr-11 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#636963] hover:bg-[#F4F2EC] hover:text-[#334E41]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-md bg-[#3B5B40] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#334E41] disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
