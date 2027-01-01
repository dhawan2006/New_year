/**
 * Client-side credential formatting and authenticated decryption for Stage 2.
 *
 * Neither the expected credentials nor the Stage 2 message exist in plaintext
 * anywhere in this bundle. Verification derives an AES-256-GCM key via
 * PBKDF2-SHA-256 (600,000 iterations) and attempts to decrypt the sealed
 * payload. Wrong credentials fail decryption cryptographically, and tampering
 * with UI state cannot reveal content that has not been decrypted.
 *
 * Note: Because static hosting (GitHub Pages) serves the encrypted blob to the
 * browser, a very low-entropy credential pair can still theoretically be
 * brute-forced offline given sufficient compute. For true rate-limited secrecy,
 * verify credentials on a server endpoint instead.
 */

import { ENCRYPTED_STAGE2_PAYLOAD } from "./encrypted-payload";
import type { UnlockedContent } from "@/lib/types";

const DOB_FORMAT = /^\d{2}-\d{2}-\d{2}$/;
const CGPA_FORMAT = /^(?:[0-9]|10)\.\d{2}$/;

export type UnlockResult =
  | { ok: true; content: UnlockedContent }
  | { ok: false; reason: "empty" | "format" | "invalid" | "unsupported" };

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
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return "";

  const dotIndex = cleaned.indexOf(".");
  if (dotIndex === -1) {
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

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function isUnlockedContent(value: unknown): value is UnlockedContent {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.senderLabel === "string" &&
    typeof v.senderName === "string" &&
    typeof v.scrollIndicator === "string" &&
    typeof v.message === "string" &&
    Array.isArray(v.messageLines) &&
    typeof v.wish === "string" &&
    Array.isArray(v.wishLines) &&
    typeof v.closingNote === "string" &&
    typeof v.finalLine === "string" &&
    typeof v.replyNote === "string"
  );
}

export async function unlockWithCredentials(
  rawDob: string,
  rawCgpa: string,
): Promise<UnlockResult> {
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

  const subtle = typeof globalThis !== "undefined" ? globalThis.crypto?.subtle : undefined;
  if (!subtle) {
    return { ok: false, reason: "unsupported" };
  }

  try {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const keyMaterial = await subtle.importKey(
      "raw",
      encoder.encode(`${dob}|${cgpa}`),
      "PBKDF2",
      false,
      ["deriveKey"],
    );

    const aesKey = await subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: base64ToBytes(ENCRYPTED_STAGE2_PAYLOAD.salt),
        iterations: ENCRYPTED_STAGE2_PAYLOAD.iterations,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"],
    );

    const decryptedBuffer = await subtle.decrypt(
      {
        name: "AES-GCM",
        iv: base64ToBytes(ENCRYPTED_STAGE2_PAYLOAD.iv),
      },
      aesKey,
      base64ToBytes(ENCRYPTED_STAGE2_PAYLOAD.ciphertext),
    );

    const parsed: unknown = JSON.parse(decoder.decode(decryptedBuffer));
    if (!isUnlockedContent(parsed)) {
      return { ok: false, reason: "invalid" };
    }

    return { ok: true, content: parsed };
  } catch {
    // Authentication tag verification failed — credentials do not match.
    return { ok: false, reason: "invalid" };
  }
}
