export interface CountryDialCode {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  dial: string; // e.g. "+1"
  flag: string;
}

export const COUNTRIES: CountryDialCode[] = [
  { code: "US", name: "United States", dial: "+1", flag: "🇺🇸" },
  { code: "CA", name: "Canada", dial: "+1", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", dial: "+44", flag: "🇬🇧" },
  { code: "IN", name: "India", dial: "+91", flag: "🇮🇳" },
  { code: "AE", name: "United Arab Emirates", dial: "+971", flag: "🇦🇪" },
  { code: "SG", name: "Singapore", dial: "+65", flag: "🇸🇬" },
  { code: "AU", name: "Australia", dial: "+61", flag: "🇦🇺" },
  { code: "NZ", name: "New Zealand", dial: "+64", flag: "🇳🇿" },
  { code: "DE", name: "Germany", dial: "+49", flag: "🇩🇪" },
  { code: "FR", name: "France", dial: "+33", flag: "🇫🇷" },
  { code: "NL", name: "Netherlands", dial: "+31", flag: "🇳🇱" },
  { code: "CH", name: "Switzerland", dial: "+41", flag: "🇨🇭" },
  { code: "ES", name: "Spain", dial: "+34", flag: "🇪🇸" },
  { code: "IT", name: "Italy", dial: "+39", flag: "🇮🇹" },
  { code: "IE", name: "Ireland", dial: "+353", flag: "🇮🇪" },
  { code: "SE", name: "Sweden", dial: "+46", flag: "🇸🇪" },
  { code: "NO", name: "Norway", dial: "+47", flag: "🇳🇴" },
  { code: "DK", name: "Denmark", dial: "+45", flag: "🇩🇰" },
  { code: "FI", name: "Finland", dial: "+358", flag: "🇫🇮" },
  { code: "BE", name: "Belgium", dial: "+32", flag: "🇧🇪" },
  { code: "AT", name: "Austria", dial: "+43", flag: "🇦🇹" },
  { code: "PT", name: "Portugal", dial: "+351", flag: "🇵🇹" },
  { code: "PL", name: "Poland", dial: "+48", flag: "🇵🇱" },
  { code: "SA", name: "Saudi Arabia", dial: "+966", flag: "🇸🇦" },
  { code: "QA", name: "Qatar", dial: "+974", flag: "🇶🇦" },
  { code: "KW", name: "Kuwait", dial: "+965", flag: "🇰🇼" },
  { code: "OM", name: "Oman", dial: "+968", flag: "🇴🇲" },
  { code: "BH", name: "Bahrain", dial: "+973", flag: "🇧🇭" },
  { code: "IL", name: "Israel", dial: "+972", flag: "🇮🇱" },
  { code: "TR", name: "Turkey", dial: "+90", flag: "🇹🇷" },
  { code: "EG", name: "Egypt", dial: "+20", flag: "🇪🇬" },
  { code: "ZA", name: "South Africa", dial: "+27", flag: "🇿🇦" },
  { code: "NG", name: "Nigeria", dial: "+234", flag: "🇳🇬" },
  { code: "KE", name: "Kenya", dial: "+254", flag: "🇰🇪" },
  { code: "JP", name: "Japan", dial: "+81", flag: "🇯🇵" },
  { code: "KR", name: "South Korea", dial: "+82", flag: "🇰🇷" },
  { code: "CN", name: "China", dial: "+86", flag: "🇨🇳" },
  { code: "HK", name: "Hong Kong", dial: "+852", flag: "🇭🇰" },
  { code: "TW", name: "Taiwan", dial: "+886", flag: "🇹🇼" },
  { code: "MY", name: "Malaysia", dial: "+60", flag: "🇲🇾" },
  { code: "ID", name: "Indonesia", dial: "+62", flag: "🇮🇩" },
  { code: "PH", name: "Philippines", dial: "+63", flag: "🇵🇭" },
  { code: "TH", name: "Thailand", dial: "+66", flag: "🇹🇭" },
  { code: "VN", name: "Vietnam", dial: "+84", flag: "🇻🇳" },
  { code: "PK", name: "Pakistan", dial: "+92", flag: "🇵🇰" },
  { code: "BD", name: "Bangladesh", dial: "+880", flag: "🇧🇩" },
  { code: "LK", name: "Sri Lanka", dial: "+94", flag: "🇱🇰" },
  { code: "NP", name: "Nepal", dial: "+977", flag: "🇳🇵" },
  { code: "BR", name: "Brazil", dial: "+55", flag: "🇧🇷" },
  { code: "MX", name: "Mexico", dial: "+52", flag: "🇲🇽" },
  { code: "AR", name: "Argentina", dial: "+54", flag: "🇦🇷" },
  { code: "CO", name: "Colombia", dial: "+57", flag: "🇨🇴" },
  { code: "CL", name: "Chile", dial: "+56", flag: "🇨🇱" },
];

export function formatE164(dialCode: string, localNumber: string): string {
  const dialDigits = dialCode.replace(/\D/g, "");
  const localDigits = localNumber.replace(/\D/g, "").replace(/^0+/, "");
  if (!localDigits) return "";
  return `+${dialDigits}${localDigits}`;
}

export function isValidE164(e164: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(e164.replace(/[\s\-()]/g, ""));
}

export function parseE164(raw: string): { country: CountryDialCode; local: string } {
  const cleaned = (raw || "").replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) {
    const sorted = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
    for (const c of sorted) {
      if (cleaned.startsWith(c.dial)) {
        return { country: c, local: cleaned.slice(c.dial.length) };
      }
    }
  }
  const fallback = COUNTRIES.find((c) => c.code === "US") || COUNTRIES[0];
  return { country: fallback, local: cleaned.replace(/\D/g, "") };
}

