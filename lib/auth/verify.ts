/**
 * Client-side credential formatting and verification for the static frontend.
 *
 * Security note: This project builds as a static Next.js frontend with no
 * backend auth service. Credentials validated in client code are discoverable
 * inside the bundled JavaScript and do NOT provide secure authentication.
 * Replace with a server-side endpoint if real access control is required.
 */

const DOB_FORMAT = /^\d{2}-\d{2}-\d{2}$/;
const CGPA_FORMAT = /^(?:[0-9]|10)\.\d{2}$/;

const EXPECTED_DOB = "25-09-05";
const EXPECTED_CGPA = "8.17";

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: "empty" | "format" | "invalid" };

/**
 * Formats DOB input strictly as DD-MM-YY while allowing only digits.
 * Handles paste (e.g. "250905" or "25/09/05") and keeps max length at 8 chars.
 */
export function formatDobInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 6);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`;
}

/**
 * Restricts CGPA input strictly to digits and a single decimal point,
 * max 2 digits before decimal (<= 10) and max 2 digits after decimal.
 */
export function formatCgpaInput(raw: string): string {
  // Strip everything except digits and dots.
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return "";

  const dotIndex = cleaned.indexOf(".");
  if (dotIndex === -1) {
    // Allow up to 2 integer digits (only "10" as 2-digit value on a 10-point scale).
    const intOnly = cleaned.slice(0, 2);
    if (intOnly.length === 2 && intOnly !== "10") {
      return intOnly.slice(0, 1);
    }
    return intOnly;
  }

  let intPart = cleaned.slice(0, dotIndex).replace(/\./g, "").slice(0, 2);
  if (intPart.length === 2 && intPart !== "10") {
    intPart = intPart.slice(0, 1);
  }
  const fracPart = cleaned
    .slice(dotIndex + 1)
    .replace(/\./g, "")
    .slice(0, 2);

  if (intPart === "10" && fracPart.length > 0 && /^0{1,2}$/.test(fracPart) === false) {
    return "10.00";
  }

  return `${intPart}.${fracPart}`;
}

function isValidCalendarDate(dob: string): boolean {
  const [ddStr, mmStr, yyStr] = dob.split("-");
  const day = Number(ddStr);
  const month = Number(mmStr);
  const year = 2000 + Number(yyStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function verifyCredentials(rawDob: string, rawCgpa: string): VerifyResult {
  const dob = rawDob.trim();
  const cgpa = rawCgpa.trim();

  if (!dob || !cgpa) {
    return { ok: false, reason: "empty" };
  }

  if (!DOB_FORMAT.test(dob) || !isValidCalendarDate(dob)) {
    return { ok: false, reason: "format" };
  }

  if (!CGPA_FORMAT.test(cgpa)) {
    return { ok: false, reason: "format" };
  }

  const numericCgpa = Number(cgpa);
  if (Number.isNaN(numericCgpa) || numericCgpa < 0 || numericCgpa > 10) {
    return { ok: false, reason: "format" };
  }

  if (dob === EXPECTED_DOB && cgpa === EXPECTED_CGPA) {
    return { ok: true };
  }

  return { ok: false, reason: "invalid" };
}
