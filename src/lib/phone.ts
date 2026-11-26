/** Phone numbers for the contact form: country dial code plus the national number, checked by length. */

export type Country = { code: string; name: string; dial: string; min: number; max: number };

/** Chile first: it is the default. Lengths are national-number digits, without the dial code. */
export const COUNTRIES: Country[] = [
  { code: "CL", name: "Chile", dial: "56", min: 9, max: 9 },
  { code: "AR", name: "Argentina", dial: "54", min: 10, max: 11 },
  { code: "PE", name: "Perú", dial: "51", min: 9, max: 9 },
  { code: "CO", name: "Colombia", dial: "57", min: 10, max: 10 },
  { code: "MX", name: "México", dial: "52", min: 10, max: 10 },
  { code: "ES", name: "España", dial: "34", min: 9, max: 9 },
  { code: "US", name: "Estados Unidos", dial: "1", min: 10, max: 10 },
  { code: "BR", name: "Brasil", dial: "55", min: 10, max: 11 },
];

export const DEFAULT_COUNTRY = "CL";

export type PhoneCheck = { ok: true; value: string } | { ok: false; error: string };

/**
 * Keeps digits only, then checks the national number against the country's length.
 * Returns the E.164-style value (+56912345678) when valid.
 */
export function checkPhone(countryCode: string, raw: string): PhoneCheck {
  const country = COUNTRIES.find((c) => c.code === countryCode);
  if (!country) return { ok: false, error: "Elige un país." };

  const digits = raw.replace(/\D/g, "");
  if (digits.length === 0) return { ok: false, error: "Ingresa tu número." };
  if (digits.length < country.min) {
    return { ok: false, error: `Faltan dígitos: ${country.name} requiere ${lengthText(country)}.` };
  }
  if (digits.length > country.max) {
    return { ok: false, error: `Sobran dígitos: ${country.name} requiere ${lengthText(country)}.` };
  }
  return { ok: true, value: `+${country.dial}${digits}` };
}

function lengthText(c: Country): string {
  return c.min === c.max ? `${c.min} dígitos` : `${c.min} a ${c.max} dígitos`;
}
