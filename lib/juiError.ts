/** Pesan saat kredit OpenAI habis: mencoba lagi tidak menolong, jadi siswa diarahkan ke pengelola. */
export const JUI_OFF = "Jui sedang tidak bisa dipakai. Kabari pengelola GenBelajar.";

/** Kredit atau kuota API habis (bukan gangguan sementara). */
export const isQuotaError = (err: unknown): boolean => {
  const e = err as { message?: unknown; responseBody?: unknown; lastError?: unknown } | null;
  if (!e || typeof e !== "object") return false;
  return /insufficient_quota|credit_balance_exhausted|no credits remaining/i.test(`${String(e.message)} ${String(e.responseBody)}`) || isQuotaError(e.lastError);
};
