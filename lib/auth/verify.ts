/**
 * Client-side credential check for the static frontend experience.
 *
 * Security note: This project builds as a static Next.js frontend with no
 * backend auth service. Credentials validated in client code are discoverable
 * inside the bundled JavaScript and do NOT provide secure authentication.
 * Replace with a server-side endpoint if real access control is required.
 */

const DOB_FORMAT = /^\d{2}-\d{2}-\d{2}$/;
const CGPA_FORMAT = /^\d+\.\d{2}$/;

const EXPECTED_DOB = "25-09-05";
const EXPECTED_CGPA = "8.17";

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: "empty" | "invalid" };

export function verifyCredentials(rawDob: string, rawCgpa: string): VerifyResult {
  const dob = rawDob.trim();
  const cgpa = rawCgpa.trim();

  if (!dob || !cgpa) {
    return { ok: false, reason: "empty" };
  }

  if (!DOB_FORMAT.test(dob) || !CGPA_FORMAT.test(cgpa)) {
    return { ok: false, reason: "invalid" };
  }

  const dobMatches = dob === EXPECTED_DOB;
  const cgpaMatches = cgpa === EXPECTED_CGPA;

  if (dobMatches && cgpaMatches) {
    return { ok: true };
  }

  return { ok: false, reason: "invalid" };
}
