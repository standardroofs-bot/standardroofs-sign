"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  FileText,
  Globe2,
  Lock,
  Mail,
  MapPin,
  User,
  BadgeCheck,
  Clock,
} from "lucide-react";
import { AuthFrame } from "@/components/AuthFrame";
import {
  COUNTRIES,
  detectBrowserCountry,
  detectBrowserTimezone,
  formatE164,
  isValidE164,
} from "@/lib/countries";

export default function SignupPage() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<"PERSONAL" | "BUSINESS">("PERSONAL");
  const [companyName, setCompanyName] = useState("");
  const [gstin, setGstin] = useState("");
  const [designation, setDesignation] = useState("");
  const [cityState, setCityState] = useState("");
  const [countryCode, setCountryCode] = useState("US");
  const [dialCode, setDialCode] = useState("+1");
  const [timezone, setTimezone] = useState("UTC");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [localPhone, setLocalPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const detected = detectBrowserCountry();
    setCountryCode(detected.code);
    setDialCode(detected.dial);
    setTimezone(detectBrowserTimezone());
  }, []);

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

  function handleCountrySelect(code: string) {
    setCountryCode(code);
    const found = COUNTRIES.find((c) => c.code === code);
    if (found) setDialCode(found.dial);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const e164 = formatE164(dialCode, localPhone);
    if (!isValidE164(e164)) {
      setError("Please enter a valid international phone number (7–15 digits).");
      return;
    }

    const countryName = COUNTRIES.find((c) => c.code === countryCode)?.name || countryCode;
    const combinedLocation = [cityState.trim(), countryName].filter(Boolean).join(", ");

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountType,
          companyName,
          gstin,
          designation,
          cityState: combinedLocation,
          country: countryCode,
          timezone,
          name,
          email,
          mobileNumber: e164,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create workspace.");
        return;
      }
      router.replace("/dashboard?welcome=1");
      router.refresh();
    } catch {
      setError("Network error creating account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame mode="signup">
      <div className="auth-heading">
        <span className="auth-kicker">START YOUR WORKSPACE</span>
        <h2>Create your account</h2>
        <p>Set up a global workspace for agreements and electronic signatures.</p>
      </div>
      <a className="auth-google" href="/api/auth/google/start">
        <GoogleMark />
        Continue with Google
      </a>
      <div className="auth-divider">
        <span>or create an account with email</span>
      </div>
      <form onSubmit={handleSubmit} className="auth-form signup-form">
        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}
        <div className="auth-account-type" role="group" aria-label="Account type">
          <button
            type="button"
            aria-pressed={accountType === "PERSONAL"}
            className={accountType === "PERSONAL" ? "is-active" : ""}
            onClick={() => setAccountType("PERSONAL")}
          >
            <User size={16} />
            Personal
          </button>
          <button
            type="button"
            aria-pressed={accountType === "BUSINESS"}
            className={accountType === "BUSINESS" ? "is-active" : ""}
            onClick={() => setAccountType("BUSINESS")}
          >
            <Building2 size={16} />
            Business
          </button>
        </div>

        {accountType === "BUSINESS" && (
          <>
            <div>
              <label className="auth-label" htmlFor="signup-company">
                Company / Organization name
              </label>
              <div className="auth-field">
                <Building2 size={16} />
                <input
                  id="signup-company"
                  name="organization"
                  autoComplete="organization"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Acme Corporation"
                />
              </div>
            </div>
            <div className="auth-field-grid-2">
              <div>
                <label className="auth-label" htmlFor="signup-gstin">
                  Tax ID / VAT / GSTIN <span>Optional</span>
                </label>
                <div className="auth-field">
                  <Briefcase size={16} />
                  <input
                    id="signup-gstin"
                    name="gstin"
                    type="text"
                    maxLength={24}
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="Tax ID or VAT"
                  />
                </div>
              </div>
              <div>
                <label className="auth-label" htmlFor="signup-designation">
                  Your Role <span>Optional</span>
                </label>
                <div className="auth-field">
                  <BadgeCheck size={16} />
                  <input
                    id="signup-designation"
                    name="designation"
                    autoComplete="organization-title"
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Director / Manager"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="auth-label" htmlFor="signup-city-state">
                City / Region <span>Optional</span>
              </label>
              <div className="auth-field">
                <MapPin size={16} />
                <input
                  id="signup-city-state"
                  name="cityState"
                  autoComplete="address-level2"
                  type="text"
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  placeholder="London / New York / Dubai"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label className="auth-label" htmlFor="signup-name">
            Full name
          </label>
          <div className="auth-field">
            <User size={16} />
            <input
              id="signup-name"
              name="name"
              autoComplete="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />
          </div>
        </div>

        <div>
          <label className="auth-label" htmlFor="signup-mobile">
            Phone / WhatsApp number <span>International E.164</span>
          </label>
          <div className="auth-phone-group">
            <select
              aria-label="Country dial code"
              value={countryCode}
              onChange={(e) => handleCountrySelect(e.target.value)}
              className="auth-phone-prefix cursor-pointer border-r border-slate-200 bg-slate-100 px-2.5 text-xs font-semibold text-slate-800 outline-none"
              style={{ maxWidth: 118, height: 40, borderRadius: 0 }}
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.code} {c.dial}
                </option>
              ))}
            </select>
            <input
              id="signup-mobile"
              name="tel"
              autoComplete="tel-national"
              type="tel"
              inputMode="tel"
              required
              value={localPhone}
              onChange={(e) => setLocalPhone(e.target.value.replace(/[^\d\s\-()]/g, "").slice(0, 18))}
              placeholder="415 555 0199"
            />
          </div>
        </div>

        <div className="auth-field-grid-2">
          <div>
            <label className="auth-label" htmlFor="signup-country">
              Country
            </label>
            <div className="auth-field">
              <Globe2 size={16} />
              <select
                id="signup-country"
                value={countryCode}
                onChange={(e) => handleCountrySelect(e.target.value)}
                style={{ width: "100%", paddingLeft: 40, paddingRight: 10 }}
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="auth-label" htmlFor="signup-tz">
              Time zone
            </label>
            <div className="auth-field">
              <Clock size={16} />
              <input
                id="signup-tz"
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                placeholder="UTC"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="auth-label" htmlFor="signup-email">
            Work email
          </label>
          <div className="auth-field">
            <Mail size={16} />
            <input
              id="signup-email"
              name="email"
              autoComplete="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </div>
        </div>

        <div>
          <label className="auth-label" htmlFor="signup-password">
            Password <span>At least 12 characters</span>
          </label>
          <div className="auth-field has-toggle">
            <Lock size={16} />
            <input
              id="signup-password"
              name="new-password"
              autoComplete="new-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={12}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
            />
            <button
              className="auth-password-toggle"
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <p className="auth-credit-note">
          <FileText size={15} />
          Includes a 14-day full-access trial &amp; 10 free document credits.
        </p>

        <button type="submit" disabled={loading} className="auth-submit">
          <span>
            {loading
              ? "Creating your workspace…"
              : accountType === "PERSONAL"
                ? "Create account"
                : "Create business account"}
          </span>
          <ArrowRight size={17} />
        </button>

        <p className="auth-signin-prompt">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </form>
    </AuthFrame>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="19" height="19">
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4.1 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#FBBC05"
        d="M12.8 27.7a12 12 0 0 1 0-7.4v-5.2H5.9a20 20 0 0 0 0 17.8l6.9-5.2Z"
      />
      <path
        fill="#EA4335"
        d="M24 12.1c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 6 29.5 4 24 4A20 20 0 0 0 5.9 15.1l6.9 5.2c1.6-4.7 6-8.2 11.2-8.2Z"
      />
    </svg>
  );
}
