import countryCodeJson from "@/data/country_code.json";

/** One row per country from `src/data/country_code.json` (keep in sync with `public/data/country_code.json`). */
export type CountryDialRow = {
  name: string;
  dialCode: string;
  iso: string;
  label: string;
};

export const COUNTRY_DIAL_LIST: CountryDialRow[] = countryCodeJson.map(
  (row: { name: string; dial_code: string; code: string }) => ({
    name: row.name,
    dialCode: row.dial_code,
    iso: row.code,
    label: `${row.name} (${row.dial_code})`,
  })
);

/** Default: United Arab Emirates (Dubai) */
export const DEFAULT_COUNTRY_DIAL_CODE = "+971";

export const DEFAULT_COUNTRY_ISO = "AE" as const;

export function dialCodeFromIso(iso: string): string | undefined {
  return COUNTRY_DIAL_LIST.find((c) => c.iso === iso)?.dialCode;
}

export function labelForDialCode(dialCode: string): string {
  const row = COUNTRY_DIAL_LIST.find((c) => c.dialCode === dialCode);
  return row?.label ?? dialCode;
}
