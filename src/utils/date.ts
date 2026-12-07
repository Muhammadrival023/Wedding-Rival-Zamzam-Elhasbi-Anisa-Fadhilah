/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Parse "YYYY-MM-DD" sebagai tanggal LOKAL (tengah malam waktu setempat).
 * `new Date("2029-07-10")` di JavaScript diparse sebagai UTC tengah malam,
 * sehingga di zona waktu barat UTC tanggalnya mundur sehari (9 Juli).
 * Semua tanggal di aplikasi ini adalah tanggal lokal (WIB), jadi parse lokal.
 */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map((s) => parseInt(s, 10));
  return new Date(y || 1970, (m || 1) - 1, d || 1);
}

/** Format "YYYY-MM-DD" menjadi tanggal Indonesia panjang, mis. "Selasa, 10 Juli 2029". */
export function formatTanggalID(dateStr: string): string {
  return parseLocalDate(dateStr).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
