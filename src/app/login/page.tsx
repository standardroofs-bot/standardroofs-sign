"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff, KeyRound, RefreshCw } from "lucide-react";
import { AuthFrame } from "@/components/AuthFrame";

export default function LoginPage() {
  return <Suspense fallback={<div className="auth-page"/>}><LoginForm /></Suspense>;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [authTab, setAuthTab] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => {
        if (active && res.ok) router.replace("/dashboard");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestOtp() {
    setError("");
    setInfo("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid work email address first.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send sign-in code.");
        return;
      }
      setOtpSent(true);
      setCooldown(30);
      setInfo(data.message || "If an account exists, a 6-digit code has been sent.");
    } catch {
      setError("Network error while requesting code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleOtpVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!otpSent) {
      await handleRequestOtp();
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), code: otpCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid or expired code.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while verifying code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame mode="login">
      <div className="auth-heading">
        <span className="auth-kicker">YOUR WORKSPACE</span>
        <h2>Sign in to Standard eSignature</h2>
        <p>Choose your preferred sign-in method to continue.</p>
      </div>

      {searchParams.get("error") && (
        <div className="auth-error" role="alert">
          {searchParams.get("error") === "google-link-required"
            ? "Sign in to your existing account, then link Google in Settings using the same email address."
            : "Google sign in could not be completed. Check your account or contact your administrator."}
        </div>
      )}

      <a className="auth-google" href="/api/auth/google/start">
        <svg aria-hidden="true" viewBox="0 0 48 48" width="19" height="19">
          <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/>
          <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4.1 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"/>
          <path fill="#FBBC05" d="M12.8 27.7a12 12 0 0 1 0-7.4v-5.2H5.9a20 20 0 0 0 0 17.8l6.9-5.2Z"/>
          <path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 6 29.5 4 24 4A20 20 0 0 0 5.9 15.1l6.9 5.2c1.6-4.7 6-8.2 11.2-8.2Z"/>
        </svg>
        Continue with Google
      </a>

      <div className="auth-divider"><span>or continue with email</span></div>

      {/* Password / OTP Tab Toggle */}
      <div className="auth-account-type" role="tablist" aria-label="Sign-in method">
        <button
          type="button"
          role="tab"
          aria-selected={authTab === "password"}
          className={authTab === "password" ? "is-active font-semibold" : "font-medium"}
          onClick={() => {
            setAuthTab("password");
            setError("");
            setInfo("");
          }}
        >
          <Lock size={14} /> Password
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={authTab === "otp"}
          className={authTab === "otp" ? "is-active font-semibold" : "font-medium"}
          onClick={() => {
            setAuthTab("otp");
            setError("");
            setInfo("");
          }}
        >
          <KeyRound size={14} /> Sign in with OTP
        </button>
      </div>

      {error && (
        <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium" role="alert">
          {error}
        </div>
      )}
      {info && (
        <div className="mb-3 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-medium" role="status">
          {info}
        </div>
      )}

      {authTab === "password" ? (
        <form onSubmit={handlePasswordSubmit} className="auth-form">
          <div>
            <label className="auth-label" htmlFor="login-email">Work Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                id="login-email"
                name="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="auth-input pl-10"
              />
            </div>
          </div>

          <div>
            <div className="auth-label-row">
              <label className="auth-label" htmlFor="login-password">Password</label>
              <Link href="/forgot-password">Forgot password?</Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                id="login-password"
                name="password"
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="auth-input pl-10"
              />
              <button
                className="auth-password-toggle"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                <span className="sr-only">{showPassword ? "Hide password" : "Show password"}</span>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="auth-submit">
            <span>{loading ? "Signing in..." : "Sign In to Dashboard"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      ) : (
        <form onSubmit={handleOtpVerify} className="auth-form">
          <div>
            <label className="auth-label" htmlFor="otp-email">Work Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                id="otp-email"
                name="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="auth-input pl-10"
              />
            </div>
          </div>

          {otpSent && (
            <div>
              <div className="auth-label-row">
                <label className="auth-label" htmlFor="otp-code">6-Digit Code</label>
                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={() => void handleRequestOtp()}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] disabled:text-slate-400 cursor-pointer"
                >
                  <RefreshCw size={11} />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                </button>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  className="auth-input pl-10 tracking-[0.25em] font-semibold"
                />
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="auth-submit">
            <span>
              {loading
                ? otpSent
                  ? "Verifying..."
                  : "Sending code..."
                : otpSent
                ? "Verify & Sign In"
                : "Send 6-Digit Code"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      <div className="auth-links">
        <span>New to Standard eSignature? <Link href="/signup">Create your workspace</Link></span>
        <Link href="/verify"><ShieldCheck size={14} /> Verify a signed PDF</Link>
      </div>
    </AuthFrame>
  );
}
