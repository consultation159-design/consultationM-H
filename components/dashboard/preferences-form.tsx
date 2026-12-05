"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import {
  CATEGORIES,
  EUROPE_COUNTRIES,
  GULF_COUNTRIES,
  EXPERIENCE_LEVELS,
} from "@/lib/constants";

export function PreferencesForm({
  initial,
}: {
  initial: {
    currentTitle: string;
    phone: string;
    city: string;
    experienceYears: number;
    categories: string[];
    countries: string[];
  };
}) {
  const router = useRouter();
  const [currentTitle, setCurrentTitle] = useState(initial.currentTitle);
  const [phone, setPhone] = useState(initial.phone);
  const [city, setCity] = useState(initial.city);
  const [experienceYears, setExperienceYears] = useState(String(initial.experienceYears));
  const [categories, setCategories] = useState<string[]>(initial.categories);
  const [countries, setCountries] = useState<string[]>(initial.countries);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  function toggle(list: string[], value: string, setter: (v: string[]) => void, max: number) {
    if (list.includes(value)) setter(list.filter((item) => item !== value));
    else if (list.length < max) setter([...list, value]);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setMessage(null);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentTitle,
          phone,
          city,
          experienceYears: Number(experienceYears) || 0,
          categories,
          countries,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setState("error");
        setMessage(data.error ?? "Could not save your preferences.");
        return;
      }

      setState("done");
      setMessage("Preferences saved. Your matches will update shortly.");
      router.refresh();
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={submit} className="card p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-ink">Job preferences</h2>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        These choices decide which roles you see. You can change them at any time.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="pref-title">
            Current title
          </label>
          <input
            id="pref-title"
            className="input"
            value={currentTitle}
            onChange={(e) => setCurrentTitle(e.target.value)}
            placeholder="Site Engineer"
          />
        </div>
        <div>
          <label className="label" htmlFor="pref-exp">
            Years of experience
          </label>
          <select
            id="pref-exp"
            className="input"
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
          >
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level} value={level.split("-")[0].replace("+", "")}>
                {level}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="pref-phone">
            Phone
          </label>
          <input
            id="pref-phone"
            className="input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+20 100 000 0000"
          />
        </div>
        <div>
          <label className="label" htmlFor="pref-city">
            City
          </label>
          <input
            id="pref-city"
            className="input"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Cairo"
          />
        </div>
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
                    : "border-line bg-white text-ink-soft hover:border-ink/40"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <span className="label">Target countries ({countries.length}/12)</span>
        <div className="flex flex-wrap gap-2">
          {[...GULF_COUNTRIES, ...EUROPE_COUNTRIES.slice(0, 12)].map((country) => {
            const active = countries.includes(country);
            return (
              <button
                key={country}
                type="button"
                onClick={() => toggle(countries, country, setCountries, 12)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-gold-deep bg-gold-soft text-ink"
                    : "border-line bg-white text-ink-soft hover:border-gold-deep/50"
                }`}
              >
                {country}
              </button>
            );
          })}
        </div>
      </div>

      {message && (
        <div
          className={`mt-4 flex items-start gap-2 rounded-xl px-4 py-3 text-xs ${
            state === "error" ? "bg-red-50 text-danger" : "bg-emerald-50 text-emerald"
          }`}
        >
          <Icon
            name={state === "error" ? "alert-circle" : "check-circle"}
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          {message}
        </div>
      )}

      <button type="submit" className="btn btn-primary mt-5" disabled={state === "loading"}>
        {state === "loading" ? (
          <>
            <Icon name="refresh" className="h-4 w-4 animate-spin" />
            Saving…
          </>
        ) : (
          <>
            Save preferences
            <Icon name="check" className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
