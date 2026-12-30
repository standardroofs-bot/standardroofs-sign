"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { COUNTRIES, type CountryDialCode } from "@/lib/countries";

interface PhoneInputProps {
  id?: string;
  name?: string;
  countryCode: string;
  onCountryChange: (country: CountryDialCode) => void;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  className?: string;
}

export function PhoneInput({
  id = "phone-input",
  name = "tel",
  countryCode,
  onCountryChange,
  value,
  onChange,
  required = false,
  placeholder = "98765 43210",
  className = "",
}: PhoneInputProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[0],
    [countryCode]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dial.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => searchRef.current?.focus(), 0);
    function onOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="flex w-full items-stretch rounded-lg border border-slate-300 bg-[#fbfcfd] transition focus-within:border-[#4e88d6] focus-within:ring-2 focus-within:ring-blue-500/15">
        <button
          type="button"
          onClick={() => {
            setOpen((prev) => !prev);
            setQuery("");
          }}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label="Select country dial code"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-l-lg border-r border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-200/70"
          style={{ height: 40, whiteSpace: "nowrap" }}
        >
          <span aria-hidden="true" className="text-sm leading-none">
            {selected.flag}
          </span>
          <span>{selected.dial}</span>
          <ChevronDown
            size={13}
            className={`text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        <input
          id={id}
          name={name}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d\s\-()]/g, "").slice(0, 18))}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-800 outline-none"
          style={{
            height: 40,
            border: 0,
            borderRadius: 0,
            boxShadow: "none",
            paddingLeft: 12,
            paddingRight: 12,
            background: "transparent",
          }}
        />
      </div>

      {open && (
        <div
          role="listbox"
          aria-label="Country dial codes"
          className="absolute left-0 top-full z-50 mt-1.5 w-full min-w-[260px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="border-b border-slate-100 bg-slate-50 p-2">
            <div className="relative flex items-center">
              <Search size={14} className="pointer-events-none absolute left-2.5 text-slate-400" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or dial code..."
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-[#2563EB]"
                style={{ height: 34, paddingLeft: 30, paddingRight: 10 }}
              />
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <div className="px-3 py-3 text-center text-xs text-slate-500">
                No matching countries
              </div>
            ) : (
              filtered.map((c) => {
                const isSelected = c.code === selected.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onCountryChange(c);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition ${
                      isSelected
                        ? "bg-blue-50 font-semibold text-[#2563EB]"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span aria-hidden="true" className="text-sm">
                        {c.flag}
                      </span>
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className="ml-2 shrink-0 font-mono text-[11px] font-semibold text-slate-500">
                      ({c.dial})
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
