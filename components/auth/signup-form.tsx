"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/icons";
import {
  CATEGORIES,
  EUROPE_COUNTRIES,
  GULF_COUNTRIES,
  EXPERIENCE_LEVELS,
} from "@/lib/constants";

type FormState = {
  name: string;
  email: string;
  password: string;
  age: string;
  passportNumber: string;
  phone: string;
  city: string;
  nationality: string;
  currentTitle: string;
  experienceYears: string;
};

const initial: FormState = {
  name: "",
  email: "",
  password: "",
  age: "",
  passportNumber: "",
  phone: "",
  city: "",
  nationality: "Egyptian",
  currentTitle: "",
  experienceYears: "3",
};

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initial);
  const [categories, setCategories] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [cv, setCv] = useState<File | null>(null);
  const [certificates, setCertificates] = useState<File[]>([]);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set(key: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggle(list: string[], value: string, setter: (v: string[]) => void, max: number) {
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else if (list.length < max) {
      setter([...list, value]);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!cv) {
      setError("Please upload your CV so we can match you to jobs.");
      return;
    }
    if (!categories.length) {
      setError("Choose at least one job category.");
      return;
    }
    if (!countries.length) {
      setError("Choose at least one target country.");
      return;
    }
    if (!consent) {
      setError("Please confirm that your details are accurate.");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => fd.append(key, value));
      fd.append("categories", JSON.stringify(categories));
      fd.append("countries", JSON.stringify(countries));
      fd.append("cv", cv);
      certificates.forEach((file) => fd.append("certificates", file));

      const response = await fetch("/api/auth/register", {
        method: "POST",
        body: fd,
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Could not create your profile.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          <Icon name="alert-circle" className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Section 1 */}
      <section>
        <h2 className="text-lg font-semibold text-ink">1. Your details</h2>
        <p className="mt-1 text-xs text-ink-soft">
          These details are used to check eligibility for each market. They stay
          private.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="name">
              Full name (as in your passport)
            </label>
            <input
              id="name"
              className="input"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Ahmed Mohamed Hassan"
              required
              minLength={2}
            />
          </div>

          <div>
            <label className="label" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="input"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              placeholder="At least 6 characters"
              required
              minLength={6}
            />
          </div>

          <div>
            <label className="label" htmlFor="age">
              Age
            </label>
            <input
              id="age"
              type="number"
              min={18}
              max={75}
              className="input"
              value={form.age}
              onChange={(e) => set("age", e.target.value)}
              placeholder="29"
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="passportNumber">
              Passport number
            </label>
            <input
              id="passportNumber"
              className="input"
              value={form.passportNumber}
              onChange={(e) => set("passportNumber", e.target.value)}
              placeholder="A12345678"
              required
              minLength={4}
            />
          </div>

          <div>
            <label className="label" htmlFor="nationality">
              Nationality
            </label>
            <input
              id="nationality"
              className="input"
              value={form.nationality}
              onChange={(e) => set("nationality", e.target.value)}
              placeholder="Egyptian"
            />
          </div>

          <div>
            <label className="label" htmlFor="city">
              City / governorate
            </label>
            <input
              id="city"
              className="input"
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
              placeholder="Cairo"
            />
          </div>

          <div>
            <label className="label" htmlFor="phone">
              Phone (with country code)
            </label>
            <input
              id="phone"
              className="input"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="+20 100 000 0000"
            />
          </div>

          <div>
            <label className="label" htmlFor="currentTitle">
              Current job title
            </label>
            <input
              id="currentTitle"
              className="input"
              value={form.currentTitle}
              onChange={(e) => set("currentTitle", e.target.value)}
              placeholder="Site Engineer"
            />
          </div>
        </div>
      </section>

      {/* Section 2 */}
      <section>
        <h2 className="text-lg font-semibold text-ink">2. Your work profile</h2>
        <p className="mt-1 text-xs text-ink-soft">
          Choose the categories and countries you want to be matched against.
        </p>

        <div className="mt-5">
          <label className="label" htmlFor="experienceYears">
            Years of experience
          </label>
          <select
            id="experienceYears"
            className="input sm:max-w-xs"
            value={form.experienceYears}
            onChange={(e) => set("experienceYears", e.target.value)}
          >
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level} value={level.split("-")[0].replace("+", "")}>
                {level}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5">
          <span className="label">Job categories ({categories.length}/6)</span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const active = categories.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => toggle(categories, category, setCategories, 6)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white text-ink-soft hover:border-ink/40 hover:text-ink"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <span className="label">Gulf countries</span>
            <div className="flex flex-wrap gap-2">
              {GULF_COUNTRIES.map((country) => {
                const active = countries.includes(country);
                return (
                  <button
                    key={country}
                    type="button"
                    onClick={() => toggle(countries, country, setCountries, 12)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-gold-deep bg-gold-soft text-ink"
                        : "border-line bg-white text-ink-soft hover:border-gold-deep/50 hover:text-ink"
                    }`}
                  >
                    {country}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="label">European countries</span>
            <div className="flex flex-wrap gap-2">
              {EUROPE_COUNTRIES.slice(0, 12).map((country) => {
                const active = countries.includes(country);
                return (
                  <button
                    key={country}
                    type="button"
                    onClick={() => toggle(countries, country, setCountries, 12)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-gold-deep bg-gold-soft text-ink"
                        : "border-line bg-white text-ink-soft hover:border-gold-deep/50 hover:text-ink"
                    }`}
                  >
                    {country}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 */}
      <section>
        <h2 className="text-lg font-semibold text-ink">3. Your documents</h2>
        <p className="mt-1 text-xs text-ink-soft">
          PDF or DOCX for the CV. Certificates can be PDF, DOCX or images.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <span className="label">CV (required)</span>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line bg-white p-4 transition-colors hover:border-gold-deep/60">
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="sr-only"
                onChange={(e) => setCv(e.target.files?.[0] ?? null)}
              />
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-deep">
                <Icon name="upload" className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink">
                  {cv ? cv.name : "Upload your CV"}
                </span>
                <span className="block truncate text-xs text-ink-soft">
                  {cv ? formatSize(cv.size) : "PDF, DOCX or TXT up to 10 MB"}
                </span>
              </span>
            </label>
          </div>

          <div>
            <span className="label">Certificates & diplomas (optional)</span>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line bg-white p-4 transition-colors hover:border-gold-deep/60">
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                className="sr-only"
                onChange={(e) => setCertificates(Array.from(e.target.files ?? []))}
              />
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sand text-gold-deep">
                <Icon name="file-text" className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink">
                  {certificates.length
                    ? `${certificates.length} file${certificates.length > 1 ? "s" : ""} selected`
                    : "Add certificates"}
                </span>
                <span className="block truncate text-xs text-ink-soft">
                  {certificates.length
                    ? certificates.map((f) => f.name).join(", ")
                    : "PDF, DOCX, JPG or PNG up to 10 MB each"}
                </span>
              </span>
            </label>
          </div>
        </div>
      </section>

      <div className="space-y-4 border-t border-line pt-6">
        <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-ink-soft">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#0a1e3c]"
          />
          <span>
            I confirm the information and documents are accurate, and I agree to
            the{" "}
            <Link href="/privacy" className="link-underline">
              privacy policy
            </Link>
            . My passport number is used only for eligibility checks.
          </span>
        </label>

        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? (
            <>
              <Icon name="refresh" className="h-4 w-4 animate-spin" />
              Creating your profile…
            </>
          ) : (
            <>
              Create my profile
              <Icon name="arrow-right" className="h-4 w-4" />
            </>
          )}
        </button>

        <p className="text-center text-[0.7rem] text-ink-soft/70">
          Already have an account?{" "}
          <Link href="/login" className="link-underline">
            Log in
          </Link>
        </p>
      </div>
    </form>
  );
}
