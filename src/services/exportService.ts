/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Guest, BudgetItem, TimelineTask, RundownItem } from '../types/wedding';

function downloadCsv(content: string, filename: string): void {
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportGuestsCsv(guests: Guest[]): void {
  const headers = ['Nama Tamu', 'Kategori', 'Pax (Orang)', 'Status RSVP', 'Meja / Seating', 'No. WhatsApp', 'Dietary', 'Hadiah', 'Nominal Hadiah', 'Diundang Oleh', 'Catatan'];
  const rows = guests.map(g => [
    `"${g.name.replace(/"/g, '""')}"`,
    `"${g.category}"`,
    g.pax,
    `"${g.status}"`,
    `"${g.tableOrSeating}"`,
    `"${g.phone}"`,
    `"${g.dietary || '-'}"`,
    `"${g.giftType}"`,
    g.giftAmount || 0,
    `"${g.invitedBy}"`,
    `"${(g.notes || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  downloadCsv(csvContent, `Daftar_Tamu_Nikah_${new Date().toISOString().slice(0, 10)}`);
}

export function exportBudgetCsv(budgetItems: BudgetItem[]): void {
  const headers = ['Kategori', 'Nama Item / Pos Anggaran', 'Estimasi (Rp)', 'Aktual (Rp)', 'Terbayar / DP (Rp)', 'Sisa Pelunasan (Rp)', 'Jatuh Tempo', 'Status', 'Vendor', 'Dibayar Oleh', 'Catatan'];
  const rows = budgetItems.map(b => {
    const sisa = (b.actualCost || b.estimatedCost) - b.paidAmount;
    return [
      `"${b.category}"`,
      `"${b.name.replace(/"/g, '""')}"`,
      b.estimatedCost,
      b.actualCost,
      b.paidAmount,
      sisa,
      `"${b.dueDate}"`,
      `"${b.status}"`,
      `"${b.vendorName || '-'}"`,
      `"${b.paidBy || 'Bersama'}"`,
      `"${(b.notes || '').replace(/"/g, '""')}"`
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  downloadCsv(csvContent, `Anggaran_Biaya_Nikah_${new Date().toISOString().slice(0, 10)}`);
}

export function exportTimelineCsv(tasks: TimelineTask[], rundown: RundownItem[]): void {
  const taskHeaders = ['Fase', 'Judul Tugas / Milestone', 'Deskripsi', 'Tenggat Waktu', 'Status', 'Penanggung Jawab (PIC)', 'Kategori', 'Lokasi'];
  const taskRows = tasks.map(t => [
    `"${t.phase}"`,
    `"${t.title.replace(/"/g, '""')}"`,
    `"${(t.description || '').replace(/"/g, '""')}"`,
    `"${t.dueDate}"`,
    `"${t.status}"`,
    `"${t.assignedTo}"`,
    `"${t.category}"`,
    `"${(t.location || '-').replace(/"/g, '""')}"`
  ]);

  const rundownHeaders = ['\n\n--- RUNDOWN HARI-H ---'];
  const rundownSubHeaders = ['Waktu', 'Kegiatan / Prosesi', 'PIC / Koordinator', 'Lokasi', 'Catatan Khusus'];
  const rundownRows = rundown.map(r => [
    `"${r.time}"`,
    `"${r.activity.replace(/"/g, '""')}"`,
    `"${r.pic.replace(/"/g, '""')}"`,
    `"${r.location.replace(/"/g, '""')}"`,
    `"${(r.notes || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = [
    taskHeaders.join(','),
    ...taskRows.map(r => r.join(',')),
    rundownHeaders.join(','),
    rundownSubHeaders.join(','),
    ...rundownRows.map(r => r.join(','))
  ].join('\n');

  downloadCsv(csvContent, `Timeline_dan_Rundown_Nikah_${new Date().toISOString().slice(0, 10)}`);
}

/**
 * Parses CSV text to extract guest entries (e.g. from Google Sheets export)
 */
export function parseGuestCsv(csvText: string): Partial<Guest>[] {
  const lines = csvText.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length <= 1) return [];

  const guests: Partial<Guest>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    // Simple CSV parser supporting quotes
    const values: string[] = [];
    let insideQuotes = false;
    let currentValue = '';

    for (let charIdx = 0; charIdx < line.length; charIdx++) {
      const char = line[charIdx];
      if (char === '"' && (charIdx === 0 || line[charIdx - 1] !== '\\')) {
        insideQuotes = !insideQuotes;
      } else if (char === ',' && !insideQuotes) {
        values.push(currentValue.trim());
        currentValue = '';
      } else {
        currentValue += char;
      }
    }
    values.push(currentValue.trim());

    if (values[0] && values[0].length > 0) {
      guests.push({
        id: `g-import-${Date.now()}-${i}`,
        name: values[0].replace(/^"|"$/g, ''),
        category: (values[1]?.replace(/^"|"$/g, '') || 'Sahabat') as any,
        pax: parseInt(values[2]) || 1,
        status: (values[3]?.replace(/^"|"$/g, '') || 'Belum Konfirmasi') as any,
        tableOrSeating: values[4]?.replace(/^"|"$/g, '') || '-',
        phone: values[5]?.replace(/^"|"$/g, '') || '',
        dietary: values[6]?.replace(/^"|"$/g, '') || '',
        giftType: 'Belum',
        notes: values[10]?.replace(/^"|"$/g, '') || 'Diimpor dari CSV',
        invitedBy: 'Bersama',
      });
    }
  }

  return guests;
}