export function detectBrowserCountry(): CountryDialCode {
  const byCode = (code: string) => COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];
  try {
    const tz =
      typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone || "" : "";
    // Check time zone FIRST because many international users keep browser locale as en-US.
    if (tz.startsWith("Asia/Kolkata") || tz.startsWith("Asia/Calcutta")) return byCode("IN");
    if (tz.startsWith("Asia/Dubai") || tz.startsWith("Asia/Abu_Dhabi")) return byCode("AE");
    if (tz.startsWith("Asia/Singapore")) return byCode("SG");
    if (tz.startsWith("Asia/Riyadh")) return byCode("SA");
    if (tz.startsWith("Asia/Qatar")) return byCode("QA");
    if (tz.startsWith("Asia/Kuwait")) return byCode("KW");
    if (tz.startsWith("Asia/Muscat")) return byCode("OM");
    if (tz.startsWith("Asia/Bahrain")) return byCode("BH");
    if (tz.startsWith("Asia/Tokyo")) return byCode("JP");
    if (tz.startsWith("Asia/Seoul")) return byCode("KR");
    if (tz.startsWith("Asia/Shanghai") || tz.startsWith("Asia/Chongqing")) return byCode("CN");
    if (tz.startsWith("Asia/Hong_Kong")) return byCode("HK");
    if (tz.startsWith("Asia/Kuala_Lumpur")) return byCode("MY");
    if (tz.startsWith("Asia/Jakarta")) return byCode("ID");
    if (tz.startsWith("Asia/Manila")) return byCode("PH");
    if (tz.startsWith("Asia/Bangkok")) return byCode("TH");
    if (tz.startsWith("Asia/Karachi")) return byCode("PK");
    if (tz.startsWith("Asia/Dhaka")) return byCode("BD");
    if (tz.startsWith("Asia/Colombo")) return byCode("LK");
    if (tz.startsWith("Asia/Kathmandu")) return byCode("NP");
    if (tz.startsWith("Europe/London")) return byCode("GB");
    if (tz.startsWith("Europe/Dublin")) return byCode("IE");
    if (tz.startsWith("Europe/Berlin")) return byCode("DE");
    if (tz.startsWith("Europe/Paris")) return byCode("FR");
    if (tz.startsWith("Europe/Amsterdam")) return byCode("NL");
    if (tz.startsWith("Europe/Zurich")) return byCode("CH");
    if (tz.startsWith("Europe/Madrid")) return byCode("ES");
    if (tz.startsWith("Europe/Rome")) return byCode("IT");
    if (tz.startsWith("Europe/Stockholm")) return byCode("SE");
    if (tz.startsWith("Australia/")) return byCode("AU");
    if (tz.startsWith("Pacific/Auckland")) return byCode("NZ");
    if (tz.startsWith("America/Toronto") || tz.startsWith("America/Vancouver")) return byCode("CA");
    if (tz.startsWith("America/Sao_Paulo")) return byCode("BR");
    if (tz.startsWith("America/Mexico_City")) return byCode("MX");
    if (tz.startsWith("America/")) return byCode("US");

    const locale = typeof navigator !== "undefined" ? navigator.language || "" : "";
    const parts = locale.split("-");
    if (parts.length >= 2) {
      const region = parts[parts.length - 1].toUpperCase();
      const found = COUNTRIES.find((c) => c.code === region);
      if (found) return found;
    }
  } catch {
    // ignore
  }
  return byCode("US");
}

export function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
